// Run against the assets extracted from a signed APK, without a web server.
import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import metadata from "../package.json" with { type: "json" };
import { resolve } from "node:path";
const base = resolve(process.env.APK_ASSETS);
const origin = "https://appassets.androidplatform.net";
const browser = await chromium.launch({
  executablePath: "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
try {
  const p = await browser.newPage({
    viewport: { width: 360, height: 800 },
    isMobile: true,
    hasTouch: true,
    userAgent:
      "Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 Version/4.0 Chrome/135.0.0.0 Mobile Safari/537.36",
  });
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  p.setDefaultTimeout(25000);
  await p.context().route("**/*", (route) => {
    const url = new URL(route.request().url());
    if (url.origin !== origin) {
      errors.push(url.origin);
      return route.abort();
    }
    return route.fulfill({ path: base + url.pathname });
  });
  const click = (name) =>
    p.getByRole("button", { name, exact: true }).first().click();
  await p.clock.setFixedTime(new Date(2026, 3, 7, 14, 0, 0));
  await p.goto(origin + "/index.html");
  await p.locator(".b-when").filter({ hasText: metadata.version }).waitFor();
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(2200);
  await p.screenshot({
    path: "../DevMind-" + metadata.version + "-inicio.png",
  });
  for (const [pos, name] of ["Python", "JavaScript"].entries()) {
    await p.locator(".courses button").nth(pos).click();
    await p.getByRole("button", { name, pressed: true, exact: true }).waitFor();
    assert.equal(await p.locator(".catalog .row").count(), 20);
    await click("Mapa");
    await p.locator(".path-track-head").first().waitFor();
    assert.equal(await p.locator(".path-track-head").count(), 20);
    await click("Início");
  }
  await click("Meus projetos");
  await p.getByRole("button", { name: "Criar projeto" }).waitFor();
  await click("Perfil");
  await p.getByRole("button", { name: "Exportar meus dados" }).waitFor();
  await click("Trilhas");
  await p.fill("input[type=search]", "DM-400");
  await p.locator(".catalog .row").first().click();
  await click("Tentar responder");
  await p.locator(".sample").waitFor();
  assert.equal(await p.locator(".lesson-stage .options button").count(), 3);
  assert.equal(await p.locator(".lesson-stage details").count(), 0);
  assert.equal(
    await p.evaluate(() => document.body.scrollWidth <= innerWidth),
    true,
  );
  assert.deepEqual(errors, []);
  console.log(
    metadata.version,
    "OK • atalhos, 40 módulos, mapa, projetos, perfil e DM-400 offline",
  );
} finally {
  await browser.close();
}
