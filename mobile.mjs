import { mkdirSync } from "node:fs";
mkdirSync("../scratch",{recursive:true});
import { enter, contents } from "./test-editor.mjs";
import { chromium } from "playwright-core";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  executablePath: "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
const p = await browser.newPage({ viewport: { width: 390, height: 844 } });
p.setDefaultTimeout(35000);
p.on("console", (e) => console.log(e.text().slice(0, 300)));
p.on("requestfailed", (r) => console.log(r.url(), r.failure()));
p.on("pageerror", (e) => console.log(e));
const origin = "https://appassets.androidplatform.net";
const apk = process.env.APK_ASSETS;
if (apk) {
  await p.context().route("**/*", (route) => {
    const url = new URL(route.request().url());
    if (url.origin !== origin) return route.abort();
    return route.fulfill({ path: apk + url.pathname });
  });
}
const go = async (path) => {
  await p.goto(
    (apk ? origin : "http://127.0.0.1:3000") + "/index.html#" + path,
  );
  await p.waitForTimeout(200);
};
const click = (t) => p.getByText(t, { exact: true }).last().click();
const snap = async (n) => p.screenshot({ path: "../scratch/" + n + ".png" });
async function exercise(code, pattern, free = true) {
  await enter(p, code);
  await click(free ? "Executar código" : "Executar testes");
  const status = p.locator(".output");
  await status.waitFor();
  console.log(await status.innerText());
  assert.match(await status.innerText(), pattern);
}
try {
  await go("inicio");
  await snap("mobhome");
  await click("Editor");
  await exercise("for i in range(3)\n    print(i)", /SyntaxError/);
  await exercise("print(6*7)", /42/);
  await exercise("x=2\nprint(x/0)", /Linha 2.*ZeroDivisionError/);
  await snap("mobpython");
  await click("JavaScript");
  await exercise("const x = ;", /SyntaxError/);
  await exercise("console.log(42)", /42/);
  await exercise("let x=1;\nconsole.log(abc)", /ReferenceError/);
  await p.reload();
  await p.waitForSelector(".cm-line");
  assert.equal(await contents(p), "let x=1;\nconsole.log(abc)");
  await go("projeto/0");
  await exercise(
    "function resolver(nums){return nums.reduce((a,b)=>a+b,0)}",
    /concluído/,
    false,
  );
  await click("Python");
  await exercise(
    "def resolver(nums):\n    return sum(nums)",
    /concluído/,
    false,
  );
  await go("perfil");
  await p.setInputFiles('input[aria-label="Histórico"]', {
    name: "conversas.json",
    mimeType: "application/json",
    buffer: Buffer.from(
      JSON.stringify([
        {
          mapping: {
            node: {
              message: {
                create_time: Date.now() / 1000,
                author: { role: "user" },
                content: { parts: ["Não entendi recursão"] },
              },
            },
            bot: {
              message: {
                author: { role: "assistant" },
                content: { parts: ["não entendo pilhas"] },
              },
            },
          },
        },
      ]),
    ),
  });
  await p.getByText("Ver plano").waitFor();
  await click("Ver plano");
  await p.getByText("Recursão", { exact: true }).waitFor();
  await snap("mobplan");
  await click("Recursão");
  await click("Outro exemplo");
  await p.getByText(/Conte de 3/).waitFor();
  await snap("moblesson");
  console.log("OK");
} finally {
  await browser.close();
}
