import { getQuickJS, shouldInterruptAfterDeadline } from "quickjs-emscripten";
import { parse } from "acorn";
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
self.onmessage = async ({
  data: {
    payload: { code, tests },
  },
}) => {
  try {
    parse(code, { ecmaVersion: 2023, locations: true });
    const vm = await getQuickJS();
    const rows = [];
    for (const test of tests.length ? tests : [null]) {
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
          memoryLimitBytes: 8000000,
          maxStackSizeBytes: 256000,
          shouldInterrupt: shouldInterruptAfterDeadline(Date.now() + 300),
        });
        const expected = test ? JSON.stringify(test[1]) : null;
        rows.push({
          call,
          expected,
          ok: !test || actual === expected,
          actual: test
            ? String(actual).slice(0, 400)
            : (actual?.slice(0, 4000) ??
              "Executado sem saída. Use console.log() para exibir valores."),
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
