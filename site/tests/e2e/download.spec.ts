import { test, expect, reveal, attachScreenshot } from "./fixtures";
import { APK_SHA256, APK_FILENAME, APK_URL, SITE_VERSION } from "./constants";

test.describe("Seção Download", () => {
  test("mostra o nome do APK, o SHA-256 correto e o link oficial", async ({
    page,
    siteErrors,
  }, testInfo) => {
    await page.goto("/");

    const download = page.locator("#download");
    await reveal(download.locator(".dl-card"));
    await reveal(download.locator(".section-head"));
    await expect(download).toBeVisible();

    // O texto visível da seção traz o SHA-256 completo do APK 1.2.0.
    await expect(download).toContainText(APK_SHA256);
    await expect(download).toContainText(`SHA-256 do APK`);

    // O link de download do APK (botão principal da seção) tem o href oficial.
    const apkLink = download
      .getByRole("link", { name: new RegExp(`Baixar APK ${SITE_VERSION}`, "i") })
      .first();
    await expect(apkLink).toBeVisible();
    await expect(apkLink).toHaveAttribute("href", APK_URL);
    // O nome do arquivo do APK aparece no href do link de download.
    await expect(apkLink).toHaveAttribute("href", new RegExp(`${APK_FILENAME}$`));
    // Deve ser um link de download (atributo download).
    await expect(apkLink).toHaveAttribute("download", "");

    // A seção, no total, referencia o nome do arquivo do APK.
    const html = await download.innerHTML();
    expect(html).toContain(APK_FILENAME);

    await attachScreenshot(page, testInfo, "download-secao");
  });

  test("botão 'Copiar SHA-256' existe e é clicável", async ({
    page,
    siteErrors,
  }) => {
    await page.goto("/");

    const download = page.locator("#download");
    await reveal(download.locator(".dl-card"));

    const copyBtn = download.getByRole("button", { name: /Copiar SHA-256/i });
    await expect(copyBtn).toBeVisible();
    await expect(copyBtn).toBeEnabled();

    // Clicar não deve gerar erros de console (o código trata falhas de clipboard).
    await copyBtn.click();
    // O botão continua na página após o clique.
    await expect(download.getByRole("button", { name: /Copiar SHA-256|Copiado/i })).toBeVisible();
  });

  test("botão 'Copiar SHA-256' copia o hash (Chromium)", async ({
    page,
    siteErrors,
    context,
  }) => {
    test.skip(
      test.info().project.name !== "chromium",
      "permissões de clipboard só são suportadas no Chromium",
    );

    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.goto("/");

    const download = page.locator("#download");
    await reveal(download.locator(".dl-card"));

    const copyBtn = download.getByRole("button", { name: /Copiar SHA-256/i });
    await copyBtn.click();

    // O rótulo muda para "Copiado" após a cópia bem-sucedida.
    await expect(download.getByRole("button", { name: /Copiado/i })).toBeVisible();

    // O conteúdo da área de transferência é exatamente o SHA-256.
    const clip = await page.evaluate(() => navigator.clipboard.readText());
    expect(clip.trim().toLowerCase()).toBe(APK_SHA256.toLowerCase());
  });

  test("chips de metadados do download estão visíveis", async ({
    page,
    siteErrors,
  }) => {
    await page.goto("/");

    const download = page.locator("#download");
    await reveal(download.locator(".dl-card"));

    await expect(download).toContainText(`Versão ${SITE_VERSION}`);
    await expect(download).toContainText("Licença ISC");
    await expect(download).toContainText("Código aberto");
  });
});
