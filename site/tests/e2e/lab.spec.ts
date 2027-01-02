import { test, expect, reveal, attachScreenshot } from "./fixtures";
import { LAB_MODES } from "./constants";

// Escopo do laboratório: a seção #laboratorio.
function labScope(page: import("@playwright/test").Page) {
  return page.locator("#laboratorio");
}

// Conjunto de botões dos módulos ("Busca binária", "Busca linear", "Pilha").
function modeButton(page: import("@playwright/test").Page, mode: string) {
  return labScope(page)
    .getByRole("group", { name: "Módulo do laboratório" })
    .getByRole("button", { name: mode, exact: true });
}

function stepInfo(page: import("@playwright/test").Page) {
  return labScope(page).locator(".lab-card .step-info");
}

function labNote(page: import("@playwright/test").Page) {
  return labScope(page).locator(".lab-note");
}

test.describe("Laboratório interativo", () => {
  test("mostra os três módulos e começa no modo Busca binária", async ({
    page,
    siteErrors,
  }) => {
    await page.goto("/");

    const lab = labScope(page);
    await reveal(lab.locator(".lab-card"));
    await expect(lab.locator("#lab-title")).toBeVisible();

    for (const mode of LAB_MODES) {
      const btn = modeButton(page, mode);
      await btn.scrollIntoViewIfNeeded();
      await expect(btn).toBeVisible();
    }

    // Estado inicial: "Busca binária" selecionada (aria-pressed="true").
    await expect(modeButton(page, "Busca binária")).toHaveAttribute("aria-pressed", "true");
    await expect(modeButton(page, "Busca linear")).toHaveAttribute("aria-pressed", "false");
    await expect(modeButton(page, "Pilha")).toHaveAttribute("aria-pressed", "false");

    // Passo 1 do algoritmo (alvo padrão 16 → 3 passos em busca binária).
    await expect(stepInfo(page)).toHaveText(/Passo 1\/3/);
  });

  for (const mode of LAB_MODES) {
    test(`modo "${mode}": avançar passos muda a saída e Reiniciar volta ao início`, async ({
      page,
      siteErrors,
    }, testInfo) => {
      await page.goto("/");

      const lab = labScope(page);
      await reveal(lab.locator(".lab-card"));

      const modeBtn = modeButton(page, mode);
      await modeBtn.scrollIntoViewIfNeeded();
      await modeBtn.click();
      await expect(modeBtn).toHaveAttribute("aria-pressed", "true");

      const nextBtn = lab.getByRole("button", { name: /Próximo passo/i });
      const prevBtn = lab.getByRole("button", { name: /Anterior/i });
      const resetBtn = lab.getByRole("button", { name: /Reiniciar/i });

      const initialStep = (await stepInfo(page).textContent())?.trim() ?? "";
      const initialNote = (await labNote(page).textContent())?.trim() ?? "";
      expect(initialNote.length).toBeGreaterThan(0);

      // No passo inicial, "Anterior" está desabilitado.
      await expect(prevBtn).toBeDisabled();
      // Há próximos passos disponíveis.
      await expect(nextBtn).toBeEnabled();

      // Avança um passo: a saída visível (nota + contador de passo) muda.
      await nextBtn.click();
      await expect
        .poll(async () => (await stepInfo(page).textContent())?.trim())
        .not.toBe(initialStep);
      const afterStepNote = (await labNote(page).textContent())?.trim() ?? "";
      expect(afterStepNote, "A saída do laboratório deve mudar após avançar").not.toBe(initialNote);
      await expect(prevBtn).toBeEnabled();

      await attachScreenshot(page, testInfo, `lab-${mode}-passo2`);

      // Avança até o último passo: "Próximo passo" fica desabilitado no fim.
      const maxClicks = 12;
      for (let i = 0; i < maxClicks; i++) {
        if (await nextBtn.isDisabled()) break;
        await nextBtn.click();
      }
      await expect(nextBtn).toBeDisabled();
      const finalStep = (await stepInfo(page).textContent())?.trim() ?? "";
      expect(finalStep).not.toBe(initialStep);
      const finalNote = (await labNote(page).textContent())?.trim() ?? "";
      expect(finalNote).not.toBe(initialNote);

      // Reiniciar volta ao passo inicial (mesma nota e mesmo contador).
      await resetBtn.click();
      await expect(stepInfo(page)).toHaveText(initialStep);
      await expect(labNote(page)).toHaveText(initialNote);
      await expect(prevBtn).toBeDisabled();

      await attachScreenshot(page, testInfo, `lab-${mode}-reiniciado`);
    });
  }

  test("Busca binária: resultado final encontra o alvo 16 no índice 4", async ({
    page,
    siteErrors,
  }) => {
    await page.goto("/");

    const lab = labScope(page);
    await reveal(lab.locator(".lab-card"));

    // Alvo padrão é 16. Avança até o fim.
    const nextBtn = lab.getByRole("button", { name: /Próximo passo/i });
    for (let i = 0; i < 10; i++) {
      if (await nextBtn.isDisabled()) break;
      await nextBtn.click();
    }

    await expect(labNote(page)).toContainText("Encontrou 16 no índice 4");
    await expect(stepInfo(page)).toHaveText(/Passo 3\/3/);
  });

  test("Busca linear: comparar item a item muda a lista marcada a cada passo", async ({
    page,
    siteErrors,
  }) => {
    await page.goto("/");

    const lab = labScope(page);
    await reveal(lab.locator(".lab-card"));

    const modeBtn = modeButton(page, "Busca linear");
    await modeBtn.scrollIntoViewIfNeeded();
    await modeBtn.click();

    const cells = lab.locator(".cells .cell");
    await expect(cells).toHaveCount(7);

    // A cada passo a busca linear descarta mais uma célula (classe "dropped").
    await expect(lab.locator(".cells .cell.dropped")).toHaveCount(1);
    await expect(labNote(page)).toContainText("não é 16");

    await lab.getByRole("button", { name: /Próximo passo/i }).click();

    await expect(lab.locator(".cells .cell.dropped")).toHaveCount(2);
    await expect(labNote(page)).toContainText("não é 16");
  });

  test("Pilha: empilhar e desempilhar muda o estado da pilha", async ({
    page,
    siteErrors,
  }) => {
    await page.goto("/");

    const lab = labScope(page);
    await reveal(lab.locator(".lab-card"));

    const modeBtn = modeButton(page, "Pilha");
    await modeBtn.scrollIntoViewIfNeeded();
    await modeBtn.click();

    // Estado inicial: "Pilha vazia".
    await expect(labNote(page)).toContainText("Pilha vazia");
    await expect(lab.locator('.cells[role="img"]')).toHaveAttribute("aria-label", /Pilha atual: vazia/);

    const nextBtn = lab.getByRole("button", { name: /Próximo passo/i });
    await nextBtn.click();
    await expect(labNote(page)).toContainText("Empilhou 4");
    await expect(lab.locator('.cells[role="img"]')).toHaveAttribute("aria-label", /Pilha atual: 4/);

    // Avança até a primeira operação de desempilhar (passo 4: "Desempilhou 1").
    for (let i = 0; i < 3; i++) {
      await nextBtn.click();
    }
    await expect(labNote(page)).toContainText("Desempilhou 1. Sai o último que entrou: [4, 7]");
    await expect(lab.locator('.cells[role="img"]')).toHaveAttribute("aria-label", /Pilha atual: 4, 7/);
  });

  test("botões de alvo mudam o resultado da busca", async ({
    page,
    siteErrors,
  }) => {
    await page.goto("/");

    const lab = labScope(page);
    await reveal(lab.locator(".lab-card"));

    // Grupo de alvos (botões numerados), rotulado por "ALVO".
    const targetGroup = lab.getByRole("group", { name: "ALVO" });
    await expect(targetGroup).toBeVisible();
    await expect(lab.locator(".lab-card-head")).toContainText("Alvo: 16");

    // Clica no alvo 2 (existe na lista ordenada).
    await targetGroup.getByRole("button", { name: "2", exact: true }).click();
    await expect(lab.locator(".lab-card-head")).toContainText("Alvo: 2");
    await expect(stepInfo(page)).toHaveText(/Passo 1\//);
  });
});
