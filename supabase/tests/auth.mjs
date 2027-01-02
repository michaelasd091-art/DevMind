// Local services only. Use disposable accounts and a local mail catcher.
import { createClient } from "@supabase/supabase-js";
import { strict as assert } from "node:assert";
import { randomUUID } from "node:crypto";
const url = process.env.SUPABASE_TEST_URL || "http://127.0.0.1:58888";
const mail = process.env.SUPABASE_TEST_MAIL || "http://127.0.0.1:58125";
for (const base of [url, mail])
  assert.match(base, /^http:\/\/127\.0\.0\.1:\d+$/);
const client = () =>
  createClient(url, process.env.SUPABASE_TEST_KEY || "test-anon", {
    auth: { persistSession: false, autoRefreshToken: false },
  });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
export async function otp(email) {
  for (let i = 0; i < 30; i++) {
    const res = await fetch(mail + "/api/v1/messages");
    const item = (await res.json()).messages.find((m) =>
      m.To.some((x) => x.Address === email),
    );
    if (item) {
      const msg = await (
        await fetch(mail + "/api/v1/message/" + item.ID)
      ).json();
      const token = msg.Text.match(/\b[0-9]{6,10}\b/)?.[0];
      if (token) return token;
    }
    await sleep(300);
  }
  throw Error("Código não recebido");
}
function check(r) {
  if (r.error)
    throw Error([r.error.code, r.error.message?.slice(0, 70)].join(" "));
  return r.data;
}
export async function register(resend = false) {
  const c = client(),
    email = randomUUID() + "@example.org",
    password = randomUUID() + "Aa1!";
  check(await c.auth.signUp({ email, password }));
  if (resend) {
    const original = await otp(email);
    await sleep(Number(process.env.SUPABASE_TEST_WAIT || 1600));
    check(await c.auth.resend({ type: "signup", email }));
    for (let i = 0; i < 20 && (await otp(email)) === original; i++)
      await sleep(300);
  }
  check(
    await c.auth.verifyOtp({ email, token: await otp(email), type: "signup" }),
  );
  check(await c.auth.signOut());
  const { user } = check(await c.auth.signInWithPassword({ email, password }));
  return { c, email, password, id: user.id };
}
if (import.meta.main) {
  const a = await register(true),
    b = await register();
  console.log("cadastro, confirmação, saída e entrada OK");
  const rpc = (c, owner_id, operation, expected, payload) =>
    c.rpc("study_sync", { owner_id, operation, expected, payload });
  const first = check(await rpc(a.c, a.id));
  assert.equal(first.xp, 0);
  const op = randomUUID();
  const doc = {
    name: "A",
    goal: 4,
    done: [18, 18],
    solved: [],
    reviews: { 18: { variant: 1, times: 1, next: Date.now() + 1000 } },
    projects: { teste: { name: "Estudo" } },
    files: { a: { name: "a.py", lang: "py", project: "teste" } },
    code: { a: "print(7)" },
    working: { a: "print(7)" },
    attempts: [
      { id: 18, event: randomUUID(), ok: true, at: Date.now() / 1000 },
    ],
  };
  assert.equal(check(await rpc(a.c, a.id, op, 0, doc)).xp, 100);
  assert.equal(check(await rpc(a.c, a.id, op, 0, doc)).status, "replayed");
  assert.equal(
    check(await rpc(a.c, a.id, randomUUID(), 0, doc)).status,
    "stale",
  );
  assert.ok((await rpc(b.c, a.id)).error);
  assert.ok((await rpc(client(), a.id)).error);
  assert.ok(
    (await rpc(b.c, b.id, randomUUID(), 0, { ...doc, projects: {} })).error,
  );
  for (const table of [
    "profiles",
    "preferences",
    "projects",
    "project_files",
    "code_versions",
    "lesson_progress",
    "project_progress",
    "reviews",
    "attempts",
  ]) {
    assert.ok((await client().from(table).select()).error);
    const own = check(await a.c.from(table).select());
    if (table !== "project_progress") assert.ok(own.length, table);
    assert.equal(
      check(await b.c.from(table).select().eq("user_id", a.id)).length,
      0,
    );
    assert.ok((await b.c.from(table).insert({ user_id: a.id })).error);
    assert.ok(
      (await b.c.from(table).update({ user_id: a.id }).eq("user_id", a.id))
        .error,
    );
    assert.ok((await b.c.from(table).delete().eq("user_id", a.id)).error);
  }
  console.log("anon, A, B, RLS, FK, idempotência, XP e CAS OK");
  const two = client();
  check(
    await two.auth.signInWithPassword({ email: a.email, password: a.password }),
  );
  assert.equal(check(await rpc(two, a.id)).document.code.a, "print(7)");
  const duplicate = {
    ...doc,
    done: [18],
    attempts: [...doc.attempts, { ...doc.attempts[0], event: randomUUID() }],
  };
  const other = check(await rpc(two, a.id, randomUUID(), 1, duplicate));
  assert.equal(other.xp, 100);
  assert.equal(check(await two.from("attempts").select()).length, 2);
  assert.equal(check(await two.from("lesson_progress").select()).length, 1);
  check(await two.auth.refreshSession());
  await sleep(Number(process.env.SUPABASE_TEST_WAIT || 1600));
  const old = await otp(a.email);
  check(await a.c.auth.resetPasswordForEmail(a.email));
  let token = old;
  for (let i = 0; i < 15 && token === old; i++) {
    await sleep(300);
    token = await otp(a.email);
  }
  const pass = randomUUID() + "Aa1!";
  check(await a.c.auth.verifyOtp({ email: a.email, token, type: "recovery" }));
  check(await a.c.auth.updateUser({ password: pass }));
  check(await a.c.auth.signOut());
  check(await a.c.auth.signInWithPassword({ email: a.email, password: pass }));
  console.log("segunda sessão, refresh e recuperação OK");
}
