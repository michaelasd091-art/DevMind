import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import { register } from "./auth.mjs";
import { contents, enter } from "../../test-editor.mjs";
const url = "http://127.0.0.1:5173/";
const browser = await chromium.launch({
  executablePath: "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
try {
  const a = await register(),
    b = await register();
  const create = async () => {
    const p = await browser.newPage({ viewport: { width: 390, height: 844 } });
    p.setDefaultTimeout(45000);
    p.on("dialog", (d) => d.accept());
    await p.goto(url + "#perfil");
    return p;
  };
  const click = (p, t) =>
    p.getByRole("button", { name: t, exact: true }).first().click();
  const go = async (p, t) => {
    await p.evaluate((t) => (location.hash = t), t);
    await p.waitForTimeout(200);
  };
  async function login(p, user) {
    await go(p, "perfil");
    await p.fill("input[type=email]", user.email);
    await p.fill("input[name=password]", user.password);
    await click(p, "Entrar");
    await synced(p);
  }
  const synced = (p) =>
    p.locator("main .sync").filter({ hasText: "Salvo na nuvem" }).waitFor();
  const one = await create();
  await go(one, "editor");
  await enter(one, "# guest");
  await login(one, a);
  await click(one, "Comparar e mesclar");
  await synced(one);
  await go(one, "editor");
  assert.equal(await contents(one), "# guest");
  await enter(one, "# A");
  await synced(one);
  const two = await create();
  await login(two, a);
  await go(two, "editor");
  assert.equal(await contents(two), "# A");
  await two.context().setOffline(true);
  await enter(two, "# B-device");
  await enter(one, "# A-device");
  await synced(one);
  await two.context().setOffline(false);
  await two.locator("main .sync").filter({ hasText: "Conflito" }).waitFor();
  await go(two, "perfil");
  await click(two, "Manter as duas");
  await synced(two);
  await go(two, "projetos");
  await two.getByText("Cópia recuperada", { exact: true }).waitFor();
  console.log("importação, segundo aparelho, fila offline e conflito OK");
  await two.context().setOffline(true);
  await go(two, "editor");
  await enter(two, "# pending");
  await go(two, "perfil");
  await click(two, "Sair");
  await go(two, "editor");
  assert.notEqual(await contents(two), "# pending");
  await two.context().setOffline(false);
  await login(two, b);
  await go(two, "editor");
  assert.ok(!(await contents(two)).includes("# A"));
  await go(two, "perfil");
  await click(two, "Sair");
  await two.reload();
  await login(two, a);
  await go(two, "editor");
  assert.equal(await contents(two), "# pending");
  console.log("saída offline, troca A/B e recarga com fila persistente OK");
} finally {
  await browser.close();
}
