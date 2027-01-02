import {
  test,
  expect,
  reveal,
  attachScreenshot,
  expectAllImagesLoaded,
  collectPageErrors,
} from "./fixtures";
import {
  SITE_TITLE,
  SITE_NAME,
  APK_SHA256,
  APK_FILENAME,
  APK_URL,
} from "./constants";

// ---------------------------------------------------------------------------
// Smoke pós-publicação (@live): roda contra a URL publicada do GitHub Pages.
// Habilitado com PLAYWRIGHT_LIVE=1 (ver playwright.config.ts e
// .github/workflows/site-smoke-live.yml). Verifica o essencial:
//   - não é tela preta (título + hero + conteúdo renderizado)
//   - nenhum erro de console/pageerror
//   - seção de download visível com o APK e o SHA-256 corretos
//   - imagens carregadas
// ---------------------------------------------------------------------------

// Guarda defensiva: evita que o spec rode contra o preview local por engano.
test.skip(
  process.env.PLAYWRIGHT_LIVE !== "1",
  "Smoke @live só roda com PLAYWRIGHT_LIVE=1 contra a URL publicada",
);

test.describe("Smoke pós-publicação (@live)", { tag: "@live" }, () => {
  test("página publicada renderiza (não tela preta), sem erros de console", async ({
    page,
  }, testInfo) => {
    const errors = collectPageErrors(page);

    const response = await page.goto("/", { waitUntil: "domcontentloaded" });
    // Página responde 200.
    expect(response?.status(), "A URL publicada deve responder 200").toBe(200);

    await expect(page).toHaveTitle(SITE_TITLE);

    // #root preenchido e hero visível com o nome DevMind.
    await expect
      .poll(async () => (await page.locator("#root *").count()) > 0, {
        message: "#root vazio — provável tela preta",
      })
      .toBe(true);
    const hero = page.locator("#topo");
    await expect(hero).toBeVisible();
    await expect(hero).toContainText(SITE_NAME);

    await expectAllImagesLoaded(page);

    await attachScreenshot(page, testInfo, "live-home");

    // Nenhum erro de console/pageerror na página publicada.
    const detail = errors
      .map((e, i) => `  ${i + 1}. [${e.kind}] ${e.text}${e.source ? ` (${e.source})` : ""}`)
      .join("\n");
    expect(errors, `Erros de console/página na URL publicada:\n${detail}`).toEqual([]);
  });

  test("download visível com o APK 1.2.0 e o SHA-256 corretos (@live)", async ({
    page,
  }, testInfo) => {
    const errors = collectPageErrors(page);

    await page.goto("/");
    await expect(page).toHaveTitle(SITE_TITLE);

    const download = page.locator("#download");
    await reveal(download);
    await expect(download).toBeVisible();
    await expect(download).toContainText(APK_SHA256);

    const apkLink = download
      .getByRole("link", { name: /Baixar APK/i })
      .first();
    await expect(apkLink).toHaveAttribute("href", APK_URL);
    await expect(apkLink).toHaveAttribute("href", new RegExp(`${APK_FILENAME}$`));

    await attachScreenshot(page, testInfo, "live-download");

    expect(errors, `Erros de console/página na URL publicada:\n${JSON.stringify(errors)}`).toEqual([]);
  });
});
