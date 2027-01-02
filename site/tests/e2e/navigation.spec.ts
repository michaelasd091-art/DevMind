import { test, expect, reveal, attachScreenshot } from "./fixtures";
import { NAV_LINKS } from "./constants";

const isMobileProject = (projectName: string) => projectName.startsWith("mobile");

test.describe("Navegação pelo header", () => {
  test("links do menu apontam para as seções existentes", async ({
    page,
    siteErrors,
  }) => {
    await page.goto("/");

    const nav = page.locator("header nav.nav");
    if (isMobileProject(test.info().project.name)) {
      // No mobile os links ficam no menu móvel (abrindo pelo botão ☰).
      await page.locator(".menu-btn").click();
      const mobileNav = page.locator("#menu-mobile");
      await expect(mobileNav).toHaveClass(/open/);
      for (const { label, hash } of NAV_LINKS) {
        const link = mobileNav.getByRole("link", { name: label, exact: true });
        await expect(link).toHaveAttribute("href", hash);
        // A seção-alvo precisa existir na página.
        await expect(page.locator(hash)).toHaveCount(1);
      }
      await page.keyboard.press("Escape");
      return;
    }

    await expect(nav).toBeVisible();
    for (const { label, hash } of NAV_LINKS) {
      const link = nav.getByRole("link", { name: label, exact: true });
      await expect(link).toBeVisible();
      await expect(link).toHaveAttribute("href", hash);
      // A seção-alvo precisa existir na página.
      await expect(page.locator(hash)).toHaveCount(1);
    }
  });

  test("clicar em cada link do menu leva à seção (desktop)", async ({
    page,
    siteErrors,
  }, testInfo) => {
    test.skip(isMobileProject(testInfo.project.name), "menu mobile é coberto no teste seguinte");

    await page.goto("/");
    const nav = page.locator("header nav.nav");

    for (const { label, hash } of NAV_LINKS) {
      const link = nav.getByRole("link", { name: label, exact: true });
      await link.scrollIntoViewIfNeeded();
      await link.click();

      // O hash da URL muda para a âncora clicada.
      await expect(page).toHaveURL(new RegExp(`${hash}$`));

      // A seção-alvo existe e fica no viewport (com scroll suave, damos um tempo).
      const target = page.locator(hash);
      await expect(target).toBeVisible();
      await expect
        .poll(async () => {
          const box = await target.boundingBox();
          if (!box) return false;
          return box.y < page.viewportSize()!.height && box.y + box.height > 0;
        }, { timeout: 5_000 })
        .toBe(true);
    }

    await attachScreenshot(page, testInfo, "navegacao-desktop");
  });

  test("menu mobile abre pelo botão ☰ e fecha com Esc", async ({
    page,
    siteErrors,
  }, testInfo) => {
    test.skip(!isMobileProject(testInfo.project.name), "comportamento do menu móvel");

    await page.goto("/");

    const menuBtn = page.locator(".menu-btn");
    const mobileNav = page.locator("#menu-mobile");

    // Inicialmente fechado.
    await expect(menuBtn).toBeVisible();
    await expect(menuBtn).toHaveAttribute("aria-expanded", "false");
    await expect(mobileNav).not.toHaveClass(/\bopen\b/);

    // Abre pelo botão ☰ (aria-label "Abrir menu").
    await page.getByRole("button", { name: "Abrir menu" }).click();
    await expect(mobileNav).toHaveClass(/\bopen\b/);
    await expect(menuBtn).toHaveAttribute("aria-expanded", "true");
    await expect(mobileNav).toBeVisible();

    // Todos os links de seção ficam visíveis no menu aberto.
    for (const { label, hash } of NAV_LINKS) {
      const link = mobileNav.getByRole("link", { name: label, exact: true });
      await expect(link).toBeVisible();
      await expect(link).toHaveAttribute("href", hash);
    }

    await attachScreenshot(page, testInfo, "menu-mobile-aberto");

    // Esc fecha e devolve o foco ao botão do menu.
    await page.keyboard.press("Escape");
    await expect(mobileNav).not.toHaveClass(/\bopen\b/);
    await expect(menuBtn).toHaveAttribute("aria-expanded", "false");
    await expect(menuBtn).toBeFocused();

    // Abre de novo e confirma que o botão alterna para "Fechar menu".
    await page.getByRole("button", { name: "Abrir menu" }).click();
    await expect(page.getByRole("button", { name: "Fechar menu" })).toBeVisible();
    await page.getByRole("button", { name: "Fechar menu" }).click();
    await expect(mobileNav).not.toHaveClass(/\bopen\b/);
  });

  test("no menu mobile, clicar num link fecha o menu e vai para a seção (mobile)", async ({
    page,
    siteErrors,
  }, testInfo) => {
    test.skip(!isMobileProject(testInfo.project.name), "comportamento do menu móvel");

    await page.goto("/");
    const menuBtn = page.locator(".menu-btn");
    const mobileNav = page.locator("#menu-mobile");

    await menuBtn.click();
    await expect(mobileNav).toHaveClass(/\bopen\b/);

    // Clica no link "Download" (último link de seção).
    await mobileNav.getByRole("link", { name: "Download", exact: true }).click();

    await expect(mobileNav).not.toHaveClass(/\bopen\b/);
    await expect(menuBtn).toHaveAttribute("aria-expanded", "false");
    await expect(page).toHaveURL(/#download$/);
  });

  test("link da marca (#topo) e link 'Pular para o conteúdo' existem", async ({
    page,
    siteErrors,
  }) => {
    await page.goto("/");

    const brand = page.locator("header a.brand");
    await expect(brand).toHaveAttribute("href", "#topo");
    await expect(brand).toBeVisible();

    const skip = page.locator("a.skip");
    await expect(skip).toHaveAttribute("href", "#main");
    // O skip link fica oculto até receber foco; deve existir no DOM.
    await expect(skip).toHaveCount(1);

    // A âncora de download no fim da página (link do laboratório) existe.
    await reveal(page.locator("#laboratorio"));
    const labCta = page.locator("#laboratorio a.lab-cta");
    await expect(labCta).toHaveAttribute("href", "#download");
  });
});
