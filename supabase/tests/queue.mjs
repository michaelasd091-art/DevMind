import assert from "node:assert/strict";
import {
  StudyStore,
  normalize,
  backup,
  backupFile,
  portable,
  empty,
  merge,
} from "../../study.js";
const id = crypto.randomUUID(),
  marker = crypto.randomUUID();
const old = normalize({
  name: "Visitante",
  goal: 3,
  done: [0, 17],
  solved: [0],
  code: { 0: "legado" },
  attempts: [{ id: 0, ok: true, date: "2026-12-31" }],
  scores: [7],
  profile: { recent: [9] },
  analysis: "privado",
});
const file = (s) => new File([s], "backup.json");
const exported = backup(old);
assert.doesNotMatch(exported, /profile|recent|scores|privado/);
const data = await backupFile(file(exported));
assert.equal(data.code["0-js"], "legado");
await assert.rejects(
  backupFile(file(exported.replace("devmind.backup.1", "v0"))),
);
await assert.rejects(backupFile(file(exported.replace("[0,17]", "[0,418]"))));
await assert.rejects(backupFile({ size: 12000001 }));
let disk = {
  study: empty(),
  revision: 0,
  base: portable(empty()),
  outbox: [],
  conflicts: {},
};
let remote, receipt;
const mock = {
  rpc(name, args) {
    assert.equal(args.owner_id, id);
    return {
      abortSignal: async () => {
        if (!remote) {
          remote = structuredClone(args.payload);
          receipt = args.operation;
          throw Error("Resposta perdida");
        }
        assert.equal(args.operation, receipt);
        return { data: { document: remote, status: "replayed", revision: 1 } };
      },
    };
  },
};
function start() {
  const store = new StudyStore(id, structuredClone(disk), mock);
  store.schedule = () => {};
  store.save = async () => {
    disk = structuredClone(store.cache);
  };
  return store;
}
const first = start();
first.import(data, marker);
first.import(data, marker);
assert.equal(first.cache.study.attempts.length, 1);
assert.equal(first.cache.outbox.length, 1);
await first.sync();
assert.equal(first.status, "Falha ao sincronizar");
assert.equal(disk.outbox.length, 1);
first.stop();
const next = start();
await next.sync();
assert.equal(next.status, "Salvo na nuvem");
assert.equal(disk.outbox.length, 0);
next.import(data, marker);
assert.equal(next.cache.outbox.length, 0);
const two = {
  ...data,
  attempts: [
    ...data.attempts,
    { ...data.attempts[0], event: crypto.randomUUID() },
  ],
};
const combined = merge({}, data, two).data;
assert.deepEqual(combined.done, [0, 17]);
assert.equal(combined.attempts.length, 2);
const erased = merge(
  { code: { a: "v1" } },
  { ...data, code: { a: "v2" } },
  { ...data, code: {}, removed: ["a"] },
);
assert.equal(erased.data.code.a, undefined);
assert.equal(erased.conflicts.a.local, "v2");
const stale = merge(
  portable(empty()),
  { ...empty(), code: { a: "nova" } },
  data,
);
assert.equal(stale.data.name, "Visitante");
console.log(
  "Fila simulada, perda de confirmação, reinício, importação, backup, mesclagem e exclusão OK",
);
