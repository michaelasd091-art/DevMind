/* ==========================================================================
 * AGENTE 08 — Navegação e Transições (DevMind 1.4.0 "Motion Experience")
 * --------------------------------------------------------------------------
 * Lógica PURA de navegação, sem React e sem tocar em `window`/`document` no
 * import (seguro para Node/testes e SSR). Só a função `applyTheme` e
 * `viewTransitionAvailable` consultam o DOM, e só quando chamadas.
 *
 * Contém:
 *  - normalização e busca difusa que ignora acentos (100% offline, sem rede);
 *  - catálogo de seções da navegação (sidebar/dock) e resolução de rota → seção;
 *  - histórico de rotas para decidir a direção da transição (avançar/voltar);
 *  - tema (alterna `document.documentElement.dataset.theme` = light/dark/vazio);
 *  - catálogo de comandos da Command Palette (Ctrl/Cmd+K).
 * ========================================================================== */

/* ----------------------------- normalização ----------------------------- */

/** Remove acentos, caixa e espaços extras. "Ação" e "acao" viram o mesmo. */
export function normalize(text) {
  return String(text ?? "")
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Busca difusa offline que ignora acentos.
 * Devolve `null` se não casar, ou `{ score, positions }` (score maior = melhor).
 * Ordem de preferência: substring exata normalizada > todos os termos em
 * sequência (subsequência) > todos os termos presentes (em qualquer ordem).
 */
export function fuzzy(query, target) {
  const q = normalize(query);
  if (!q) return { score: 0, positions: [] };
  const t = normalize(target);
  const direct = directIndex(q, t);
  if (direct !== -1) return { score: 1000 - direct, positions: range(direct, q.length) };
  const terms = q.split(" ").filter(Boolean);
  let pos = 0;
  let cursor = 0;
  let ok = true;
  for (const term of terms) {
    const at = t.indexOf(term, cursor);
    if (at === -1) {
      ok = false;
      break;
    }
    pos += at - cursor;
    cursor = at + term.length;
  }
  if (ok) return { score: 500 - pos, positions: [] };
  const packed = t.replace(/\s+/g, "");
  const qq = terms.join("");
  const sub = subsequenceIndex(qq, packed);
  if (sub) return { score: 200 + qq.length - sub.gap, positions: [] };
  // Fallback: termos únicos pequenos podem casar por distância de edição
  // (ex.: "revisao" ≈ "revisoes", "lab" ≈ "lab") — tolera 1 erro por termo curto.
  const all = t.split(" ");
  for (const term of terms) {
    if (term.length < 3) continue; // termos muito curtos não usam edição
    for (const word of all) {
      const d = editDistance(term, word);
      if (d <= 1 && Math.abs(term.length - word.length) <= 1)
        return { score: 120 - d * 20, positions: [] };
    }
  }
  return null;
}

function editDistance(a, b) {
  if (!a.length) return b.length;
  if (!b.length) return a.length;
  const prev = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    let cur = [i];
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + cost);
    }
    prev.splice(0, prev.length, ...cur);
  }
  return prev[b.length];
}

function directIndex(q, t) {
  const words = t.split(" ");
  for (let i = 0; i < words.length; i++) {
    const idx = words.slice(i).join(" ").indexOf(q);
    if (idx === 0) return i;
  }
  return t.indexOf(q);
}

function subsequenceIndex(q, t) {
  let i = 0;
  let first = -1;
  let last = -1;
  for (let j = 0; j < t.length && i < q.length; j++) {
    if (t[j] === q[i]) {
      if (first === -1) first = j;
      last = j;
      i++;
    }
  }
  if (i !== q.length) return null;
  return { gap: last - first - q.length + 1 };
}

function range(start, len) {
  return Array.from({ length: len }, (_, i) => start + i);
}

/* ------------------------------- seções --------------------------------- */

/** Seções da navegação principal. `slug` também é o hash da rota. */
export const SECTIONS = Object.freeze([
  { slug: "inicio", title: "Início", icon: "House" },
  { slug: "trilhas", title: "Trilhas", icon: "Layers" },
  { slug: "laboratorio", title: "Laboratório", icon: "FlaskConical" },
  { slug: "projetos", title: "Projetos", icon: "FolderCode" },
  { slug: "revisoes", title: "Revisões", icon: "History" },
  { slug: "orientador", title: "Orientador", icon: "BrainCircuit" },
]);

/** Itens do dock (barra inferior do celular) — mesmo vocabulário das seções. */
export const DOCK = Object.freeze([
  { slug: "inicio", title: "Início", icon: "House" },
  { slug: "trilhas", title: "Trilhas", icon: "Layers" },
  { slug: "editor", title: "Editor", icon: "CodeXml" },
  { slug: "orientador", title: "Orientador", icon: "BrainCircuit" },
  { slug: "perfil", title: "Perfil", icon: "User" },
]);

/** Onde esta rota "mora" na navegação (para o item ativo). */
export function sectionOf(route) {
  const path = String(route || "").split("/")[0] || "inicio";
  if (path === "missao" || path === "trilha" || path === "pratica" || path === "desafio")
    return "trilhas";
  if (path === "projeto" || path === "arquivo") return "projetos";
  if (path === "treinos" || path === "treino") return "editor";
  if (path === "estatisticas") return "inicio";
  return path;
}

/** Profundidade da rota (para decidir a direção da transição). */
export function depthOf(route) {
  const raw = String(route || "");
  if (!raw || raw === "inicio") return 0;
  const parts = raw.split("/");
  const base = { inicio: 0, trilhas: 1, trilha: 2, missao: 3, pratica: 4, desafio: 2, editor: 1, projeto: 2, arquivo: 2, laboratorio: 1, projetos: 1, revisoes: 1, orientador: 1, perfil: 1, estatisticas: 1 };
  return (base[parts[0]] ?? 1) + (parts.length > 1 ? 0.5 : 0);
}

/**
 * Direção da transição entre duas rotas:
 *  - "forward": avançou (entra da direita);
 *  - "back": voltou (entra da esquerda);
 *  - "none": mesma profundidade (crossfade).
 * `history` é a lista de rotas visitadas (pilha simples mantida pelo App).
 */
export function directionFor(from, to, history = []) {
  if (from === to) return "none";
  const idx = history.lastIndexOf(to);
  if (idx !== -1 && idx === history.length - 1) return "back"; // voltou para a anterior
  const a = depthOf(from);
  const b = depthOf(to);
  if (b > a) return "forward";
  if (b < a) return "back";
  return "none";
}

/** Mantém uma pilha curta de rotas (sem recarregar página nem perder estado). */
export function createHistory(limit = 30) {
  let stack = [];
  return {
    push(route) {
      if (stack[stack.length - 1] === route) return;
      stack.push(route);
      if (stack.length > limit) stack = stack.slice(-limit);
    },
    get: () => stack.slice(),
    last: () => stack[stack.length - 1],
    previous: () => stack[stack.length - 2],
  };
}

/* -------------------------------- tema ---------------------------------- */

/** Tema efetivo: "light" | "dark" (lê o que está aplicado no <html>). */
export function effectiveTheme() {
  if (typeof document === "undefined") return "dark";
  const t = document.documentElement.dataset.theme;
  if (t === "light" || t === "dark") return t;
  try {
    return window.matchMedia?.("(prefers-color-scheme: light)").matches
      ? "light"
      : "dark";
  } catch {
    return "dark";
  }
}

/** Alterna o tema: escuro ↔ claro, gravando em `document.documentElement.dataset.theme`. */
export function toggleTheme() {
  if (typeof document === "undefined") return "dark";
  const next = effectiveTheme() === "light" ? "dark" : "light";
  document.documentElement.dataset.theme = next;
  try {
    localStorage.setItem("devmind-theme", next);
  } catch {
    /* armazenamento indisponível: o tema ainda vale nesta aba */
  }
  return next;
}

/** Restaura o tema salvo (chamado uma vez ao abrir o app). */
export function restoreTheme() {
  if (typeof document === "undefined") return;
  try {
    const saved = localStorage.getItem("devmind-theme");
    if (saved === "light" || saved === "dark")
      document.documentElement.dataset.theme = saved;
  } catch {
    /* ignore */
  }
}

/* ------------------------- View Transitions (opcional) ------------------- */

/** View Transitions API disponível e movimento permitido. */
export function viewTransitionAvailable() {
  if (typeof document === "undefined") return false;
  if (typeof document.startViewTransition !== "function") return false;
  try {
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return false;
    const attr = document.documentElement.getAttribute("data-motion");
    if (attr === "reduced") return false;
  } catch {
    /* ignore */
  }
  return true;
}

/* --------------------------- Command Palette ----------------------------- */

/** Ações fixas da paleta (o mesmo vocabulário pedido na tarefa). */
export const PALETTE_ACTIONS = Object.freeze([
  { id: "lesson", title: "Ir para lição", hint: "Escolha uma lição do catálogo", icon: "BookOpen" },
  { id: "run", title: "Executar código", hint: "Abrir o editor e rodar", icon: "Play" },
  { id: "lab", title: "Abrir laboratório", hint: "Passo a passo das operações", icon: "FlaskConical" },
  { id: "theme", title: "Alternar tema", hint: "Escuro ↔ claro", icon: "SunMoon" },
  { id: "home", title: "Voltar ao início", hint: "Tela inicial do DevMind", icon: "House" },
]);

/**
 * Monta a lista de comandos para a paleta.
 * `data` (opcional): { lessons, modules } — usado para "Ir para lição".
 * Devolve itens { id, kind: "action"|"lesson", title, subtitle, run() } puros:
 * `run` recebe o contexto do App (go, start, toggleTheme, openLesson, ...).
 */
export function paletteItems(ctx = {}) {
  const { lessons = [], modules = [] } = ctx.data || {};
  const items = PALETTE_ACTIONS.map((a) => ({
    id: "action:" + a.id,
    kind: "action",
    title: a.title,
    subtitle: a.hint,
    icon: a.icon,
  }));
  // Lições (limite para a busca difusa ser rápida e a lista curta)
  const limit = 400;
  (lessons || []).slice(0, limit).forEach((l, i) => {
    const mod = modules[l.t] || {};
    items.push({
      id: "lesson:" + l.id,
      kind: "lesson",
      title: l.uid ? `${l.uid} · ${l.title}` : l.title,
      subtitle: [l.track, mod.title].filter(Boolean).join(" · "),
      lessonId: l.id,
      icon: "BookOpen",
      order: i,
    });
  });
  return items;
}

/** Filtra e ordena itens por busca difusa. */
export function searchPalette(items, query, limit = 12) {
  const q = normalize(query);
  if (!q) return items.slice(0, limit);
  const scored = [];
  for (const item of items) {
    const hay = `${item.title} ${item.subtitle || ""}`;
    const m = fuzzy(q, hay);
    if (m) scored.push({ item, score: m.score });
  }
  scored.sort((a, b) => b.score - a.score || (a.item.order ?? 0) - (b.item.order ?? 0));
  return scored.slice(0, limit).map((x) => x.item);
}

export default {
  normalize,
  fuzzy,
  SECTIONS,
  DOCK,
  sectionOf,
  depthOf,
  directionFor,
  createHistory,
  effectiveTheme,
  toggleTheme,
  restoreTheme,
  viewTransitionAvailable,
  PALETTE_ACTIONS,
  paletteItems,
  searchPalette,
};
