import { test, expect, reveal, attachScreenshot, expectAllImagesLoaded } from "./fixtures";
import {
  SITE_TITLE,
  SITE_NAME,
  APK_SHA256,
  APK_FILENAME,
  APK_URL,
} from "./constants";

// ---------------------------------------------------------------------------
// Testes de "não tela preta": a página carrega, o React renderiza o conteúdo,
// o título está correto e não há erros de console/pageerror.
// ---------------------------------------------------------------------------

test.describe("Carregamento da página (não tela preta)", () => {
  test("carrega com o título correto e o #root preenchido", async ({
    page,
    siteErrors,
  }, testInfo) => {
    await page.goto("/");

    // Título exato do documento.
    await expect(page).toHaveTitle(SITE_TITLE);

    // O React deve ter renderizado conteúdo dentro de #root (não tela preta).
    const root = page.locator("#root");
    await expect(root).toBeVisible();
    await expect
      .poll(async () => (await root.locator("*").count()) > 0, {
        message: "#root está vazio — provável tela preta",
      })
      .toBe(true);

    // O <main> com o conteúdo principal está presente e visível.
    const main = page.locator("main#main");
    await expect(main).toBeVisible();

    await attachScreenshot(page, testInfo, "pagina-carregada");
  });

  test("seção hero visível com o nome DevMind e texto de download", async ({
    page,
    siteErrors,
  }, testInfo) => {
    await page.goto("/");

    const hero = page.locator("#topo");
    await expect(hero).toBeVisible();

    // O hero deve conter o nome do produto (no subtítulo "O DevMind junta...").
    await expect(hero).toContainText(SITE_NAME);

    // O CTA de download do hero aponta para o APK oficial.
    const heroDownload = hero.getByRole("link", { name: /baixar apk/i });
    await expect(heroDownload).toBeVisible();
    await expect(heroDownload).toHaveAttribute("href", APK_URL);

    // O herói não pode ser uma tela preta: o título principal deve ter texto.
    const h1 = hero.locator("h1");
    await expect(h1).toBeVisible();
    const h1Text = (await h1.textContent())?.trim() ?? "";
    expect(h1Text.length).toBeGreaterThan(10);

    await attachScreenshot(page, testInfo, "hero");
  });

  test("seção de download visível com APK e SHA-256", async ({
    page,
    siteErrors,
  }, testInfo) => {
    await page.goto("/");

    const download = page.locator("#download");
    // O cartão e o título são `.reveal` (opacidade 0 até entrar na viewport).
    await reveal(download.locator(".dl-card"));
    await reveal(download.locator(".section-head"));

    // O cabeçalho da seção está visível.
    await expect(download.locator("#download-title")).toBeVisible();
    await expect(download).toContainText("Baixar o DevMind");

    // O nome do arquivo do APK (presente no link) e o SHA-256 correto aparecem.
    await expect(download).toContainText(APK_SHA256);
    const dlLink = download.getByRole("link", { name: /baixar apk/i }).first();
    await expect(dlLink).toHaveAttribute("href", APK_URL);
    await expect(dlLink).toHaveAttribute("href", new RegExp(APK_FILENAME));

    await attachScreenshot(page, testInfo, "download");
  });

  test("todas as imagens carregam (nenhuma quebrada)", async ({
    page,
    siteErrors,
  }) => {
    await page.goto("/");
    await expectAllImagesLoaded(page);
  });
});

// ---------------------------------------------------------------------------
// O teste abaixo é o coração da regressão que motivou esta suíte: um erro de
// console do tipo `ReferenceError: GithubIcon is not defined` deve derrubar o
// build. O fixture `siteErrors` já falha qualquer teste com erro de console,
// então este teste específico reforça a checagem explícita.
// ---------------------------------------------------------------------------
test("nenhum erro de console ou pageerror durante a navegação completa", async ({
  page,
  siteErrors,
}) => {
  await page.goto("/");

  // Percorre a página toda para disparar lazy-loading e observadores.
  await page.evaluate(async () => {
    const step = Math.floor(window.innerHeight * 0.8);
    for (let y = 0; y <= document.body.scrollHeight; y += step) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 60));
    }
    window.scrollTo(0, 0);
  });
  await page.waitForTimeout(200);

  // Se houver erro de console/pageerror, o fixture `siteErrors` já lançou erro.
});
