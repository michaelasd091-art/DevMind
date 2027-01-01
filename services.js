let idlePython;
export function execute(code, lang, tests, idx, signal) {
  return new Promise((resolve, reject) => {
    const worker =
      lang === "py"
        ? idlePython || new Worker("/engine.js")
        : new Worker(new URL("./runner.js", import.meta.url), {
            type: "module",
          });
    if (lang === "py") idlePython = null;
    let timer;
    function cancel() {
      clearTimeout(timer);
      worker.terminate();
      reject(new DOMException("Interrompido", "AbortError"));
    }
    signal?.addEventListener("abort", cancel, { once: true });
    function finish(value, error) {
      signal?.removeEventListener("abort", cancel);
      clearTimeout(timer);
      worker.onmessage = null;
      worker.onerror = null;
      if (
        lang === "py" &&
        !error &&
        value?.[0]?.call !== "Tempo limite" &&
        !idlePython
      ) {
        idlePython = worker;
        setTimeout(() => {
          if (idlePython === worker) {
            idlePython = null;
            worker.terminate();
          }
        }, 120000);
      } else worker.terminate();
      if (error) reject(Error(error));
      else resolve(value);
    }
    function timeout(ms) {
      clearTimeout(timer);
      timer = setTimeout(
        () =>
          finish([
            {
              call: "Tempo limite",
              error: "O programa demorou demais.",
              tip: "Revise laços e condições de parada.",
            },
          ]),
        ms,
      );
    }
    timeout(30000);
    worker.onerror = (e) => finish(null, e.message);
    worker.onmessage = ({ data }) =>
      data.ready ? timeout(3000) : finish(data.value, data.error);
    worker.postMessage({
      payload: {
        code,
        op: "run",
        tests: tests.map(([input, out]) => [idx === 2 ? input : [input], out]),
      },
    });
  });
}
let mentor,
  serial = 0;
const calls = new Map();
export function ask(payload) {
  return new Promise((resolve, reject) => {
    if (!mentor) {
      mentor = new Worker("/engine.js");
      mentor.onmessage = ({ data }) => {
        const c = calls.get(data.id);
        if (!c) return;
        calls.delete(data.id);
        data.error ? c.reject(Error(data.error)) : c.resolve(data.value);
      };
      mentor.onerror = (e) => {
        for (const c of calls.values()) c.reject(Error(e.message));
        calls.clear();
        mentor.terminate();
        mentor = null;
      };
    }
    const id = ++serial;
    calls.set(id, { resolve, reject });
    mentor.postMessage({ id, payload: { ...payload, now: Date.now() / 1000 } });
  });
}
// Split only at top-level array boundaries so large exports need one conversation at a time.
async function* conversations(file) {
  const reader = file.stream().pipeThrough(new TextDecoderStream()).getReader();
  let chunk = "",
    depth = 0,
    quoted = false,
    escape = false,
    phase = "start";
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      let start = depth ? 0 : -1;
      for (let i = 0; i < value.length; i++) {
        const c = value[i];
        if (!depth) {
          if (/\s/.test(c)) continue;
          if (phase === "start" && c === "[") {
            phase = "first";
            continue;
          }
          if ((phase === "first" || phase === "after") && c === "]") {
            phase = "end";
            continue;
          }
          if (phase === "after" && c === ",") {
            phase = "next";
            continue;
          }
          if (!["first", "next"].includes(phase) || c !== "{")
            throw Error("Formato inválido");
          start = i;
        }
        if (escape) {
          escape = false;
          continue;
        }
        if (quoted && c === "\\") {
          escape = true;
          continue;
        }
        if (c === '"') {
          quoted = !quoted;
          continue;
        }
        if (quoted) continue;
        if (c === "{") depth++;
        if (c === "}" && !--depth) {
          yield JSON.parse(chunk + value.slice(start, i + 1));
          chunk = "";
          phase = "after";
          start = -1;
        }
      }
      if (depth) chunk += value.slice(start);
    }
    if (phase !== "end") throw Error("Arquivo incompleto");
  } finally {
    reader.releaseLock();
  }
}
export async function analyzeHistory(file, notify) {
  const profile = { count: 0, at: Date.now() / 1000 };
  let batch = [];
  async function flush() {
    const data = await ask({ op: "classify", messages: batch });
    batch = [];
    profile.count += data.count;
    for (const k of ["topics", "signals", "recent"])
      profile[k] = data[k].map((v, i) => v + (profile[k]?.[i] || 0));
    notify(profile.count);
  }
  for await (const chat of conversations(file)) {
    for (const node of Object.values(chat.mapping || chat.messages || [chat])) {
      const m = node?.message ?? node;
      if ((m?.author?.role ?? m?.role) !== "user") continue;
      const parts = m.content?.parts ?? [m.content];
      if (!Array.isArray(parts)) continue;
      const text = parts
        .filter((x) => typeof x === "string")
        .join(" ")
        .slice(0, 12000);
      batch.push([text, m.create_time ?? chat.create_time]);
      if (batch.length >= 100) await flush();
    }
  }
  if (batch.length) await flush();
  if (!profile.count) throw Error("Sem mensagens");
  return profile;
}
export function priorities(s) {
  const attempts = [...s.attempts, ...(s.practice || [])]
    .sort((a, b) => a.at - b.at)
    .slice(-200)
    .map((a) => ({
      at: a.at || 0,
      ok: a.ok,
      topic: a.topic ?? (a.project ? [5, 3, 0][a.id] : a.id),
    }));
  return ask({ op: "priorities", profile: s.profile ?? null, attempts });
}
