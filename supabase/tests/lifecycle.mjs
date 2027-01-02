// Requires an isolated local Auth server and a short-lived access token.
import { createClient } from "@supabase/supabase-js";
import assert from "node:assert/strict";
import { deleteAccount } from "../functions/delete-account/handler.js";
const base = process.env.SUPABASE_TEST_URL || "http://127.0.0.1:54321";
assert.match(base, /^http:\/\/127\.0\.0\.1:\d+$/);
const client = (key = process.env.SUPABASE_TEST_KEY) =>
  createClient(base, key, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
      detectSessionInUrl: false,
    },
  });
const admin = client(process.env.SUPABASE_TEST_ADMIN_KEY);
const email = crypto.randomUUID() + "@example.org",
  password = crypto.randomUUID() + "Aa1!";
const created = await admin.auth.admin.createUser({
  email,
  password,
  email_confirm: true,
});
assert.ok(
  created.data.user,
  "Verifique as configurações da instância isolada.",
);
const id = created.data.user.id;
try {
  const c = client();
  const result = await c.auth.signInWithPassword({ email, password });
  const session = result.data.session;
  assert.ok(session);
  const pause = session.expires_at * 1000 - Date.now() + 2000;
  assert.ok(
    pause < 125000,
    "Use expiração de até 120 segundos no ambiente de teste",
  );
  await new Promise((r) => setTimeout(r, pause));
  assert.ok((await client().auth.getUser(session.access_token)).error);
  const fresh = await c.auth.refreshSession({
    refresh_token: session.refresh_token,
  });
  assert.ok(fresh.data.session);
  const remove = (pass, confirm) =>
    deleteAccount(
      new Request(base, {
        method: "POST",
        headers: { authorization: "Bearer " + fresh.data.session.access_token },
        body: JSON.stringify({ password: pass, confirm }),
      }),
      client(),
      admin,
    );
  assert.equal((await remove(password, false)).status, 403);
  assert.equal((await remove(crypto.randomUUID(), true)).status, 403);
  assert.equal((await remove(password, true)).status, 200);
  assert.ok((await admin.auth.admin.getUserById(id)).error);
  assert.ok(
    (
      await c.auth.refreshSession({
        refresh_token: fresh.data.session.refresh_token,
      })
    ).error,
  );
  console.log(
    "Expiração, renovação, confirmação, reautenticação e exclusão OK",
  );
} finally {
  if ((await admin.auth.admin.getUserById(id)).data.user)
    await admin.auth.admin.deleteUser(id);
}
