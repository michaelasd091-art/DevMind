import { PGlite } from "@electric-sql/pglite";
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
const pg = new PGlite();
const a = randomUUID(),
  b = randomUUID();
await pg.exec(
  `create role anon; create role authenticated;create schema auth;
create table auth.users(id uuid primary key,email_confirmed_at timestamptz);
insert into auth.users values ('${a}',now()),('${b}',now());
create function auth.uid() returns uuid language sql as $$select current_setting('test.owner',true)::uuid$$;
grant usage on schema auth to authenticated;
` +
    readFileSync(
      new URL("../migrations/202701010001_devmind.sql", import.meta.url),
      "utf8",
    ),
);
const as = async (id) =>
  pg.exec("reset role;set role authenticated;set test.owner='" + id + "'");
const call = async (id, op = null, rev = null, doc = null) =>
  (
    await pg.query("select public.study_sync($1,$2,$3,$4) as v", [
      id,
      op,
      rev,
      doc,
    ])
  ).rows[0].v;
await pg.exec("set role anon");
await assert.rejects(call(a));
await as(a);
const data = {
  name: "A",
  done: [0, 17, 18, 417],
  solved: [1],
  attempts: [{ id: 18, ok: true, event: randomUUID(), at: 10 }],
  reviews: { 417: { times: 1, variant: 1, next: 100 } },
  code: { "DM-400-js": "let x=1" },
};
const op = randomUUID();
assert.equal((await call(a, op, 0, data)).xp, 600);
assert.equal((await call(a, op, 0, data)).status, "replayed");
assert.equal((await call(a, randomUUID(), 0, data)).status, "stale");
assert.equal((await call(a, randomUUID(), 1, data)).xp, 600);
assert.equal((await pg.query("select * from public.attempts")).rows.length, 1);
await assert.rejects(call(a, randomUUID(), 2, { ...data, xp: 3000 }));
await as(b);
await assert.rejects(call(a));
assert.equal(
  (await pg.query("select * from public.project_files")).rows.length,
  0,
);
await assert.rejects(pg.exec("update public.profiles set display_name='B'"));
await pg.exec("reset role");
await assert.rejects(
  pg.exec(
    `insert into public.project_files (user_id,file_id,project_id,language,name,content,revision) values ('${b}','x','catalog','py','other','',1)`,
  ),
);
await pg.exec(`delete from auth.users where id='${a}'`);
for (const table of [
  "profiles",
  "preferences",
  "lesson_progress",
  "project_progress",
  "projects",
  "project_files",
  "code_versions",
  "reviews",
  "attempts",
  "devmind_private.snapshots",
  "devmind_private.receipts",
])
  assert.equal((await pg.query("select * from " + table)).rows.length, 0);
console.log(
  "PostgreSQL isolado com Auth simulado • migração, RLS, FK, idempotência, XP e cascata OK",
);
await pg.close();
