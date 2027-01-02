/* ==========================================================================
 * AGENTE 04 — Sistema central de animação (DevMind 1.4.0 "Motion Experience")
 * --------------------------------------------------------------------------
 * Fonte da verdade: docs/animation-system.md.
 * Decisão: CSS + Web Animations API nativa (zero dependências). O Motion for
 * React (motion@15: ~1,1 MB descompactado, ~34 KB gzip no bundle mínimo) não
 * trouxe ganho que justificasse o peso — ver docs/animation-system.md §1.
 *
 * Regras de ouro:
 *  - Este módulo NÃO toca em `window`/`document` no import. Tudo que é DOM
 *    acontece dentro das funções, e cada função devolve algo inofensivo
 *    (promise resolvida / handle vazio / valor final) quando não há DOM.
 *  - Toda animação lê os tokens do agente 03 (--motion-fast/med/slow,
 *    --ease-out/in/in-out/pop, --motion-fade). Em `prefers-reduced-motion:
 *    reduce`, os tokens já zeram a duração: as funções aqui também cortam
 *    direto para o estado final (sem translação/esc ala; só um fade seco
 *    quando muito, via --motion-fade).
 *  - Só anima `transform` e `opacity` (nunca width/height/top/left).
 *
 * Uso no app (src.jsx):
 *   import { animateIn, animateOut, stagger, countUp, pulse, playWhenVisible } from "./motion.js";
 *   stagger(listaDeCartoes, { distance: 12 });           // entrada em sequência
 *   countUp(numeroEl, { from: 0, to: 1200, suffix: " XP" });
 *   playWhenVisible(section, () => pulse(botaoVerificar));
 * Uso no site (site/src/components/*):
 *   import { playWhenVisible, countUp, stagger } from "../../motion.js";
 * Uso em CSS puro (sem JS): classes `.m-in`, `.m-out`, `.m-stagger`, `.m-pulse`,
 *   `.m-count`, `.m-skeleton`, `.m-spin`, `.m-page` — ver motion.css.
 * Acessibilidade: `motionReduced()` reflete `prefers-reduced-motion` (e
 *   `data-motion="reduced"` no <html> para o botão "reduzir animações" do perfil).
 * ========================================================================== */

/* ----------------------------- constantes ----------------------------- */

/** Durações em ms — espelham os tokens do agente 03 (style.css). */
export const DURATION = Object.freeze({
  fast: 120, // toque, chip, aba, troca de cor
  med: 200, // abertura de painel, sheet parcial, expansão
  slow: 320, // transição de tela, conclusão de lição, trilha
});

/** Curvas — espelham --ease-* do agente 03. */
export const EASE = Object.freeze({
  out: "cubic-bezier(0.22, 1, 0.36, 1)", // entradas, aberturas
  in: "cubic-bezier(0.4, 0, 1, 1)", // saídas, fechamentos
  inOut: "cubic-bezier(0.65, 0, 0.35, 1)", // movimento no lugar
  pop: "cubic-bezier(0.34, 1.56, 0.64, 1)", // SÓ feedback de acerto
});

/** Distâncias (px) — duração proporcional à distância (ver docs §2). */
export const DISTANCE = Object.freeze({
  nudge: 6, // troca de linha, tab ativa
  small: 12, // cartão, item de lista
  medium: 20, // painel, sheet parcial
  large: 32, // tela inteira (empilhamento)
});

/* ------------------------- utilidades de ambiente ------------------------- */

const isBrowser = () => typeof window !== "undefined" && typeof document !== "undefined";

/** Lê o valor de um token CSS numérico (ex.: --motion-med = 200ms) em ms. */
function readMs(name, fallback) {
  if (!isBrowser()) return fallback;
  try {
    const raw = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
    if (!raw) return fallback;
    const n = parseFloat(raw);
    if (!Number.isFinite(n)) return fallback;
    return raw.endsWith("ms") ? n : raw.endsWith("s") ? n * 1000 : n;
  } catch {
    return fallback;
  }
}

/** Lê um token CSS de curva (ex.: --ease-out). */
function readEase(name, fallback) {
  if (!isBrowser()) return fallback;
  try {
    const raw = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
    return raw || fallback;
  } catch {
    return fallback;
  }
}

/**
 * true quando o usuário pediu menos movimento:
 *  - `prefers-reduced-motion: reduce` (SO/navegador), OU
 *  - `data-motion="reduced"` no <html> (preferência do perfil, agente 18), OU
 *  - `data-motion="full"` força cheio (ignora o SO — só se o usuário escolheu).
 * Sem DOM (SSR/Node): devolve false (renderiza o estado final sem animar).
 */
export function motionReduced() {
  if (!isBrowser()) return false;
  try {
    const attr = document.documentElement.getAttribute("data-motion");
    if (attr === "reduced") return true;
    if (attr === "full") return false;
    return window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
  } catch {
    return false;
  }
}

/** Observa mudanças de prefers-reduced-motion; devolve função de cancelamento. */
export function onMotionPreferenceChange(cb) {
  if (!isBrowser() || typeof cb !== "function") return () => {};
  const mq = window.matchMedia?.("(prefers-reduced-motion: reduce)");
  if (!mq) return () => {};
  const handler = (e) => cb(e.matches || motionReduced());
  if (mq.addEventListener) mq.addEventListener("change", handler);
  else if (mq.addListener) mq.addListener(handler);
  return () => {
    if (mq.removeEventListener) mq.removeEventListener("change", handler);
    else if (mq.removeListener) mq.removeListener(handler);
  };
}

/** Duração efetiva: 0 se reduzido; senão o token pedido em ms. */
export function duration(name = "med") {
  const fallback = DURATION[name] ?? DURATION.med;
  if (motionReduced()) return 0;
  const token = name === "fast" ? "--motion-fast" : name === "slow" ? "--motion-slow" : "--motion-med";
  return readMs(token, fallback);
}

/** Curva efetiva: linear se reduzido. */
export function easing(name = "out") {
  if (motionReduced()) return "linear";
  const token = name === "in" ? "--ease-in" : name === "inOut" ? "--ease-in-out" : name === "pop" ? "--ease-pop" : "--ease-out";
  return readEase(token, EASE[name] ?? EASE.out);
}

/**
 * Duração proporcional à distância (px): quanto mais longe, mais tempo —
 * mas nunca passa de 320 ms nem fica abaixo de 120 ms (exceto 0 reduzido).
 * Faixas (ver docs/animation-system.md §2, tabela "Duração pela distância"):
 *   ≤ 8 px → 120 (fast) · ≤ 16 → 140 · ≤ 24 → 160 · ≤ 40 → 180 · ≤ 80 → 220 · senão → 320 (slow).
 */
export function durationForDistance(distancePx = 12) {
  if (motionReduced()) return 0;
  const d = Math.abs(Number(distancePx) || 0);
  if (d <= 8) return DURATION.fast;
  if (d <= 16) return 140;
  if (d <= 24) return 160;
  if (d <= 40) return 180;
  if (d <= 80) return 220;
  return DURATION.slow;
}

/** Resolve o alvo: elemento, seletor CSS ou lista (primeiro item). */
function el(target) {
  if (!target) return null;
  if (typeof target === "string") return isBrowser() ? document.querySelector(target) : null;
  if (Array.isArray(target)) return el(target[0]);
  if (typeof target === "object" && "nodeType" in target) return target;
  return null;
}

/** Lista de elementos a partir de NodeList/array/seletor simples. */
function els(target) {
  if (!target) return [];
  if (typeof target === "string") return isBrowser() ? Array.from(document.querySelectorAll(target)) : [];
  if (Array.isArray(target)) return target.filter(Boolean);
  if (typeof target[Symbol.iterator] === "function") return Array.from(target).filter(Boolean);
  if (typeof target === "object" && "nodeType" in target) return [target];
  return [];
}

/** Garante que uma animação WAAPI existente pode ser cancelada de forma segura. */
function cancelAnim(el) {
  if (!el || !el.getAnimations) return;
  try {
    el.getAnimations().forEach((a) => {
      // só cancela animações deste sistema (marcadas no id) ou transições de entrada/saída
      if (typeof a.id === "string" && a.id.startsWith("dm-")) a.cancel();
    });
  } catch {
    /* ignore */
  }
}

function runAnimation(node, keyframes, options) {
  if (!node || typeof node.animate !== "function") return null; // ambiente sem WAAPI
  try {
    return node.animate(keyframes, options);
  } catch {
    return null;
  }
}

/* ------------------------------- API pública ------------------------------- */

/**
 * animateIn(alvo, opts) — entrada (transform + opacity).
 * opts: { direction: "up"|"down"|"left"|"right"|"scale"|"fade", distance: px|token,
 *         duration: "fast"|"med"|"slow"|ms, ease: "out"|"pop"|..., delay: ms,
 *         fill: "both"|"none", onDone, id }
 * Devolve Animation (ou null em SSR/reduzido). Nunca lança.
 */
export function animateIn(target, opts = {}) {
  const node = el(target);
  if (!node) return null;
  const {
    direction = "up",
    distance = DISTANCE.small,
    duration: dur, // undefined = derived from distance; número = ms direto; token = fast/med/slow
    ease = "out",
    delay = 0,
    fill = "both",
    onDone,
    id = "dm-in",
  } = opts;
  const dist = typeof distance === "number" ? distance : DISTANCE[distance] ?? DISTANCE.small;
  // duração: explícita (número ms ou token) vence; sem duração → proporcional à distância
  const ms = motionReduced()
    ? 0
    : typeof dur === "number"
      ? dur
      : typeof dur === "string"
        ? duration(dur)
        : durationForDistance(dist);
  const from = { opacity: 0 };
  switch (direction) {
    case "down": from.transform = `translate3d(0, ${-dist}px, 0)`; break;
    case "left": from.transform = `translate3d(${dist}px, 0, 0)`; break;
    case "right": from.transform = `translate3d(${-dist}px, 0, 0)`; break;
    case "scale": from.transform = "scale(0.96)"; break;
    case "fade": break;
    default: from.transform = `translate3d(0, ${dist}px, 0)`; break;
  }
  const to = direction === "fade" ? { opacity: 1 } : { opacity: 1, transform: "translate3d(0,0,0) scale(1)" };
  cancelAnim(node);
  if (motionReduced()) {
    node.style.opacity = "1";
    node.style.transform = "none";
    if (typeof onDone === "function") onDone({ finished: true });
    return null;
  }
  const anim = runAnimation(node, [from, to], { duration: ms, easing: easing(ease), delay, fill, id });
  if (anim && typeof onDone === "function") {
    (anim.finished ? anim.finished.catch(() => {}) : Promise.resolve()).then(() => onDone({ finished: true }));
  }
  return anim;
}

/**
 * animateOut(alvo, opts) — saída; devolve Promise que resolve quando terminou.
 * Devolve sempre Promise<boolean> (true = terminou normalmente, false = cortado/reduzido).
 * opts: { direction: "down"|"up"|"left"|"right"|"scale"|"fade", distance, duration, ease: "in"|...,
 *         delay, onDone, remove: boolean (remove o elemento após sair) }
 */
export function animateOut(target, opts = {}) {
  const node = el(target);
  if (!node) return Promise.resolve(false);
  const {
    direction = "down",
    distance = DISTANCE.small,
    duration: dur = "fast",
    ease = "in",
    delay = 0,
    onDone,
    remove = false,
  } = opts;
  const dist = typeof distance === "number" ? distance : DISTANCE[distance] ?? DISTANCE.small;
  // mesma regra do animateIn: duração explícita vence; sem duração → proporcional à distância
  const ms = motionReduced()
    ? 0
    : typeof dur === "number"
      ? dur
      : typeof dur === "string"
        ? duration(dur)
        : durationForDistance(dist);
  const to = { opacity: 0 };
  switch (direction) {
    case "up": to.transform = `translate3d(0, ${-dist}px, 0)`; break;
    case "left": to.transform = `translate3d(${-dist}px, 0, 0)`; break;
    case "right": to.transform = `translate3d(${dist}px, 0, 0)`; break;
    case "scale": to.transform = "scale(0.96)"; break;
    case "fade": break;
    default: to.transform = `translate3d(0, ${dist}px, 0)`; break;
  }
  cancelAnim(node);
  const finish = () => {
    if (remove && node.parentNode) node.parentNode.removeChild(node);
    if (typeof onDone === "function") onDone();
    return true;
  };
  if (motionReduced()) {
    try { node.style.opacity = "0"; } catch { /* ignore */ }
    return Promise.resolve(finish());
  }
  return new Promise((resolve) => {
    const anim = runAnimation(node, [{ opacity: 1, transform: "translate3d(0,0,0) scale(1)" }, to], {
      duration: ms,
      easing: easing(ease),
      delay,
      fill: "forwards",
      id: "dm-out",
    });
    if (!anim) return resolve(finish());
    if (anim.finished && typeof anim.finished.then === "function") {
      anim.finished.catch(() => {}).then(() => resolve(finish()));
    } else {
      setTimeout(() => resolve(finish()), ms + delay + 20);
    }
  });
}

/**
 * stagger(alvos, opts) — entrada em sequência (lista). Respeita reduced-motion:
 * vira tudo visível de uma vez. opts: { step: 40 ms, max: 320 ms (atraso máximo),
 *   direction, distance, duration, ease, from: "start"|"end" }
 * Devolve array de Animações (vazio em reduzido/SSR).
 */
export function stagger(targets, opts = {}) {
  const list = els(targets);
  if (!list.length) return [];
  const { step = 40, max = 320, from = "start", ...rest } = opts;
  if (motionReduced()) {
    list.forEach((n) => {
      n.style.opacity = "1";
      n.style.transform = "none";
    });
    return [];
  }
  const n = list.length;
  const anims = [];
  list.forEach((node, i) => {
    const idx = from === "end" ? n - 1 - i : i;
    const delay = Math.min(idx * step, max);
    const a = animateIn(node, { ...rest, delay });
    if (a) anims.push(a);
  });
  return anims;
}

/**
 * countUp(alvo, opts) — número que conta até o valor final (texto, aria-live off).
 * opts: { from: 0, to: 1200, duration: 600, ease: "out", format: (n) => string,
 *         suffix: " XP", prefix: "", preserveWidth: true }
 * Devolve Animation (null em SSR). Ao final grava o valor exato (sem arredondamento).
 */
export function countUp(target, opts = {}) {
  const node = el(target);
  if (!node) return null;
  const {
    from = 0,
    to = 0,
    duration: dur = 600,
    ease = "out",
    format,
    suffix = "",
    prefix = "",
    preserveWidth = true,
  } = opts;
  const fmt = typeof format === "function" ? format : (v) => Math.round(v).toLocaleString("pt-BR");
  const finalText = prefix + fmt(to) + suffix;
  // token ("med"/"slow") vira ms; número é usado direto
  const total = typeof dur === "string" ? (DURATION[dur] ?? 600) : Number(dur);
  if (motionReduced() || !Number.isFinite(total) || total <= 0 || typeof requestAnimationFrame !== "function") {
    node.textContent = finalText;
    return null;
  }
  const ms = total;
  if (preserveWidth && node.style && !node.style.minWidth && node.getBoundingClientRect) {
    // evita "pulo" de largura durante a contagem: fixa a largura do valor final
    try {
      const w = node.getBoundingClientRect().width;
      if (w > 0) node.style.minWidth = `${Math.ceil(w)}px`;
    } catch { /* ignore */ }
  }
  const start = performance.now();
  const easeFn = makeEase(ease);
  let raf = 0;
  let done = false;
  const tick = (now) => {
    if (done) return;
    const t = Math.min(1, (now - start) / ms);
    const v = from + (to - from) * easeFn(t);
    node.textContent = prefix + fmt(t >= 1 ? to : v) + suffix;
    if (t < 1) raf = requestAnimationFrame(tick);
    else {
      node.textContent = finalText;
      done = true;
    }
  };
  raf = requestAnimationFrame(tick);
  // handle compatível com Animation
  return {
    id: "dm-count",
    // cancelar no meio grava o valor final (número nunca fica "pela metade")
    cancel() {
      if (done) return;
      done = true;
      if (typeof cancelAnimationFrame === "function") cancelAnimationFrame(raf);
      node.textContent = finalText;
    },
    finished: Promise.resolve(),
  };
}

/** Curvas de easing como funções JS (para countUp / gráficos). */
function makeEase(name) {
  if (typeof name === "function") return name;
  switch (name) {
    case "in": return (x) => x * x * x;
    case "inOut": return (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
    case "linear": return (x) => x;
    case "pop": return (x) => 1 - Math.pow(1 - x, 3) * (1 + 2.2 * x); // aprov. de cubic-bezier(.34,1.56,.64,1)
    default: return (x) => 1 - Math.pow(1 - x, 3); // out: cubic-bezier(.22,1,.36,1) aproximado
  }
}

/**
 * pulse(alvo, opts) — feedback de acerto: escala 1 → 1+scale → 1 (--ease-pop).
 * opts: { scale: 0.04, duration: "slow" (240–320 ms), glow: boolean, ease: "pop" }
 * Devolve Animation | null. Em reduced-motion: não anima (opcionalmente pisca o brilho se glow).
 */
export function pulse(target, opts = {}) {
  const node = el(target);
  if (!node) return null;
  const { scale = 0.04, duration: dur = 240, glow = false, ease = "pop" } = opts;
  if (motionReduced()) return null;
  const ms = typeof dur === "number" ? dur : duration(dur);
  cancelAnim(node);
  const kf = [
    { transform: "scale(1)" },
    { transform: `scale(${1 + scale})`, offset: 0.45 },
    { transform: "scale(1)" },
  ];
  const anim = runAnimation(node, kf, { duration: ms, easing: easing(ease), fill: "none", id: "dm-pulse" });
  if (glow && anim) {
    try {
      const shadow = getComputedStyle(node).getPropertyValue("--shadow-4").trim();
      if (shadow) {
        node.animate(
          [{ boxShadow: "0 0 0 0 rgba(182,152,255,0)" }, { boxShadow: shadow }, { boxShadow: "0 0 0 0 rgba(182,152,255,0)" }],
          { duration: ms, easing: "ease-out", fill: "none", id: "dm-pulse-glow" },
        );
      }
    } catch { /* ignore */ }
  }
  return anim;
}

/**
 * playWhenVisible(alvo, cb, opts) — dispara `cb(elemento)` quando o elemento
 * entra na viewport (IntersectionObserver), uma única vez por padrão.
 * opts: { threshold: 0.2, rootMargin: "0px 0px -8% 0px", once: true, each: false (cb por item em lista) }
 * Devolve função de cancelamento (() => void). Sem IO: chama cb imediatamente para cada alvo.
 * Em reduced-motion o cb ainda é chamado (para o estado final: ex. countUp vai direto ao valor).
 */
export function playWhenVisible(target, cb, opts = {}) {
  const list = els(target);
  if (!list.length || typeof cb !== "function") return () => {};
  const { threshold = 0.2, rootMargin = "0px 0px -8% 0px", once = true, each = false } = opts;
  if (!isBrowser() || !("IntersectionObserver" in window)) {
    list.forEach((n) => cb(n));
    return () => {};
  }
  if (each) {
    const cleanups = list.map((node) => playWhenVisible(node, cb, { threshold, rootMargin, once }));
    return () => cleanups.forEach((c) => c());
  }
  let io = null;
  const onIntersect = (entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) {
        cb(e.target);
        if (once) io?.unobserve(e.target);
      } else if (!once) {
        // saída: nada por padrão (opção)
      }
    });
  };
  io = new IntersectionObserver(onIntersect, { threshold, rootMargin });
  list.forEach((n) => io.observe(n));
  return () => io?.disconnect();
}

/**
 * prefersReducedMotion — alias curto para checagem direta (SSR-safe → false).
 * Use `motionReduced()` para a checagem completa (SO + data-motion).
 */
export function prefersReducedMotion() {
  return motionReduced();
}

/* --------------------------- utilitários extras --------------------------- */

/**
 * Aplica uma classe utilitária do motion.css (`.m-in`, `.m-out`, `.m-pulse`…)
 * e devolve Promise que resolve quando a animação termina (o motion.css já
 * corta para o estado final em reduced-motion). Não depende de WAAPI.
 */
export function withClass(target, className, opts = {}) {
  const node = el(target);
  if (!node) return Promise.resolve(false);
  node.classList.add(className);
  const ms = motionReduced() ? 0 : duration(opts.duration || "med");
  return new Promise((resolve) => setTimeout(() => resolve(true), ms + 20));
}

/** Prepara um elemento para entrada em JS (estado inicial antes de animar). */
export function prepareEnter(target, opts = {}) {
  const list = els(target);
  if (motionReduced()) {
    list.forEach((n) => {
      n.style.opacity = "1";
      n.style.transform = "none";
    });
    return list;
  }
  const { direction = "up", distance = DISTANCE.small } = opts;
  const dist = typeof distance === "number" ? distance : DISTANCE[distance] ?? DISTANCE.small;
  const map = {
    up: `translate3d(0, ${dist}px, 0)`,
    down: `translate3d(0, ${-dist}px, 0)`,
    left: `translate3d(${dist}px, 0, 0)`,
    right: `translate3d(${-dist}px, 0, 0)`,
    scale: "scale(0.96)",
    fade: "none",
  };
  list.forEach((n) => {
    n.style.opacity = "0";
    n.style.transform = map[direction] ?? map.up;
  });
  return list;
}

/** Executa uma animação de loading (rotação) respeitando reduced-motion. */
export function spinner(target) {
  const node = el(target);
  if (!node) return null;
  if (motionReduced()) {
    node.classList.remove("m-spin");
    return null;
  }
  node.classList.add("m-spin");
  return () => node.classList.remove("m-spin");
}

/** Limpa estilos inline deixados por animações JS (para re-render no React). */
export function clearMotionStyle(target) {
  const list = els(target);
  list.forEach((n) => {
    if (n.style) {
      n.style.opacity = "";
      n.style.transform = "";
      n.style.minWidth = "";
    }
  });
}

/* ------------------------------ React helpers ------------------------------ */
/** Hook/useRef opcional não é exportado aqui para não depender de React no import.
 *  Use diretamente: useEffect(() => { const stop = playWhenVisible(ref.current, (n) => animateIn(n)); return stop; }, []); */

export default {
  DURATION,
  EASE,
  DISTANCE,
  animateIn,
  animateOut,
  stagger,
  countUp,
  pulse,
  playWhenVisible,
  motionReduced,
  prefersReducedMotion,
  onMotionPreferenceChange,
  duration,
  durationForDistance,
  easing,
  prepareEnter,
  clearMotionStyle,
  withClass,
  spinner,
};
