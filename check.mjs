import { enter } from "./test-editor.mjs";
import { chromium } from "playwright-core";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  executablePath: "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
try {
  const p = await browser.newPage({ viewport: { width: 1366, height: 960 } });
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("console", (e) => console.log(e.text()));
  p.setDefaultTimeout(30000);
  const click = (text) =>
    p
      .getByText(text, { exact: true })
      .filter({ visible: true })
      .first()
      .click();
  const url = "http://127.0.0.1:3000/";
  await p.goto(url);
  await p.waitForSelector(".hero");
  await p.evaluate(() => document.fonts.ready);
  await click("Iniciar missão");
  await click("Tentar responder");
  await click("[2, 5, 8]");
  await click("Verificar resposta");
  await p.waitForSelector(".error");
  await click("Tentar de novo");
  await click("[16, 23, 38]");
  await click("Verificar resposta");
  await p.waitForSelector(".success");
  await p.reload();
  await click("Tentar responder");
  await p.getByText(/Procure 4/).waitFor();
  assert.equal(
    await p.evaluate(() => JSON.parse(localStorage["devmind-v1"]).done.length),
    1,
  );
  await click("Projetos");
  await click("Somador de vetores");
  await click("JavaScript");
  await enter(p, "function resolver(nums){return nums.reduce((a,b)=>a+b,0)}");
  await click("Executar testes");
  await p.waitForSelector(".output[role=status]");
  console.log(await p.locator(".output[role=status]").innerText());
  assert.equal(await p.locator(".success").count(), 3);
  await click("Laboratório");
  await click("Próximo passo");
  await click("Próximo passo");
  await p.getByText(/Encontrado!/).waitFor();
  await p.click(".avatar");
  await p.setInputFiles('input[aria-label="Histórico"]', {
    name: "conversations.json",
    mimeType: "application/json",
    buffer: Buffer.from(
      JSON.stringify([
        {
          mapping: {
            node: {
              message: {
                author: { role: "user" },
                content: { parts: ["SQL select"] },
              },
            },
          },
        },
      ]),
    ),
  });
  await p.getByText(/Análise concluída/).waitFor();
  await click("Salvar perfil");
  await p.getByRole("heading", { name: "Consultas SQL" }).waitFor();
  const mobile = await browser.newPage({
    viewport: { width: 390, height: 844 },
  });
  await mobile.goto(url);
  await mobile.waitForSelector(".hero");
  await mobile.evaluate(() => document.fonts.ready);
  for (let page of [
    "inicio",
    "trilhas",
    "laboratorio",
    "projetos",
    "projeto/2",
    "perfil",
    "missao/1",
    "estatisticas",
    "revisoes",
  ]) {
    await mobile.goto(url + "#" + page);
    await mobile.waitForTimeout(90);
    assert.equal(
      await mobile.evaluate(() => document.body.scrollWidth),
      390,
      page,
    );
  }
  console.log("OK");
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
