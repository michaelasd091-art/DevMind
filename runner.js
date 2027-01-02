import { getQuickJS, shouldInterruptAfterDeadline } from "quickjs-emscripten";
import { parse } from "acorn";

// Limites do executor JavaScript (QuickJS). O worker não tem DOM, IndexedDB
// nem localStorage; estes limites impedem que um programa esgote memória,
// pilha, tempo do worker ou o tamanho da saída.
const MAX_CODE = 200000; // caracteres de código por execução
const MAX_TESTS = 50; // casos de teste processados por execução
const MAX_ROWS = 50; // linhas retornadas ao host
const MAX_OUTPUT = 4000; // caracteres por linha de saída
const MEMORY_BYTES = 8 * 1024 * 1024; // 8 MB de heap QuickJS
const STACK_BYTES = 256 * 1024; // 256 KB de pilha
const DEADLINE_MS = 300; // tempo máximo por caso (igual à 1.3)

function problem(e) {
  const error =
    String(e.name || "Erro") + " · " + String(e.message || e).slice(0, 240);
  const line =
    e.loc?.line ||
    Number(
      e.stack
        ?.match(/evalScript>:(\d+)|<input>:(\d+)|eval\.js:(\d+)/)
        ?.slice(1)
        .find(Boolean),
    );
  const tip = error.includes("SyntaxError")
    ? "Revise a pontuação, as aspas e o fechamento de chaves e parênteses."
    : error.includes("ReferenceError")
      ? "Confira se o nome foi declarado e se está no escopo correto."
      : error.includes("TypeError")
        ? "Verifique os tipos e se o método existe nesse valor."
        : error.includes("interrupted")
          ? "O código levou tempo demais. Confira a condição de parada dos laços."
          : "Revise os dados de entrada e os limites da operação.";
  return { error, line, tip, call: "JavaScript" };
}

// O dump do QuickJS pode devolver primitivos; a saída precisa ser string.
function text(v) {
  if (typeof v === "string") return v;
  if (v === undefined || v === null) return "";
  try {
    const j = JSON.stringify(v);
    return j ?? String(v);
  } catch {
    return String(v);
  }
}

self.onmessage = async ({ data }) => {
  const payload = data?.payload;
  if (!payload || typeof payload.code !== "string") {
    postMessage({ value: [problem(new TypeError("Entrada inválida"))] });
    return;
  }
  const code = payload.code;
  const tests = Array.isArray(payload.tests)
    ? payload.tests.slice(0, MAX_TESTS)
    : [];
  if (code.length > MAX_CODE) {
    postMessage({ value: [problem(new RangeError("Código grande demais"))] });
    return;
  }
  try {
    parse(code, { ecmaVersion: 2023, locations: true });
    const vm = await getQuickJS();
    const rows = [];
    for (const test of (tests.length ? tests : [null]).slice(0, MAX_ROWS)) {
      const call = test
        ? "resolver(" + test[0].map((x) => JSON.stringify(x)).join(", ") + ")"
        : "Console";
      const body =
        'const __out=[];const console={log:(...args)=>{if(__out.length<100)__out.push(args.map(a=>typeof a==="string"?a:(JSON.stringify(a)??String(a))).join(" ").slice(0,500))}};' +
        code +
        "\n;" +
        (test
          ? "JSON.stringify(" + call + ")"
          : '__out.length?__out.join("\\n"):null');
      try {
        const actual = vm.evalCode(body, {
          memoryLimitBytes: MEMORY_BYTES,
          maxStackSizeBytes: STACK_BYTES,
          shouldInterrupt: shouldInterruptAfterDeadline(
            Date.now() + DEADLINE_MS,
          ),
        });
        const expected = test ? JSON.stringify(test[1]) : null;
        rows.push({
          call,
          expected,
          ok: !test || actual === expected,
          actual: test
            ? text(actual).slice(0, 400)
            : text(actual).slice(0, MAX_OUTPUT) ||
              "Executado sem saída. Use console.log() para exibir valores.",
        });
      } catch (e) {
        rows.push(problem(e));
        break;
      }
    }
    postMessage({ value: rows });
  } catch (e) {
    postMessage({ value: [problem(e)] });
  }
};
