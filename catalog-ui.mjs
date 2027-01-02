import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import { enter, contents } from "./test-editor.mjs";
import catalog from "./DevMind_400.json" with { type: "json" };
const browser = await chromium.launch({
  executablePath: "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
try {
  const p = await browser.newPage({ viewport: { width: 360, height: 800 } });
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  const url = "http://127.0.0.1:3000/";
  p.setDefaultTimeout(45000);
  await p.addInitScript(() => {
    if (!sessionStorage.getItem("first")) {
      localStorage.setItem(
        "devmind-v1",
        JSON.stringify({
          name: "Estudante",
          goal: 5,
          done: [0, 17],
          solved: [0],
          code: { 0: "legacy", "livre-py": "keep" },
          attempts: [],
          current: 17,
          reviews: {},
          scores: [],
        }),
      );
      sessionStorage.setItem("first", "1");
    }
  });
  const click = (t) =>
    p.getByRole("button", { name: t, exact: true }).first().click();
  const go = async (slug) => {
    await p.goto(url + "#" + slug);
    await p.waitForTimeout(200);
  };
  const saved = () => p.evaluate(() => JSON.parse(localStorage["devmind-v1"]));
  const fit = async () =>
    assert.ok(
      await p.evaluate(() => document.body.scrollWidth <= innerWidth),
      p.url(),
    );
  await go("trilhas");
  await p.waitForSelector(".lookup");
  await fit();
  await click("Python");
  await click("JavaScript");
  await click("Fundamentos");
  assert.equal(await p.locator(".catalog .row").count(), 6);
  for (const n of [1, 120, 200, 201, 400]) {
    const l = catalog.lessons[n - 1];
    await go("trilhas");
    await p.fill("input[type=search]", l.uid);
    await p.locator(".catalog .row").first().click();
    await p.getByRole("button", { name: "Tentar responder" }).waitFor();
    assert.equal(await p.locator(".more-toggle:visible").count(), 0);
    await click("Tentar responder");
    await p.getByText(l.question, { exact: true }).waitFor();
    assert.equal(await p.locator("pre").first().textContent(), l.example.code);
    assert.equal(await p.getByText("Ver solução", { exact: true }).count(), 0);
    const options = p.locator(".panel .list button");
    if (n === 1) {
      await click("Dar uma pista");
      await p.locator(".coach").getByText(l.hint, { exact: true }).waitFor();
    }
    const original = await options.allTextContents();
    await options.nth(original.indexOf(l.options[1])).click();
    await click("Verificar resposta");
    await p.waitForSelector(".error");
    await p.reload();
    await p.waitForSelector(".panel .list button");
    assert.deepEqual(await options.allTextContents(), original);
    if (n === 1) {
      await click("Rever exemplo");
      await p.getByText(/Saída: 12/).waitFor();
    }
    await options.nth(original.indexOf(l.options[0])).click();
    await click("Verificar resposta");
    await p.waitForSelector(".success");
    await fit();
    await p.reload();
    await click("Tentar responder");
    await p.getByText(l.practice.question, { exact: true }).waitFor();
    assert.equal(await p.getByText("Ver solução", { exact: true }).count(), 0);
    const next = await options.allTextContents();
    await options.nth(next.indexOf(l.practice.options[0])).click();
    await click("Verificar resposta");
    await p.waitForSelector(".success");
    await click("Praticar no editor");
    await p.waitForSelector(".cm-line");
    await p.waitForFunction(
      (expected) =>
        [...document.querySelectorAll(".cm-line")]
          .map((x) => x.textContent)
          .join("\n") === expected,
      l.example.code,
    );
    assert.equal(await contents(p), l.example.code);
    await enter(p, "# " + l.uid);
    await p.reload();
    await p.waitForSelector(".cm-line");
    assert.equal(await contents(p), "# " + l.uid);
    await fit();
    console.log(l.uid, "OK");
  }
  await p.evaluate(() => navigator.serviceWorker.ready.then(() => true));
  await p.context().setOffline(true);
  await p.reload();
  await p.waitForSelector(".cm-line");
  assert.equal(await contents(p), "# DM-400");
  await p.context().setOffline(false);
  const d = await saved();
  assert.equal(d.done.length, 7);
  assert.equal(d.reviews[18].variant, 2);
  assert.ok(d.reviews[18].next > Date.now());
  assert.equal(d.code["livre-py"], "keep");
  assert.equal(d.code["0-js"], "legacy");
  for (const width of [360, 390, 820]) {
    await p.setViewportSize({ width, height: 820 });
    for (const slug of [
      "trilhas",
      "trilha/45",
      "missao/417",
      "revisoes",
      "projetos",
      "perfil",
      "estatisticas",
      "inicio",
    ]) {
      await go(slug);
      await fit();
    }
  }
  console.log("legacy, variants, XP, drafts, layouts OK");
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
