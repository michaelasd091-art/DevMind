// Valores de referência do site, conferidos com site/src/content.js e site/index.html.
// Se um destes mudar de propósito, atualize aqui e em src/content.js.

export const SITE_TITLE =
  "DevMind — Aprenda Python e JavaScript no Android offline";

export const SITE_NAME = "DevMind";

export const SITE_VERSION = "1.2.0";

// SHA-256 do APK 1.2.0 (SITE.sha256 em src/content.js).
export const APK_SHA256 =
  "b333dc02afab0963733156265f19d7ffd687812325fc7d279cd9a13a5d4c5302";

// Nome do arquivo do APK exibido no link de download.
export const APK_FILENAME = "DevMind-1.2.0.apk";

// URL oficial do APK (SITE.apk em src/content.js).
export const APK_URL =
  "https://github.com/michaelasd091-art/DevMind/raw/downloads/DevMind-1.2.0.apk";

// Âncoras do menu de navegação do header (Header.jsx — NAV).
export const NAV_LINKS: Array<{ label: string; hash: string }> = [
  { label: "Recursos", hash: "#recursos" },
  { label: "Trilhas", hash: "#trilhas" },
  { label: "Laboratório", hash: "#laboratorio" },
  { label: "Orientador", hash: "#orientador" },
  { label: "Download", hash: "#download" },
  { label: "FAQ", hash: "#faq" },
];

// Módulos do laboratório interativo (Lab.jsx — MODES).
export const LAB_MODES = ["Busca binária", "Busca linear", "Pilha"] as const;
