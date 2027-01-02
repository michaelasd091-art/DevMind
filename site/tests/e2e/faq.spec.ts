import { test, expect, reveal, attachScreenshot } from "./fixtures";

test.describe("Seção FAQ", () => {
  test("abre e fecha o primeiro item (details/summary)", async ({
    page,
    siteErrors,
  }, testInfo) => {
    await page.goto("/");

    const faq = page.locator("#faq");
    await reveal(faq);

    await expect(faq.locator("#faq-title")).toBeVisible();

    const items = faq.locator("details.qa");
    const count = await items.count();
    expect(count).toBeGreaterThan(0);

    const first = items.first();
    await first.scrollIntoViewIfNeeded();

    // Começa fechado; o corpo da resposta não está visível.
    await expect(first).not.toHaveAttribute("open", "");
    await expect(first.locator(".qa-body")).toBeHidden();

    // Clica no summary (pergunta) → abre e mostra a resposta.
    const summary = first.locator("summary");
    await expect(summary).toBeVisible();
    await summary.click();
    await expect(first).toHaveAttribute("open", "");
    await expect(first.locator(".qa-body")).toBeVisible();

    await attachScreenshot(page, testInfo, "faq-aberto");

    // Clica de novo → fecha.
    await summary.click();
    await expect(first).not.toHaveAttribute("open", "");
    await expect(first.locator(".qa-body")).toBeHidden();
  });

  test("itens funcionam de forma independente e o teclado abre/fecha", async ({
    page,
    siteErrors,
  }) => {
    await page.goto("/");

    const faq = page.locator("#faq");
    await reveal(faq);

    const items = faq.locator("details.qa");
    const first = items.nth(0);
    const second = items.nth(1);

    await first.locator("summary").scrollIntoViewIfNeeded();
    await first.locator("summary").click();
    await expect(first).toHaveAttribute("open", "");

    // Abrir o segundo não fecha o primeiro (details independentes).
    await second.locator("summary").scrollIntoViewIfNeeded();
    await second.locator("summary").click();
    await expect(second).toHaveAttribute("open", "");
    await expect(first).toHaveAttribute("open", "");

    // Fecha o segundo com Enter no summary.
    await second.locator("summary").focus();
    await page.keyboard.press("Enter");
    await expect(second).not.toHaveAttribute("open", "");
  });

  test("todas as perguntas do FAQ estão presentes", async ({
    page,
    siteErrors,
  }) => {
    await page.goto("/");

    const faq = page.locator("#faq");
    await reveal(faq);

    const summaries = faq.locator("details.qa > summary");
    await expect(summaries.first()).toBeVisible();

    // O FAQ tem as 11 perguntas definidas em src/content.js.
    await expect(summaries).toHaveCount(11);
    await expect(faq).toContainText("Funciona mesmo sem internet?");
    await expect(faq).toContainText("Quais são os requisitos?");
  });

  test("botão 'Copiar SHA-256' existe na página (seção Download)", async ({
    page,
    siteErrors,
  }) => {
    await page.goto("/");

    await reveal(page.locator("#download"));
    const copyBtn = page.getByRole("button", { name: /Copiar SHA-256/i });
    await expect(copyBtn).toHaveCount(1);
    await expect(copyBtn).toBeVisible();
    await expect(copyBtn).toBeEnabled();
  });
});
