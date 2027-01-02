import { test as base, expect, type Page, type TestInfo } from "@playwright/test";
import { fileURLToPath } from "node:url";
import path from "node:path";

// Raiz do projeto site/ (usada para montar caminhos de screenshot).
export const SITE_ROOT = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../..",
);

// Pasta onde as screenshots explícitas dos testes são salvas.
export const SCREENSHOTS_DIR = path.join(SITE_ROOT, "tests/e2e/screenshots");

// Erro de console ou de página capturado durante o teste.
export type SiteError = {
  kind: "console" | "pageerror";
  text: string;
  source: string;
};

// Padrões de erro de console que NÃO indicam defeito do site (anexos opcionais).
// Mantido vazio de propósito: qualquer erro de console deve falhar o teste.
const BENIGN_CONSOLE_ERRORS: RegExp[] = [];

export function isBenignError(text: string): boolean {
  return BENIGN_CONSOLE_ERRORS.some((re) => re.test(text));
}

/**
 * Instala coletores de `console` (type === "error") e `pageerror` na página.
 * Retorna o array que vai sendo preenchido com os erros encontrados.
 */
export function collectPageErrors(page: Page): SiteError[] {
  const errors: SiteError[] = [];
  page.on("console", (msg) => {
    if (msg.type() !== "error") return;
    const text = msg.text();
    if (isBenignError(text)) return;
    const loc = msg.location();
    errors.push({
      kind: "console",
      text,
      source: loc.url ? `${loc.url}:${loc.lineNumber}:${loc.columnNumber}` : "",
    });
  });
  page.on("pageerror", (err) => {
    const text = err?.message ?? String(err);
    if (isBenignError(text)) return;
    errors.push({
      kind: "pageerror",
      text,
      source: err?.stack?.split("\n")[1]?.trim() ?? "",
    });
  });
  return errors;
}

/**
 * Fixture `siteErrors`: coleta erros de console/pageerror desde o início do
 * teste e, ao final, FALHA o teste se houver qualquer erro.
 *
 * Um teste que espere erros de console propositalmente pode usar
 * `expect(errors.length).toBeGreaterThan(0)` e depois `errors.length = 0`.
 */
export const test = base.extend<{ siteErrors: SiteError[] }>({
  siteErrors: async ({ page }, use, testInfo) => {
    const errors = collectPageErrors(page);
    await use(errors);
    if (errors.length > 0) {
      const detail = errors
        .map((e, i) => `  ${i + 1}. [${e.kind}] ${e.text}${e.source ? ` (${e.source})` : ""}`)
        .join("\n");
      await testInfo.attach("console-errors.txt", {
        body: detail,
        contentType: "text/plain",
      });
      throw new Error(
        `Foram encontrados ${errors.length} erro(s) de console/página:\n${detail}`,
      );
    }
  },
});

export { expect };

/**
 * Salva uma screenshot em tests/e2e/screenshots/ e a anexa ao relatório HTML.
 * O arquivo é nomeado com o nome do projeto + teste + rótulo para não colidir.
 */
export async function attachScreenshot(
  page: Page,
  testInfo: TestInfo,
  label: string,
): Promise<string> {
  const slug = (s: string) =>
    s
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-zA-Z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .toLowerCase();

  const fileName = `${slug(testInfo.project.name)}__${slug(testInfo.titlePath.slice(1).join("-"))}__${slug(label)}.png`;
  const dir = path.join(SCREENSHOTS_DIR, testInfo.project.name);
  const filePath = path.join(dir, fileName);

  // No mobile a página inteira passa de 32767px de altura *física* (altura
  // CSS × devicePixelRatio) e o Playwright recusa o fullPage. Nesse caso
  // capturamos a página inteira até o limite com `clip`.
  const MAX_PX = 32767;
  const metrics = await page.evaluate(() => ({
    height: Math.max(
      document.documentElement.scrollHeight,
      document.body.scrollHeight,
    ),
    width: Math.max(
      document.documentElement.scrollWidth,
      document.body.scrollWidth,
    ),
    scale: window.devicePixelRatio || 1,
  }));
  const maxCssHeight = Math.floor(MAX_PX / metrics.scale);
  const maxCssWidth = Math.floor(MAX_PX / metrics.scale);

  if (metrics.height <= maxCssHeight && metrics.width <= maxCssWidth) {
    await page.screenshot({ path: filePath, fullPage: true });
  } else {
    await page.screenshot({
      path: filePath,
      clip: {
        x: 0,
        y: 0,
        width: Math.min(metrics.width, maxCssWidth),
        height: Math.min(metrics.height, maxCssHeight),
      },
    });
  }
  await testInfo.attach(`screenshot: ${label}`, {
    path: filePath,
    contentType: "image/png",
  });
  return filePath;
}

/**
 * Rola até o elemento, espera a animação `.reveal` terminar (classe `in`)
 * e devolve o locator já revelado.
 */
export async function reveal(locator: ReturnType<Page["locator"]>) {
  await locator.scrollIntoViewIfNeeded();
  await expect
    .poll(async () => {
      return locator.evaluate((el) => {
        // O próprio elemento ou o ancestral .reveal mais próximo deve estar "in".
        const revealEl = el.closest(".reveal") as HTMLElement | null;
        if (!revealEl) return true;
        return revealEl.classList.contains("in");
      });
    }, { timeout: 10_000 })
    .toBe(true);
  return locator;
}

/**
 * Verifica que todas as <img> da página carregaram (naturalWidth > 0) e
 * não ficaram quebradas.
 */
export async function expectAllImagesLoaded(page: Page) {
  // Rola a página inteira para forçar o carregamento das imagens com loading="lazy".
  await page.evaluate(async () => {
    const step = Math.floor(window.innerHeight * 0.8);
    for (let y = 0; y <= document.body.scrollHeight; y += step) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 40));
    }
    window.scrollTo(0, 0);
  });

  // Depois troca todos para loading="eager" (garantia extra) e espera o carregamento.
  await page.evaluate(async () => {
    const imgs = Array.from(document.querySelectorAll("img"));
    imgs.forEach((img) => {
      img.loading = "eager";
    });
    await Promise.all(
      imgs.map(
        (img) =>
          new Promise<void>((resolve) => {
            if (img.complete) return resolve();
            const done = () => resolve();
            img.addEventListener("load", done, { once: true });
            img.addEventListener("error", done, { once: true });
            // Fallback: não trava se o evento não disparar.
            setTimeout(done, 8000);
          }),
      ),
    );
  });

  const broken = await page.evaluate(() => {
    return Array.from(document.querySelectorAll("img"))
      .filter((img) => !(img.complete && img.naturalWidth > 0))
      .map((img) => img.getAttribute("src") || "(sem src)");
  });

  expect(broken, `Imagens quebradas: ${broken.join(", ")}`).toEqual([]);

  const count = await page.locator("img").count();
  expect(count, "A página deve ter imagens (hero, telas do app, etc.)").toBeGreaterThan(0);
}
