// Pass the extracted assets of the three packages. Simulate an update at the
// same WebView origin, keeping IndexedDB, localStorage and navigation history.
import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import { enter, contents } from "../test-editor.mjs";
import { resolve } from "node:path";
const paths = process.argv.slice(2).map((d) => resolve(d));
assert.equal(paths.length, 3);
const browser = await chromium.launch({
  executablePath: "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
try {
  const p = await browser.newPage({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
  });
  p.setDefaultTimeout(50000);
  let root = paths[0];
  const origin = "https://appassets.androidplatform.net";
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  await p.route("**/*", (route) => {
    const url = new URL(route.request().url());
    return url.origin === origin
      ? route.fulfill({ path: root + url.pathname })
      : route.abort();
  });
  const click = (name) =>
    p.getByRole("button", { name, exact: true }).first().click();
  const go = async (slug) => p.goto(origin + "/index.html#" + slug);
  await go("editor");
  const old = "print('meu rascunho')";
  await enter(p, old);
  await p.waitForFunction(
    (v) => JSON.parse(localStorage["devmind-v1"]).code["livre-py"] === v,
    old,
  );
  for (const dir of paths.slice(1)) {
    root = dir;
    await p.reload();
    await p.waitForSelector(".cm-line");
    assert.equal(await contents(p), old);
  }
  await click("Início");
  await click("Treinar agora");
  await enter(p, "def resolver(x):\n    return 0");
  await click("Executar testes");
  await p.locator(".output .error").first().waitFor();
  const py = "def resolver(x):\n    return 2*x";
  await enter(p, py);
  await click("Executar testes");
  await p.getByText(/Treino concluído! · 4\/4/).waitFor();
  await click("Praticar em JavaScript");
  await p.getByText("JavaScript", { exact: true }).first().waitFor();
  const js = "function resolver(x) { return x * 2; }";
  await enter(p, js);
  await click("Executar testes");
  await p.getByText(/Treino concluído! · 4\/4/).waitFor();
  await p.reload();
  await p.waitForSelector(".cm-line");
  assert.equal(await contents(p), js);
  await click("Praticar em Python");
  await p.getByRole("button", { name: "Python", exact: true }).waitFor();
  assert.equal(await contents(p), py);
  await click("Todos os treinos");
  await p.getByText("Python · 1/12", { exact: true }).waitFor();
  const study = await p.evaluate(() => JSON.parse(localStorage["devmind-v1"]));
  assert.equal(study.code["livre-py"], old);
  assert.equal(study.working["treino-dobro-js"], js);
  assert.equal(study.working["treino-dobro-py"], py);
  assert.deepEqual(study.done, []);
  assert.deepEqual(study.solved, []);
  assert.deepEqual(errors, []);
  console.log(
    "Origem contínua 1.3 → 1.4 → 2.0, treino com erro e acerto, dois idiomas, XP e rascunhos OK",
  );
} finally {
  await browser.close();
}
