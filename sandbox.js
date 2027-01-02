// Student Python runs in a fresh worker spawned by an opaque sandbox.
// Only the trusted runtime is provisioned by the app. No URL proxy is exposed.
let bundle;
async function assets() {
  const resources = [
    "python/pyodide.js",
    "python/pyodide.asm.js",
    "python/pyodide.asm.wasm",
    "python/python_stdlib.zip",
    "python/pyodide-lock.json",
    "student.py",
  ];
  return Object.fromEntries(
    await Promise.all(
      resources.map(async (path) => {
        const res = await fetch("/" + path, { credentials: "omit" });
        if (!res.ok) throw Error("Runtime indisponível");
        return [path.split("/").pop(), await res.arrayBuffer()];
      }),
    ),
  );
}
function boot() {
  onmessage = async ({ data: { files } }) => {
    try {
      const text = (name) => new TextDecoder().decode(files[name]);
      const read = (url) => {
        const u = new URL(url);
        const name = u.pathname.slice(1);
        if (
          u.origin !== "https://runtime.invalid" ||
          !Object.hasOwn(files, name)
        )
          throw Error("Recurso bloqueado");
        return name;
      };
      // Rede fechada: o runtime local só responde a recursos empacotados.
      self.fetch = async (url) => {
        const name = read(url);
        return new Response(files[name], {
          headers: {
            "Content-Type": name.endsWith("wasm")
              ? "application/wasm"
              : "application/octet-stream",
          },
        });
      };
      // Limite da memória linear do WebAssembly (Pyodide): 128 MiB.
      // 2048 páginas = 128 MiB (o pyodide já pede máximo >= 2048).
      const Memory = WebAssembly.Memory;
      WebAssembly.Memory = class extends Memory {
        constructor(opts) {
          super({
            ...opts,
            maximum: Math.min(opts.maximum ?? 2048, 2048),
          });
        }
      };
      const load = self.importScripts.bind(self);
      self.importScripts = (url) => {
        const src = URL.createObjectURL(
          new Blob([files[read(url)]], { type: "text/javascript" }),
        );
        try {
          load(src);
        } finally {
          URL.revokeObjectURL(src);
        }
      };
      self.importScripts("https://runtime.invalid/pyodide.js");
      const py = await self.loadPyodide({
        indexURL: "https://runtime.invalid/",
        stdin: () => undefined,
      });
      py.runPython(text("student.py"));
      const run = py.globals.get("execute");
      const send = self.postMessage.bind(self);
      onmessage = ({ data }) => {
        try {
          send({ value: JSON.parse(run(JSON.stringify(data))) });
        } catch {
          send({ error: true });
        }
      };
      send({ ready: true });
    } catch (e) {
      postMessage({ error: true, reason: String(e).slice(0, 180) });
    }
  };
}
function host() {
  let worker;
  addEventListener("message", (e) => {
    if (e.source !== parent) return;
    if (e.data?.close === true) {
      // Encerra o runtime quando o host descarta este iframe.
      worker?.terminate();
      worker = null;
      return;
    }
    if (!worker) {
      // O boot acontece uma única vez: o host não aceita trocar o script do
      // runtime depois que o worker foi criado.
      if (e.data?.boot !== true || !e.data.files || !e.data.script) return;
      const src = URL.createObjectURL(
        new Blob([e.data.script], { type: "text/javascript" }),
      );
      worker = new Worker(src);
      worker.onmessage = ({ data }) => parent.postMessage(data, "*");
      worker.onerror = () => parent.postMessage({ error: true }, "*");
      worker.postMessage({ files: e.data.files });
    } else if (e.data?.boot !== true) worker.postMessage(e.data);
  });
}
export function sandboxWorker() {
  const frame = document.createElement("iframe");
  frame.hidden = true;
  frame.setAttribute("sandbox", "allow-scripts");
  frame.srcdoc = `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline' 'unsafe-eval' blob:; worker-src blob:; connect-src 'none'; base-uri 'none'; form-action 'none'"><script>(${host.toString()})()</script>`;
  let closed = false,
    request,
    ready = false;
  const api = {
    terminate() {
      closed = true;
      window.removeEventListener("message", receive);
      try {
        frame.contentWindow?.postMessage({ close: true }, "*");
      } catch {}
      frame.remove();
    },
    postMessage({ payload }) {
      if (ready) frame.contentWindow.postMessage(payload, "*");
      else request = payload;
    },
  };
  function receive(e) {
    if (e.source !== frame.contentWindow || e.origin !== "null" || closed)
      return;
    if (e.data?.ready) {
      if (ready) return;
      ready = true;
      api.onmessage?.({ data: { ready: true } });
      frame.contentWindow.postMessage(request, "*");
      request = null;
      return;
    }
    if (!Array.isArray(e.data?.value))
      return api.onerror?.({
        message: e.data?.reason || "Falha ao carregar Python",
      });
    const rows = e.data.value.slice(0, 32).map((r) =>
      Object.fromEntries(
        ["call", "actual", "expected", "tip", "error", "ok", "line"].flatMap(
          (k) => {
            const v = r?.[k];
            if (k === "ok") return [[k, v === true]];
            if (k === "line")
              return Number.isSafeInteger(v) && v > 0 ? [[k, v]] : [];
            return typeof v === "string" ? [[k, v.slice(0, 4000)]] : [];
          },
        ),
      ),
    );
    if (rows.length) api.onmessage?.({ data: { value: rows } });
  }
  window.addEventListener("message", receive);
  frame.onload = async () => {
    try {
      const files = await (bundle ??= assets());
      if (!closed)
        frame.contentWindow.postMessage(
          { boot: true, files, script: "(" + boot.toString() + ")()" },
          "*",
        );
    } catch {
      bundle = null;
      api.onerror?.({ message: "Falha de leitura" });
    }
  };
  document.body.append(frame);
  return api;
}
