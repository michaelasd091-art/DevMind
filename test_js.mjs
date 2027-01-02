// Testes do motor JavaScript (QuickJS) sem navegador.
// Roda a mesma lógica do runner.js contra os projetos reais de data.js.
// Uso: node test_js.mjs
import assert from "node:assert/strict";
import { getQuickJS, shouldInterruptAfterDeadline } from "quickjs-emscripten";
import { parse } from "acorn";
import { projects } from "./data.js";

const Q = await getQuickJS();

async function runJs(code, tests) {
  parse(code, { ecmaVersion: 2023, locations: true });
  const rows = [];
  for (const test of tests.length ? tests : [null]) {
    const call = test ? "resolver(" + test[0].map((x) => JSON.stringify(x)).join(", ") + ")" : "Console";
    const body =
      'const __out=[];const console={log:(...a)=>{if(__out.length<100)__out.push(a.map(x=>typeof x==="string"?x:JSON.stringify(x)).join(" ").slice(0,500))}};' +
      code + ";" + (test ? "JSON.stringify(" + call + ")" : '__out.join("\\n")');
    try {
      // Q.evalCode (módulo) aplica shouldInterrupt no runtime e retorna o valor já convertido.
      const actual = Q.evalCode(body, {
        shouldInterrupt: shouldInterruptAfterDeadline(Date.now() + 300),
        memoryLimitBytes: 8000000,
        maxStackSizeBytes: 256000,
      });
      const expected = test ? JSON.stringify(test[1]) : null;
      rows.push({ call, actual, expected, ok: !test || actual === expected });
    } catch (e) {
      rows.push({ call, error: "Erro em tempo de execução" });
      break;
    }
  }
  return rows;
}

const solutions = {
  "Somador de vetores": "function resolver(nums){return nums.reduce((a,b)=>a+b,0)}",
  "Histórico de ações":
    'function resolver(acoes){const r=[];for(const a of acoes){if(a==="desfazer")r.pop();else r.push(a)}return r}',
  "Busca binária":
    "function resolver(lista,alvo){let i=0,f=lista.length-1;while(i<=f){const m=(i+f)>>1;if(lista[m]===alvo)return m;if(lista[m]<alvo)i=m+1;else f=m-1}return -1}",
};

let passed = 0;
for (let idx = 0; idx < projects.length; idx++) {
  const [name, , , tests] = projects[idx];
  const solution = solutions[name];
  assert.ok(solution, "sem solução de referência para: " + name);
  // Replica services.js: idx === 2 passa input direto; os demais envolvem em [input].
  const mapped = tests.map(([input, out]) => [idx === 2 ? input : [input], out]);
  const rows = await runJs(solution, mapped);
  const allOk = rows.every((r, i) => r.ok || r.actual === JSON.stringify(mapped[i][1]));
  assert.ok(allOk, name + " falhou: " + JSON.stringify(rows).slice(0, 300));
  passed++;
  console.log("OK  ", name, "(" + rows.length + " testes)");
}

// Casos de erro e console
const err = await runJs("function resolver(n){ return null.x }", [[[1], 1]]);
assert.ok(err[0].error, "erro deveria ser capturado");
const out = await runJs("console.log('oi')", []);
assert.equal(out[0].actual, "oi");
const loop = await runJs("function resolver(){ while(true){} }", [[[], 1]]);
assert.ok(loop[0].error || /interrupted/i.test(JSON.stringify(loop)), "laço infinito deveria ser interrompido");
passed += 3;
console.log("OK   erros, console e interrupção");

console.log(passed + " verificações passaram");
