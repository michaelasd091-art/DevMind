import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { exercises, recommend, practiceFile } from "./training.js";
import { empty, backup, backupFile } from "./study.js";
import { lessons } from "./data.js";
const solutions = {
  dobro: ["x*2", "x*2"],
  faixa: ["x>60", "x>60"],
  nome: ["x.strip().lower()", "x.trim().toLowerCase()"],
  ultimo: ["x[-1] if x else -1", "x.length?x[x.length-1]:-1"],
  positivos: [
    "sum(v for v in x if v>0)",
    "x.filter(v=>v>0).reduce((a,b)=>a+b,0)",
  ],
  fila: ["x[1:]", "x.slice(1)"],
  soma: ["x+resolver(x-1) if x else 0", "x?x+resolver(x-1):0"],
  unicos: ["len(set(x))", "new Set(x).size"],
  busca: ["x.index(0) if 0 in x else -1", "x.indexOf(0)"],
  saldo: ['x["entrada"]-x["saida"]', "x.entrada-x.saida"],
  matriz: [
    "sum(row[i] for i,row in enumerate(x))",
    "x.reduce((a,row,i)=>a+row[i],0)",
  ],
  aprovados: ["sum(v>=7 for v in x)", "x.filter(v=>v>=7).length"],
};
let js;
globalThis.self = {};
globalThis.postMessage = (d) => {
  js = d.value;
};
await import("./runner.js");
const keys = new Set();
for (const ex of exercises) {
  const [py, expr] = solutions[ex.id];
  const tests = ex.tests.map(([x, y]) => [[x], y]);
  const input = JSON.stringify({
    code: "def resolver(x):\n    return " + py,
    tests,
  });
  const result = spawnSync(
    "python3",
    [
      "-B",
      "-c",
      "import sys; from public.student import execute; print(execute(sys.argv[1]))",
      input,
    ],
    { timeout: 8000, encoding: "utf8" },
  );
  assert.equal(result.status, 0, result.stderr);
  js = undefined;
  await self.onmessage({
    data: {
      payload: { code: "function resolver(x){return " + expr + "}", tests },
    },
  });
  for (const rows of [JSON.parse(result.stdout), js]) {
    assert.equal(rows.length, 4);
    assert.ok(
      rows.every((r) => r.ok),
      ex.id + JSON.stringify(rows),
    );
  }
  for (const lang of ["py", "js"]) keys.add(practiceFile(ex, lang).key);
}
assert.equal(keys.size, 24);
for (const lesson of lessons.filter((l) => l.example)) {
  const top = recommend(
    empty(),
    [{ topic: lesson.id, score: 6 }],
    lesson.lang,
  )[0];
  assert.equal(top.match?.topic, lesson.id);
}
const study = empty();
study.working["treino-dobro-js"] = "ok";
study.code["treino-dobro-js"] = "ok";
assert.notEqual(recommend(study, [], "js")[0].ex.id, "dobro");
assert.equal(recommend(study, [], "py")[0].ex.id, "dobro");
assert.equal(
  (await backupFile(new File([backup(study)], "test.json"))).working[
    "treino-dobro-js"
  ],
  "ok",
);
console.log(
  "96 testes em Python e QuickJS, 400 recomendações, 24 rascunhos e backup OK",
);
