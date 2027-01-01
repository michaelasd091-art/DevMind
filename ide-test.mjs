import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import { enter, contents } from "./test-editor.mjs";
const browser = await chromium.launch({
  executablePath: "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
try {
  const p = await browser.newPage({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
  });
  p.on("pageerror", (e) => console.log(e));
  p.setDefaultTimeout(9000);
  const click = (t) =>
    p.getByRole("button", { name: t, exact: true }).last().click();
  const key = (k) => p.keyboard.press(k);
  const shot = async (name) => {
    await p.evaluate(() => window.scrollTo(0, 0));
    await p.waitForTimeout(250);
    await p.screenshot({ path: "docs/" + name + ".png" });
  };
  await p.goto("http://127.0.0.1:3000/");
  await p.waitForSelector(".hero");
  await p.evaluate(() => document.fonts.ready);
  await shot("inicio");
  await click("Editor");
  await enter(p, "def dobro(n):");
  await key("Enter");
  assert.equal(await contents(p), "def dobro(n):\n    ");
  await p.keyboard.insertText("if n > 0:");
  await key("Enter");
  assert.match(await contents(p), /\n        $/);
  await enter(p, "x = [n for n in range(4)\n     if n > 1]");
  await p.waitForTimeout(500);
  assert.equal(await p.locator(".inlineProblem").count(), 0);
  await enter(p, 'print("x:")');
  await key("Enter");
  assert.equal(await contents(p), 'print("x:")\n');
  await enter(p, "def ola(nome)");
  await click("Inserir dois-pontos");
  await click("Nova linha");
  assert.equal(await contents(p), "def ola(nome):\n    ");
  await enter(
    p,
    "def quadrados(n):\n    return [i*i for i in range(n)]\n\nprint(quadrados(5))",
  );
  await key("Escape");
  await p.waitForTimeout(600);
  await shot("editor");
  await click("Sugerir");
  await p.waitForSelector(".cm-tooltip-autocomplete");
  await key("Escape");
  await click("Comentar linha");
  assert.match(await contents(p), /# print/);
  await click("Desfazer");
  assert.doesNotMatch(await contents(p), /# print/);
  await click("JavaScript");
  await enter(p, "function soma(a, b) ");
  await key("{");
  assert.match(await contents(p), /\{\}$/);
  await key("Enter");
  assert.match(await contents(p), /\{\n  \n\}$/);
  await enter(p, "console.log(2 + 3)");
  await click("Executar código");
  await p.locator(".output").waitFor();
  await enter(p, "const x = ;");
  await p.locator(".inlineProblem").waitFor();
  await click("Recuperar último código aprovado");
  assert.equal(await contents(p), "console.log(2 + 3)");
  await enter(
    p,
    "function dobro(n) {\n  return n * 2;\n}\n\nconsole.log(dobro(21));",
  );
  await click("Executar código");
  await p.locator(".output").waitFor();
  await shot("javascript");
  await click("Modo foco");
  await click("Sair do foco");
  await click("Python");
  assert.match(await contents(p), /quadrados/);
  await click("Executar código");
  await click("Interromper");
  await p.getByText(/Execução interrompida/).waitFor();
  await p.goto("http://127.0.0.1:3000/#laboratorio");
  await p.getByText("Próximo passo", { exact: true }).click();
  await shot("laboratorio");
  console.log("IDE OK");
} finally {
  await browser.close();
}
