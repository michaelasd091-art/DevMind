import { defineConfig, devices } from "@playwright/test";
import { fileURLToPath } from "node:url";
import path from "node:path";

// Caminho absoluto da raiz do projeto site/ (funciona com ESM, independente do cwd).
const siteRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)));

// URL publicada do GitHub Pages (usada pelo projeto "live" e pelo smoke pós-deploy).
const LIVE_BASE_URL =
  process.env.LIVE_BASE_URL || "https://michaelasd091-art.github.io/DevMind/";

// Quando PLAYWRIGHT_LIVE=1, o projeto "live" é habilitado e o webServer local é desligado.
// Usado pelo workflow site-smoke-live.yml contra a URL publicada.
const isLive = process.env.PLAYWRIGHT_LIVE === "1";

const LOCAL_BASE_URL = "http://127.0.0.1:4173/DevMind/";

// Serve o build de produção localmente (vite preview). Como o base do build é
// "/DevMind/", o preview serve a página em http://127.0.0.1:4173/DevMind/.
const webServer = isLive
  ? undefined
  : {
      command: "npm run preview -- --port 4173 --strictPort --host 127.0.0.1",
      url: LOCAL_BASE_URL,
      reuseExistingServer: !process.env.CI,
      timeout: 60_000,
    };

// Projetos contra o preview local (navegadores desktop + emulação mobile).
const siteProjects = [
  {
    name: "chromium",
    use: {
      ...devices["Desktop Chrome"],
      viewport: { width: 1280, height: 800 },
      baseURL: LOCAL_BASE_URL,
    },
    testIgnore: /live\.spec\.ts/,
  },
  {
    name: "firefox",
    use: {
      ...devices["Desktop Firefox"],
      viewport: { width: 1280, height: 800 },
      baseURL: LOCAL_BASE_URL,
    },
    testIgnore: /live\.spec\.ts/,
  },
  {
    name: "webkit",
    use: {
      ...devices["Desktop Safari"],
      viewport: { width: 1280, height: 800 },
      baseURL: LOCAL_BASE_URL,
    },
    testIgnore: /live\.spec\.ts/,
  },
  // Mobile: emulação do Pixel 7 (Chrome, Android).
  {
    name: "mobile-chrome",
    use: {
      ...devices["Pixel 7"],
      baseURL: LOCAL_BASE_URL,
    },
    testIgnore: /live\.spec\.ts/,
  },
  // Mobile: emulação do iPhone 14 (Safari/WebKit, ~390px de largura).
  {
    name: "mobile-safari",
    use: {
      ...devices["iPhone 14"],
      baseURL: LOCAL_BASE_URL,
    },
    testIgnore: /live\.spec\.ts/,
  },
];

// Projeto de smoke pós-publicação: só existe quando PLAYWRIGHT_LIVE=1.
const liveProject = {
  name: "live",
  testMatch: /live\.spec\.ts/,
  use: {
    ...devices["Desktop Chrome"],
    viewport: { width: 1280, height: 800 },
    baseURL: LIVE_BASE_URL,
  },
};

export default defineConfig({
  testDir: "./tests/e2e",

  projects: isLive ? [liveProject] : siteProjects,

  // Retries: 0 em execução local; 1 no CI para tolerar flakiness de rede/rendering.
  retries: process.env.CI ? 1 : 0,

  reporter: [
    ["list"],
    [
      "html",
      {
        outputFolder: "playwright-report",
        open: "never",
        title: "DevMind — Testes E2E",
      },
    ],
  ],

  // As screenshots ficam em site/tests/e2e/screenshots/ (cada teste gera um
  // subdiretório com seus artefatos; anexadas ao relatório HTML).
  outputDir: path.join(siteRoot, "tests/e2e/screenshots"),

  use: {
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
    video: "retain-on-failure",
  },

  webServer,

  // Concorrência: mantém os testes rápidos; cada teste usa uma página própria.
  fullyParallel: true,
  workers: process.env.CI ? undefined : 1,
});
