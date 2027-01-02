import React, { useState as state, useEffect, useRef, useMemo, useLayoutEffect } from "react";
import { createRoot } from "react-dom/client";
import {
  House,
  Layers,
  FlaskConical,
  FolderCode,
  History,
  Flame,
  ChevronDown,
  CalendarDays,
  Target,
  ChartNoAxesColumn,
  Zap,
  ArrowRight,
  ChevronRight,
  ArrowLeft,
  Check,
  Lightbulb,
  Play,
  RotateCcw,
  SquareTerminal,
  BrainCircuit,
  User as SettingsIcon,
  Pencil,
  Menu,
  X,
  BookOpen,
  CodeXml,
  PanelLeft,
  PanelLeftClose,
  Search,
  Command,
  CornerDownLeft,
  ArrowUp,
  ArrowDown,
  SunMoon,
  Sun,
  Sunrise,
  Sunset,
  Moon,
  Trophy,
  Timer,
  ArrowUpRight,
  Rocket,
  Footprints,
  ListChecks,
  TrendingUp,
} from "lucide-react";
import { flushSync, createPortal } from "react-dom";
import {
  animateIn,
  motionReduced,
  pulse,
  stagger,
  countUp,
  playWhenVisible,
  prepareEnter,
} from "./motion.js";
import {
  SECTIONS,
  DOCK,
  sectionOf,
  directionFor,
  createHistory,
  effectiveTheme,
  toggleTheme,
  restoreTheme,
  viewTransitionAvailable,
  paletteItems,
  searchPalette,
} from "./navigation.js";
import "@fontsource-variable/inter";
import "@fontsource-variable/space-grotesk";
import "./style.css";
import { Session, Root, Account, Personal } from "./Account";
import { Catalog, Challenge, Example, Cases, Pages, language } from "./Catalog";
import { tracks, lessons, projects, lessonFor, groups, modules } from "./data";
import { Coach, Plan, HistoryImport, Editor } from "./Coach";
import { priorities } from "./services";
import { announce } from "./micro";
import Pixel from "./Pixel";
import Training from "./Training";
import {exercises,practiceFile} from "./training";
import {version} from "./package.json";
const nav = [
  ["Início", House],
  ["Trilhas", Layers],
  ["Laboratório", FlaskConical],
  ["Projetos", FolderCode],
  ["Revisões", History],
  ["Orientador", BrainCircuit],
];
/* AGENTE 08 — ícones das seções (sidebar) e do dock, indexados pelo slug que
 * vem de navigation.js (SECTIONS/DOCK). Mantém uma única fonte de navegação. */
const sectionIcons = {
  House,
  Layers,
  FlaskConical,
  FolderCode,
  History,
  BrainCircuit,
  CodeXml,
  User: SettingsIcon,
};
const paletteIcons = { BookOpen, Play, FlaskConical, SunMoon, House, CodeXml };
/* Atalho exibido no botão/paleta: ⌘K no Mac, Ctrl+K nos demais. */
const isMac =
  typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.platform || "");
const shortcutLabel = isMac ? "⌘K" : "Ctrl K";
/* Preferência da sidebar (recolhida ou não) e aba ativa do dock persistidas. */
const SIDE_KEY = "devmind-side";
const readSaved = (k, fallback) => {
  try {
    const v = localStorage.getItem(k);
    return v == null ? fallback : JSON.parse(v);
  } catch {
    return fallback;
  }
};
const savePref = (k, v) => {
  try {
    localStorage.setItem(k, JSON.stringify(v));
  } catch {}
};
/* Direção da troca de rota para a transição (navigation.js decide por profundidade
 * e histórico; aqui só completamos o caso "avanço de lição": mesma seção com índice
 * numérico maior entra da direita, menor volta da esquerda). */
function routeDir(from, to, history) {
  const [fa, fi] = String(from).split("/");
  const [ta, ti] = String(to).split("/");
  if (fa === ta && fa && fi !== ti && fi !== undefined && ti !== undefined) {
    const a = Number(fi),
      b = Number(ti);
    if (!Number.isNaN(a) && !Number.isNaN(b)) return b > a ? "forward" : "back";
  }
  return directionFor(from, to, history);
}
const key = "devmind-v1";
const day = (delta = 0, now = new Date()) => {
  const d = new Date(now);
  d.setDate(d.getDate() + delta);
  return [d.getFullYear(), d.getMonth() + 1, d.getDate()].join("-");
};
const today = () => day();
const dateStr = () =>
  new Date()
    .toLocaleDateString("pt-BR", {
      weekday: "long",
      day: "numeric",
      month: "long",
    })
    .replace(/^./, (s) => s.toUpperCase());
const week = () =>
  Array.from({ length: 7 }, (_, i) => day(i - ((new Date().getDay() + 6) % 7)));

/* ===== AGENTE 07 — Dashboard em Bento Grid =====
 * Helpers de apresentação da tela Início. Tudo é derivado dos dados reais do
 * estudo (`s`), sem estado paralelo. */

// Agrega lições e projetos: [acertos, total] para os últimos `days` dias (ou tudo se 0).
function winStats(s, days = 0) {
  const cut = days ? day(-(days - 1)) : "";
  const all = [
    ...s.attempts.map((a) => ({ ...a, project: !!a.project, attempt: true })),
    ...(s.practice || []).map((p) => ({ ...p, project: false, attempt: false })),
  ].filter((a) => !cut || a.date >= cut);
  const ok = all.filter((a) => a.ok).length;
  return { ok, total: all.length, rate: all.length ? Math.round((ok * 100) / all.length) : null };
}

// Momento do dia → saudação + ícone + dica do mascote (estado do Pixel válido).
function greetFor(hour) {
  if (hour >= 5 && hour < 12)
    return { text: "Bom dia", Icon: Sunrise, estado: "cumprimentar", tom: "manhã" };
  if (hour >= 12 && hour < 18)
    return { text: "Boa tarde", Icon: Sun, estado: "observar", tom: "tarde" };
  if (hour >= 18 && hour < 24)
    return { text: "Boa noite", Icon: Sunset, estado: "pensar", tom: "noite" };
  return { text: "Boa madrugada", Icon: Moon, estado: "flutuar", tom: "madrugada" };
}

// Relógio com atualização a cada minuto (a saudação muda sozinha se o dia virar com a aba aberta).
function useNow() {
  const [now, save] = state(() => new Date());
  useEffect(() => {
    const id = setInterval(() => save(new Date()), 60000);
    return () => clearInterval(id);
  }, []);
  return now;
}

// Desafio do dia: módulo de desafio estável para o dia atual (roda entre os 40 módulos).
function dailyModule() {
  const idxs = Object.keys(modules).map(Number);
  if (!idxs.length) return null;
  const d = new Date();
  const doy = Math.floor(
    (Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - Date.UTC(d.getFullYear(), 0, 0)) / 86400000,
  );
  return modules[idxs[doy % idxs.length]];
}

// Barra de progresso animada de verdade: a largura é um transform (scaleX) que cresce uma
// vez ao entrar na viewport, e o número ao lado usa countUp. Em movimento reduzido tudo
// já nasce no valor final (sem transição).
function ProgressBar({ value, max, label }) {
  const pct = max ? Math.min(100, Math.max(0, Math.round((value * 100) / max))) : 0;
  const fill = React.useRef(null);
  const num = React.useRef(null);
  useEffect(() => {
    const el = fill.current;
    const nEl = num.current;
    if (!el || !nEl) return;
    const to = `${pct / 100}`;
    const txt = `${pct}%`;
    if (motionReduced()) {
      el.style.transform = `scaleX(${to})`;
      nEl.textContent = txt;
      return;
    }
    let stop = () => {};
    stop = playWhenVisible(
      el,
      () => {
        el.style.transform = `scaleX(${to})`;
        if (typeof countUp === "function") {
          countUp(nEl, { from: 0, to: pct, duration: 600, suffix: "%", format: (v) => Math.round(v) });
        } else {
          nEl.textContent = txt;
        }
      },
      { threshold: 0.4 },
    );
    return () => stop();
  }, [pct]);
  return (
    <div className="b-bar-wrap">
      <div className="b-bar" role="progressbar" aria-valuemin={0} aria-valuemax={max} aria-valuenow={value} aria-label={label}>
        <i ref={fill} style={{ transform: "scaleX(0)" }} />
      </div>
      <b className="b-bar-pct" ref={num}>
        {motionReduced() ? pct + "%" : "0%"}
      </b>
    </div>
  );
}

// Número animado com countUp quando entra na viewport (reduzido: valor final direto).
// O primeiro render mostra `from` (0) para o valor não "piscar" antes da contagem; em
// movimento reduzido já nasce com o valor final.
function Num({ value, suffix = "", from = 0, dur = 600 }) {
  const ref = React.useRef(null);
  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    let stop = () => {};
    const run = () => countUp(node, { from, to: value, duration: dur, suffix });
    if (motionReduced()) {
      node.textContent = value.toLocaleString("pt-BR") + suffix;
      return;
    }
    stop = playWhenVisible(node, run, { threshold: 0.4 });
    return () => stop();
  }, [value, suffix, from, dur]);
  const shown = motionReduced() ? value : from;
  return <span ref={ref}>{shown.toLocaleString("pt-BR") + suffix}</span>;
}
function streak(days) {
  let n = 0,
    i = days.includes(today()) ? 0 : 1;
  while (days.includes(day(-i++))) n++;
  return n;
}
function stored(key, initial) {
  const { store } = React.useContext(Session);
  key = store.id === "guest" ? key : store.id + ":" + key;
  const [v, save] = state(() => {
    try {
      const saved = localStorage.getItem(key);
      if (saved != null) return JSON.parse(saved);
    } catch {}
    return typeof initial === "function" ? initial() : initial;
  });
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(v));
    } catch {
      store.failed = true;
      store.notify();
    }
  }, [key, v]);
  return [v, save];
}
try {
  if (!location.hash && localStorage.getItem("page"))
    history.replaceState(null, "", "#" + localStorage.getItem("page"));
} catch {}
function App() {
  const { store, view } = React.useContext(Session);
  const s = view.study,
    blocked = store.failed,
    status = view.status;
  const [page, route] = state(location.hash.slice(1) || "inicio"),
    [menu, toggle] = state(false);
  const [plan, rank] = state([]);
  /* AGENTE 08 — navegação e transições ------------------------------------
   * - side: sidebar recolhida (≥961px), persistida em localStorage;
   * - cmd: Command Palette aberta (Ctrl/Cmd+K);
   * - dirRef: direção da última troca de rota ("forward" | "back" | "none"), em ref para
   *   não re-renderizar; vai também para <html data-route-dir> (CSS das View Transitions);
   * - histRef: pilha curta de rotas para decidir a direção;
   * - vtRef: true quando a última troca já foi feita via View Transitions. */
  const [side, setSide] = state(() => readSaved(SIDE_KEY, false));
  const [cmd, setCmd] = state(false);
  const histRef = useRef(null);
  if (!histRef.current) histRef.current = createHistory();
  const pageNow = useRef(page);
  pageNow.current = page;
  const dirRef = useRef("none");
  const vtRef = useRef(false);
  const firstRoute = useRef(true);
  const pageBox = useRef(null);
  function toggleSide() {
    setSide((v) => {
      const next = !v;
      savePref(SIDE_KEY, next);
      return next;
    });
  }
  // Tema salvo (agente 08/navigation.js) + data-motion observado pelo motion.js
  useEffect(() => {
    restoreTheme();
  }, []);
  // Botão voltar do Android: fecha a Command Palette se estiver aberta (index.html cuida do resto).
  useEffect(() => {
    function onBack(ev) {
      if (cmd) {
        ev.preventDefault();
        setCmd(false);
      }
    }
    window.addEventListener("devmind-back", onBack);
    return () => window.removeEventListener("devmind-back", onBack);
  }, [cmd]);
  // Atalho global Ctrl/Cmd+K (abre/fecha a paleta)
  useEffect(() => {
    function onKey(e) {
      if ((e.metaKey || e.ctrlKey) && !e.altKey && (e.key === "k" || e.key === "K")) {
        e.preventDefault();
        setCmd((v) => !v);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  // Fecha a paleta ao trocar de rota (navegação pelo próprio resultado da busca)
  useEffect(() => {
    setCmd(false);
  }, [page]);
  useEffect(() => {
    let active = true;
    if (!s.profile && !s.attempts.length && !s.practice?.length) {
      rank([]);
      return;
    }
    priorities(s)
      .then((v) => {
        if (active) rank(v);
      })
      .catch(() => {
        if (active) rank([]);
      });
    return () => {
      active = false;
    };
  }, [s.profile, s.attempts, s.practice]);
  useEffect(() => {
    if (store.id === "guest")
      try {
        localStorage.setItem("page", page);
      } catch {
        store.failed = true;
        store.notify();
      }
    if (
      /^(editor|(?:missao|projeto|pratica|desafio|arquivo)\/[a-zA-Z0-9-]+)$/.test(
        page,
      ) &&
      page !== s.last
    )
      update({ last: page });
  }, [page]);
  useEffect(() => {
    function change() {
      const next = location.hash.slice(1) || "inicio";
      const from = pageNow.current;
      // Direção da transição: avanço entra da direita, voltar da esquerda.
      const d = routeDir(from, next, histRef.current.get());
      dirRef.current = d;
      histRef.current.push(from); // histórico = rotas deixadas para trás (para directionFor detectar "voltar")
      // Troca de rota com View Transitions (fallback .m-page/animateIn abaixo).
      const apply = () => {
        route(next);
        toggle(false);
        scrollTo(0, 0);
      };
      if (viewTransitionAvailable()) {
        vtRef.current = true;
        // data-dir no main ANTIGO (capturado como "old") e no NOVO (via data-dir={dirRef.current}):
        // o CSS escolhe o keyframe (entra da direita no avanço, da esquerda ao voltar).
        if (pageBox.current) pageBox.current.dataset.dir = d;
        document.startViewTransition(() => flushSync(apply));
      } else {
        vtRef.current = false;
        apply();
      }
    }
    window.addEventListener("hashchange", change);
    return () => window.removeEventListener("hashchange", change);
  }, []);
  function update(obj) {
    store.change(obj);
  }
  function go(to) {
    toggle(false);
    location.hash = to;
  }
  // Anima a entrada do conteúdo quando a troca NÃO usou View Transitions
  // (navegadores sem suporte ou reduced-motion → só fade .m-page, sem translação).
  useEffect(() => {
    if (firstRoute.current) {
      firstRoute.current = false;
      return;
    }
    const box = pageBox.current;
    if (!box) return;
    if (vtRef.current) {
      vtRef.current = false;
      return;
    }
    if (motionReduced()) {
      box.classList.add("m-page");
      return;
    }
    const d = dirRef.current;
    const direction = d === "back" ? "right" : d === "forward" ? "left" : "up";
    animateIn(box, {
      direction,
      distance: "large",
      duration: "slow",
      ease: "out",
    });
  }, [page]);
  const [path, arg] = page.split("/"),
    idx = Number(arg);
  const days = [...new Set(s.attempts.filter((a) => a.ok).map((a) => a.date))];
  const xp = s.done.length * 100 + s.solved.length * 200;
  const due = lessons
    .filter((l) => s.reviews[l.id]?.next <= Date.now())
    .sort((a, b) => s.reviews[a.id].next - s.reviews[b.id].next);
  const order = tracks
    .map((_, i) => i)
    .sort((a, b) => (s.scores[b] || 0) - (s.scores[a] || 0));
  const pending = order
    .flatMap((i) => groups[i])
    .filter((l) => !s.done.includes(l.id));
  const mission =
    lessons[s.current] ||
    due[0] ||
    lessons[plan[0]?.topic] ||
    pending[0] ||
    lessons[0];
  function start(id) {
    update({ current: id });
    go("missao/" + id);
  }
  function result(id, ok, project = false, lang = null) {
    const log = {
      event: crypto.randomUUID(),
      date: today(),
      at: Date.now() / 1000,
      id,
      project,
      ok,
      lang,
    };
    update((current) => {
      const s = current;
      const data = { attempts: [...s.attempts, log] };
      if (project) {
        if (ok) data.solved = [...new Set([...s.solved, id])];
      } else {
        const times = ok ? (s.reviews[id]?.times || 0) + 1 : 0;
        const next = new Date();
        next.setDate(next.getDate() + [0, 1, 3, 7, 14, 30][Math.min(times, 5)]);
        next.setHours(0, 0, 0, 0);
        data.reviews = {
          ...s.reviews,
          [id]: {
            times,
            next: +next,
            variant: (s.reviews[id]?.variant || 0) + Number(ok),
          },
        };
        if (ok) {
          data.done = [...new Set([...s.done, id])];
          data.current = null;
        }
      }
      return data;
    });
  }
  function back(to = "inicio", text = "Voltar ao início") {
    return (
      <button className="link back" onClick={() => go(to)}>
        <ArrowLeft />
        {text}
      </button>
    );
  }
  function trackRow(i) {
    const [title, color] = tracks[i],
      n = groups[i].filter((l) => s.done.includes(l.id)).length,
      total = groups[i].length;
    return (
      <button
        key={i}
        className="row"
        style={{ "--accent": color }}
        onClick={() => go("trilha/" + i)}
      >
        <span className="tile">
          {modules[i] ? <CodeXml /> : <Pixel id={i} color={color} size={29} />}
        </span>
        <div className="grow">
          <div className="between">
            <strong>{title}</strong>
            <small>
              {n}/{total} lições · {Math.round((n * 100) / total)}%
            </small>
          </div>
          {modules[i] && (
            <small>
              {language(modules[i].lang)} · {modules[i].level}
            </small>
          )}
          <meter max={total} value={n} />
        </div>
        <ChevronRight />
      </button>
    );
  }
  function lessonRow(l) {
    const rev = s.reviews[l.id],
      wait = rev?.next > Date.now();
    return (
      <button
        key={l.id}
        className="row"
        style={{ "--accent": l.color }}
        onClick={() => start(l.id)}
      >
        <span className="tile">
          {s.done.includes(l.id) ? <Check /> : <BookOpen />}
        </span>
        <div className="grow">
          <strong>
            {l.example ? l.uid + " · " : ""}
            {l.title}
          </strong>
          <small>
            {path === "revisoes"
              ? wait
                ? "Revisar em " + new Date(rev.next).toLocaleDateString("pt-BR")
                : "Revisar hoje"
              : s.done.includes(l.id)
                ? "Concluída"
                : rev
                  ? "Tentar novamente"
                  : "15 min • 100 XP"}
          </small>
        </div>
        <ChevronRight />
      </button>
    );
  }
  const weekly = week().filter((d) => days.includes(d)).length;
  const level = Math.floor(xp / 300) + 1;
  function progress() {
    return (
      <section>
        <div className="between sectionhead">
          <h2>Meu progresso</h2>
          {path !== "estatisticas" && (
            <button className="link" onClick={() => go("estatisticas")}>
              Detalhes <ArrowRight />
            </button>
          )}
        </div>
        <div className="panel progress">
          <div className="flex">
            <div className="gem">
              <Pixel id={6} color="#b096ff" size={39} />
            </div>
            <div className="grow">
              <div className="between">
                <strong>Nível {level}</strong>
                <small>
                  <b>{xp % 300}</b> / 300 XP
                </small>
              </div>
              <meter max={300} value={xp % 300} />
            </div>
          </div>
          <hr />
          <div className="between">
            <strong>Meta semanal</strong>
            <button
              className="link"
              onClick={() => go("perfil")}
              aria-label="Editar meta"
            >
              {weekly}/{s.goal} dias <Pencil size={14} />
            </button>
          </div>
          <div className="days">
            {week().map((d, i) => (
              <div key={i} className={d === today() ? "today" : ""}>
                <span>{"DSTQQSS".charAt((i + 1) % 7)}</span>
                <div className={days.includes(d) ? "ok" : ""}>
                  {days.includes(d) ? (
                    <Check size={15} />
                  ) : d === today() ? (
                    <div className="dot" />
                  ) : null}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }
  function home() {
    return <BentoHome {...{ s, days, xp, due, mission, plan, pending, start, go, trackRow, order }} />;
  }
// ===== AGENTE 07 — Início em Bento Grid =====
// Componente da tela Início: grade 1 coluna no celular; 2 a partir de 720px; 3 a partir de
// 1080px (cartões .span2/.span3 ocupam faixas). Todos os dados vêm de `s` (estudo real):
// missão do dia, sequência, meta semanal, revisar hoje, próximas lições, desafio do dia,
// atalhos (laboratório/trilhas), estatísticas, projetos, recomendações e heatmap.
function BentoHome({ s, days, xp, due, mission, plan, pending, start, go, trackRow, order }) {
  const now = useNow();
  const g = greetFor(now.getHours());
  const grid = React.useRef(null);
  // Desafio do dia: um módulo de desafio escolhido de forma estável pelo dia do ano.
  const daily = dailyModule();
  const n = streak(days);
  // Mascote: cumprimenta ao abrir e depois assume o estado calmo do momento do dia.
  const [mascot, setMascot] = state("cumprimentar");
  useEffect(() => {
    if (motionReduced()) {
      setMascot(g.estado);
      return;
    }
    const id = setTimeout(() => setMascot(g.estado), 1600);
    return () => clearTimeout(id);
  }, [g.estado]);
  // Entrada em sequência dos cartões (uma única vez, ao montar a tela).
  // prepareEnter esconde antes da pintura (sem "flash") e stagger solta cada cartão em sequência.
  useLayoutEffect(() => {
    const cards = Array.from(grid.current?.querySelectorAll(".bento-card") || []);
    prepareEnter(cards, { distance: 12 });
  }, []);
  useEffect(() => {
    const cards = Array.from(grid.current?.querySelectorAll(".bento-card") || []);
    stagger(cards, { step: 40, max: 320, distance: 12 });
  }, []);
  const doneToday = days.includes(today());
  const sub = s.current != null
    ? "Você parou no meio de uma missão. Ela está logo abaixo."
    : due.length
      ? `Você tem ${due.length} ${due.length === 1 ? "revisão" : "revisões"} esperando por hoje.`
      : doneToday
        ? "Missão de hoje cumprida. Quer ir um pouco além?"
        : s.done.length
          ? "Que tal manter o ritmo com a missão de hoje?"
          : "Tudo pronto para aprender algo novo? Vamos começar.";
  const mood = n >= 3 ? "feliz" : n === 0 ? "confuso" : "normal";
  const mist = g.tom === "noite" || g.tom === "madrugada" ? "🌙" : "👋";

  return (
    <div className="bento-home">
      <div className="between greeting bento-greet">
        <div>
          <p className="b-when">
            <g.Icon aria-hidden="true" /> DevMind {version} · {lessons.length} lições
          </p>
          <h1 className="b-hi">
            {g.text}, {s.name}! <span className="hand" aria-hidden="true">{mist}</span>
          </h1>
          {s.done.length>0 && <p className="b-sub-greet">{sub}</p>}
        </div>
        <span className="date">
          <CalendarDays aria-hidden="true" />
          {dateStr()}
        </span>
      </div>

      <Training {...{s,plan,go}}/>
      <div className="courses">
        {["py","js"].map(lang=>{
          const list=lessons.filter(l=>l.lang===lang && l.example)
          const done=list.filter(l=>s.done.includes(l.id)).length
          return <button key={lang} className={"course-"+lang} onClick={()=>go("trilhas/"+lang)}>
            <span className="between"><strong>{language(lang)}</strong><ArrowUpRight/></span>
            <small>{done} de {list.length} lições</small>
            <meter aria-label={language(lang)} max={list.length} value={done}/>
          </button>
        })}
      </div>
      <div className="home-links between">
        <button className="link" onClick={()=>go("projetos")}><FolderCode/> Meus projetos</button>
        <button className="link" onClick={()=>go("trilhas")}><Layers/> Todas as trilhas</button>
      </div>
      <div className="bento-grid" ref={grid}>
        {/* Missão do dia / continuar estudando */}
        <section className="hero bento-card b-mission span2" aria-labelledby="bemo-missao">
          <div className="bento-head">
            <span className="label">
              <Target /> {s.current != null ? "CONTINUE ESTUDANDO" : "MISSÃO DO DIA"}
            </span>
          </div>
          <h2 id="bemo-missao">{mission.title}</h2>
          <p>{mission.desc}</p>
          <div className="meta">
            <span>
              <Timer />
              15 min
            </span>
            <span>
              <ChartNoAxesColumn />
              {mission.level || ([0, 3, 6, 9, 12, 15].includes(mission.id) ? "Fácil" : "Intermediário")}
            </span>
            <span>
              <Zap />
              {s.done.includes(mission.id) ? "Revisão" : "+100 XP"}
            </span>
          </div>
          <button className="primary" onClick={() => start(mission.id)}>
            {s.current != null
              ? "Continuar missão"
              : s.done.includes(mission.id)
                ? "Revisar missão"
                : "Iniciar missão"}{" "}
            <ArrowRight />
          </button>
        </section>

        {/* Sequência (streak) */}
        <section className="bento-card b-streak" aria-labelledby="bemo-streak">
          <div className="between b-head">
            <h3 id="bemo-streak" className="b-title">
              <Flame aria-hidden="true" /> Sequência
            </h3>
            <span className={"chip" + (n ? " chip-flame" : "")}>
              {n ? "em chamas" : "a chama hoje"}
            </span>
          </div>
          <div className="b-streak-num">
            <b>{n}</b>
            <span>{n === 1 ? "dia seguido de estudo" : "dias seguidos de estudo"}</span>
          </div>
          <small className="b-muted">
            {n
              ? "Um acerto por dia mantém a chama acesa."
              : "Faça um acerto hoje para acender a chama."}
          </small>
        </section>

        {/* Meta semanal — anel */}
        <section className="bento-card b-goal" aria-labelledby="bemo-goal">
          <div className="between b-head">
            <h3 id="bemo-goal" className="b-title">
              <Footprints aria-hidden="true" /> Meta semanal
            </h3>
            <button className="link" onClick={() => go("perfil")} aria-label="Editar meta semanal">
              <Pencil size={14} />
            </button>
          </div>
          <GoalRing days={days} goal={s.goal} />
        </section>

        {/* Revisar hoje — revisões vencidas (due) */}
        <section className="bento-card b-review" aria-labelledby="bemo-review">
          <div className="between b-head">
            <h3 id="bemo-review" className="b-title">
              <History aria-hidden="true" /> Revisar hoje
            </h3>
            {due.length > 0 && (
              <span className="chip chip-flame" aria-label={`${due.length} ${due.length === 1 ? "revisão vencida" : "revisões vencidas"}`}>
                {due.length}
              </span>
            )}
          </div>
          <ReviewToday due={due} start={start} go={go} />
        </section>

        {/* Próximas lições */}
        <section className="bento-card b-next" aria-labelledby="bemo-next">
          <div className="between b-head">
            <h3 id="bemo-next" className="b-title">
              <BookOpen aria-hidden="true" /> Próximas lições
            </h3>
            <button className="link" onClick={() => go("trilhas")}>
              Ver trilhas <ArrowRight />
            </button>
          </div>
          <NextLessons pending={pending} start={start} go={go} />
        </section>

        {/* Desafio do dia — módulo de desafio estável pelo dia */}
        <section className="bento-card b-daily" aria-labelledby="bemo-daily">
          <div className="between b-head">
            <h3 id="bemo-daily" className="b-title">
              <CodeXml aria-hidden="true" /> Desafio do dia
            </h3>
          </div>
          <DailyChallenge m={daily} go={go} />
        </section>

        {/* Atalhos — laboratório e trilhas */}
        <section className="bento-card b-shortcuts" aria-label="Atalhos">
          <h3 className="b-title">
            <Zap aria-hidden="true" /> Atalhos
          </h3>
          <div className="b-shortcut-grid">
            <button className="b-shortcut" onClick={() => go("laboratorio")} aria-label="Abrir o laboratório">
              <span className="tile" style={{ "--accent": "var(--teal)" }}>
                <FlaskConical />
              </span>
              <span>
                <strong>Laboratório</strong>
                <small>Veja algoritmos em ação</small>
              </span>
            </button>
            <button className="b-shortcut" onClick={() => go("trilhas")} aria-label="Abrir as trilhas de estudo">
              <span className="tile" style={{ "--accent": "var(--brand)" }}>
                <Layers />
              </span>
              <span>
                <strong>Trilhas</strong>
                <small>Todas as lições</small>
              </span>
            </button>
          </div>
        </section>

        {/* Estatísticas com countUp */}
        <section className="bento-card b-stats span2" aria-labelledby="bemo-stats">
          <div className="between b-head">
            <h3 id="bemo-stats" className="b-title">
              <ChartNoAxesColumn aria-hidden="true" /> Estatísticas
            </h3>
            <button className="link" onClick={() => go("estatisticas")}>
              Detalhes <ArrowRight />
            </button>
          </div>
          <StatNumbers s={s} days={days} xp={xp} />
        </section>

        {/* Últimos projetos */}
        <section className="bento-card b-projects" aria-labelledby="bemo-proj">
          <div className="between b-head">
            <h3 id="bemo-proj" className="b-title">
              <Rocket aria-hidden="true" /> Últimos projetos
            </h3>
            <button className="link" onClick={() => go("projetos")}>
              Todos <ArrowRight />
            </button>
          </div>
          <RecentProjects s={s} go={go} />
        </section>

        {/* Recomendações do Orientador (services.js → priorities) */}
        <section className="bento-card b-plan" aria-labelledby="bemo-plan">
          <div className="between b-head">
            <h3 id="bemo-plan" className="b-title">
              <ListChecks aria-hidden="true" /> Para reforçar
            </h3>
            <button className="link" onClick={() => go("orientador")}>
              Orientador <ArrowRight />
            </button>
          </div>
          <PlanList plan={plan} start={start} />
        </section>

        {/* Nível */}
        <section className="bento-card b-level" aria-labelledby="bemo-level">
          <div className="between b-head">
            <h3 id="bemo-level" className="b-title">
              <Trophy aria-hidden="true" /> Seu nível
            </h3>
          </div>
          <div className="level-row">
            <div className="gem" aria-hidden="true">
              <Pixel id={7} color="var(--brand)" size={34} />
            </div>
            <div className="grow">
              <div className="between">
                <strong>Nível {Math.floor(xp / 300) + 1}</strong>
                <small>
                  <b>{xp % 300}</b> / 300 XP
                </small>
              </div>
              <ProgressBar value={xp % 300} max={300} label={`Progresso do nível: ${xp % 300} de 300 XP`} />
            </div>
          </div>
        </section>

        {/* Heatmap das últimas 5 semanas */}
        <section className="bento-card b-heat span3" aria-labelledby="bemo-heat">
          <div className="between b-head">
            <h3 id="bemo-heat" className="b-title">
              <TrendingUp aria-hidden="true" /> Últimas 5 semanas
            </h3>
            <small className="b-muted">Acertos por dia</small>
          </div>
          <Heatmap s={s} />
        </section>

        {/* Trilhas de estudo */}
        <section className="bento-card b-tracks span2" aria-labelledby="bemo-tracks">
          <div className="between b-head">
            <h3 id="bemo-tracks" className="b-title">
              <Layers aria-hidden="true" /> Trilhas de estudo
            </h3>
            <button className="link" onClick={() => go("trilhas")}>
              Ver todas <ArrowRight />
            </button>
          </div>
          <div className="list">{order.slice(0, 3).map(trackRow)}</div>
        </section>

        {/* Mascote contextual */}
        <section className="bento-card b-mascot" aria-label="Mascote DevMind">
          <div className="mascot-wrap">
            <Pixel id={6} color="var(--brand)" size={64} estado={mascot} humor={mood} />
          </div>
          <p className="mascot-line">
            {n >= 3
              ? `Sequência de ${n} dias. O mascote está orgulhoso.`
              : due.length
                ? "Que tal revisar o que ficou para trás?"
                : s.current != null
                  ? "Sua missão continua te esperando."
                  : "Um passo de cada vez. Qual é a missão de hoje?"}
          </p>
        </section>
      </div>
    </div>
  );
}

// Anel da meta semanal: dias com acerto / meta. O traço é animado só por stroke-dashoffset
// (keyframes `.m-draw` do AGENTE 04 adaptados em `b-ring-draw` para parar no valor real,
// não em 100%); em movimento reduzido o anel já nasce preenchido no valor certo.
function GoalRing({ days, goal }) {
  const weekHits = week().filter((d) => days.includes(d)).length;
  const pct = goal ? Math.round((weekHits * 100) / goal) : 0;
  const size = 92, stroke = 9, r = (size - stroke) / 2, c = 2 * Math.PI * r, len = c.toFixed(1);
  const fill = Math.min(1, goal ? weekHits / goal : 0);
  const off = c * (1 - fill);
  return (
    <div className="goal-ring">
      <div
        className="ring"
        style={{ width: size, height: size }}
        role="img"
        aria-label={`Meta semanal: ${weekHits} de ${goal} dias, ${pct}%`}
      >
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
          <circle className="ring-track" cx={size / 2} cy={size / 2} r={r} strokeWidth={stroke} fill="none" />
          <circle
            className={"ring-fill" + (motionReduced() ? "" : " m-draw")}
            cx={size / 2}
            cy={size / 2}
            r={r}
            strokeWidth={stroke}
            fill="none"
            stroke="var(--amber)"
            strokeLinecap="round"
            strokeDasharray={len}
            style={{ "--m-len": len, "--b-off": off, strokeDashoffset: off }}
            transform={`rotate(-90 ${size / 2} ${size / 2})`}
          />
        </svg>
        <div className="ring-center">
          <b>{pct}%</b>
        </div>
      </div>
      <div className="grow">
        <div className="between b-goal-top">
          <span>
            <b>{weekHits}</b> <small>de {goal} {goal === 1 ? "dia" : "dias"}</small>
          </span>
        </div>
        <div className="week-dots" aria-hidden="true">
          {week().map((d, i) => (
            <span key={d} className={days.includes(d) ? "on" : d === today() ? "today" : ""}>
              {"DSTQQSS".charAt((i + 1) % 7)}
            </span>
          ))}
        </div>
        <small className="b-muted">
          {weekHits >= goal
            ? "Meta da semana batida. Quer ir além?"
            : `${goal - weekHits} ${goal - weekHits === 1 ? "dia" : "dias"} para bater a meta.`}
        </small>
      </div>
    </div>
  );
}

// Números com countUp (dispara ao entrar na viewport; em movimento reduzido, valor final).
function StatNumbers({ s, days, xp }) {
  const done = s.done.length, total = lessons.length;
  const w = winStats(s, 7);
  const weekHits = week().filter((d) => days.includes(d)).length;
  const cards = [
    { k: "XP total", v: xp, sub: `Nível ${Math.floor(xp / 300) + 1}` },
    { k: "Lições", v: done, suffix: ` / ${total}`, sub: `${Math.round((done * 100) / total)}% do catálogo` },
    { k: "Acertos na semana", v: w.ok, sub: w.rate == null ? "sem tentativas" : `${w.rate}% de acerto` },
    { k: "Projetos", v: s.solved.length, suffix: ` / ${projects.length}`, sub: s.solved.length ? "Quer mais um?" : "Comece pelo primeiro" },
    { k: "Dias ativos", v: weekHits, suffix: ` / ${s.goal}`, sub: "nesta semana" },
  ];
  return (
    <div className="stat-grid">
      {cards.map((c, i) => (
        <div className="stat" key={c.k} style={{ "--accent": i === 0 ? "var(--amber)" : "var(--brand)" }}>
          <small>{c.k}</small>
          <b>
            <Num value={c.v} suffix={c.suffix || ""} />
          </b>
          <small className="b-muted">{c.sub}</small>
        </div>
      ))}
    </div>
  );
}

// Últimos projetos: pessoais (com arquivos) e do catálogo com código salvo/resolvido.
function RecentProjects({ s, go }) {
  const catalog = projects
    .map(([title, , , , , t], i) => ({ i, title, t }))
    .filter((p) => s.solved.includes(p.i) || s.code[p.i] || s.code[p.i + "-py"] || s.code[p.i + "-js"])
    .reverse();
  const mine = Object.entries(s.projects).map(([id, p]) => ({ id, p })).reverse();
  if (!catalog.length && !mine.length)
    return (
      <div className="empty">
        <Pixel id={5} color="var(--brand)" size={28} />
        <p>
          Nenhum projeto ainda.{" "}
          <button className="link" onClick={() => go("projetos")}>
            Abrir projetos <ArrowRight />
          </button>
        </p>
      </div>
    );
  return (
    <ul className="plist">
      {mine.slice(0, 3).map(({ id, p }) => {
        const files = Object.entries(s.files).filter(([, f]) => f.project === id);
        const last = files[files.length - 1];
        return (
          <li key={id}>
            <button className="p-row" onClick={() => go(last ? "arquivo/" + last[0] : "projetos")}>
              <span className="tile" style={{ "--accent": "var(--brand)" }}>
                <FolderCode />
              </span>
              <span className="grow">
                <strong>{p.name}</strong>
                <small>{files.length} {files.length === 1 ? "arquivo" : "arquivos"} · seu projeto</small>
              </span>
              <ChevronRight />
            </button>
          </li>
        );
      })}
      {catalog.slice(0, Math.max(0, 3 - Math.min(3, mine.length))).map(({ i, title, t }) => (
        <li key={"c" + i}>
          <button className="p-row" onClick={() => go("projeto/" + i)} style={{ "--accent": tracks[t][1] }}>
            <span className="tile">
              <SquareTerminal />
            </span>
            <span className="grow">
              <strong>{title}</strong>
              <small>
                {tracks[t][0]} •{" "}
                {s.solved.includes(i)
                  ? "Concluído"
                  : s.code[i] || s.code[i + "-py"] || s.code[i + "-js"]
                    ? "Em andamento"
                    : "Começar"}
              </small>
            </span>
            <ChevronRight />
          </button>
        </li>
      ))}
    </ul>
  );
}

// Recomendações do Orientador (services.js priorities) — até 3 temas.
function PlanList({ plan, start }) {
  if (!plan.length)
    return (
      <p className="b-hint">
        Ainda sem sinais suficientes para recomendar. Termine uma missão ou importe seu histórico no Perfil.
      </p>
    );
  return (
    <ul className="plist">
      {plan.slice(0, 3).map(({ topic, recent, errors }) => (
        <li key={topic}>
          <button className="p-row" onClick={() => start(topic)} style={{ "--accent": lessons[topic].color }}>
            <span className="tile">
              <BookOpen />
            </span>
            <span className="grow">
              <strong>{lessons[topic].title}</strong>
              <small>
                {errors ? `${errors} ${errors === 1 ? "erro recente" : "erros recentes"}` : "ponto a reforçar"}
              </small>
            </span>
            <ArrowUpRight />
          </button>
        </li>
      ))}
    </ul>
  );
}

// Revisar hoje: lições com revisão vencida (due). Vazio = convite claro, sem drama.
function ReviewToday({ due, start, go }) {
  if (!due.length)
    return (
      <div className="empty">
        <Check aria-hidden="true" />
        <p>Nenhuma revisão pendente por hoje. Um acerto deixa a próxima revisão marcada.</p>
      </div>
    );
  return (
    <>
      <ul className="plist">
        {due.slice(0, 3).map((l) => (
          <li key={l.id}>
            <button
              className="p-row"
              onClick={() => start(l.id)}
              aria-label={`Revisar ${l.title}`}
              style={{ "--accent": l.color }}
            >
              <span className="tile">
                <History />
              </span>
              <span className="grow">
                <strong>{l.title}</strong>
                <small>Revisão vencida · {l.track}</small>
              </span>
              <ChevronRight />
            </button>
          </li>
        ))}
      </ul>
      <button className="link b-more" onClick={() => go("revisoes")}>
        {due.length > 3 ? `Ver as ${due.length} revisões` : "Abrir revisões"} <ArrowRight />
      </button>
    </>
  );
}

// Próximas lições: as primeiras pendentes (na ordem das trilhas com mais acerto).
function NextLessons({ pending, start, go }) {
  if (!pending.length)
    return (
      <div className="empty">
        <Trophy aria-hidden="true" />
        <p>
          Você concluiu todas as lições do catálogo.{" "}
          <button className="link" onClick={() => go("projetos")}>
            Abrir projetos <ArrowRight />
          </button>
        </p>
      </div>
    );
  return (
    <ul className="plist">
      {pending.slice(0, 3).map((l) => (
        <li key={l.id}>
          <button
            className="p-row"
            onClick={() => start(l.id)}
            aria-label={`Começar ${l.title}`}
            style={{ "--accent": l.color }}
          >
            <span className="tile">
              <BookOpen />
            </span>
            <span className="grow">
              <strong>{l.title}</strong>
              <small>{l.track} · 15 min</small>
            </span>
            <ChevronRight />
          </button>
        </li>
      ))}
    </ul>
  );
}

// Desafio do dia: um módulo de desafio estável pelo dia, com o enunciado e a ação "Praticar".
function DailyChallenge({ m, go }) {
  if (!m) return null;
  return (
    <div className="daily-body">
      <div className="between">
        <strong>{m.title}</strong>
        <small className="b-muted">
          {language(m.lang)} · {m.level}
        </small>
      </div>
      <p className="b-hint">{m.lab.task}</p>
      <button
        className="primary b-daily-btn"
        onClick={() => go("desafio/" + m.trackIndex)}
        aria-label={`Praticar o desafio do dia: ${m.title}`}
      >
        Praticar no editor <ArrowRight />
      </button>
    </div>
  );
}

// Mapa de calor: 35 dias terminando hoje, em grade de 7 colunas (domingo → sábado).
// Intensidade por acertos do dia (0–4), só cor/opacidade (redução de movimento não afeta).
function Heatmap({ s }) {
  const dates = Array.from({ length: 35 }, (_, i) => day(i - 34));
  const counts = dates.map((d) => s.attempts.filter((a) => a.ok && a.date === d).length);
  const max = Math.max(1, ...counts);
  const active = counts.filter((c) => c > 0).length;
  const level = (n) => (n === 0 ? 0 : Math.min(4, 1 + Math.floor((n / max) * 3)));
  const firstDow = new Date(dates[0] + "T00:00:00").getDay(); // 0 = domingo
  return (
    <div className="heat-wrap">
      <div
        className="heat"
        role="img"
        aria-label={`Mapa de calor das últimas 5 semanas: ${active} dias com acertos. Pico de ${max} ${max === 1 ? "acerto" : "acertos"} em um dia.`}
      >
        {Array.from({ length: firstDow }, (_, i) => (
          <span key={"x" + i} className="ghost" aria-hidden="true" />
        ))}
        {dates.map((d, i) => (
          <span
            key={d}
            className={"cell" + (d === today() ? " today" : "")}
            data-level={level(counts[i])}
            title={`${d.split("-").reverse().join("/")} · ${counts[i]} ${counts[i] === 1 ? "acerto" : "acertos"}`}
          />
        ))}
      </div>
      <div className="heat-legend" aria-hidden="true">
        <small>menos</small>
        {[0, 1, 2, 3, 4].map((l) => (
          <i key={l} data-level={l} />
        ))}
        <small>mais</small>
      </div>
    </div>
  );
}

function content() {
    if(path==="treinos")return <>{back()}<Training full initial={arg} {...{s,plan,go}}/></>
    if(path==="treino"&&["py","js"].includes(arg)){
      const ex=exercises.find(e=>e.id===page.split("/")[2])
      if(ex){
        const file=practiceFile(ex,arg)
        return <>
          {back("treinos/"+arg,"Todos os treinos")}
          <Editor key={file.key} {...{file,s,update,result,status}}/>
          <div className="actions">
            <button className="link" onClick={()=>go("treino/"+(arg==="py"?"js":"py")+"/"+ex.id)}>Praticar em {arg==="py"?"JavaScript":"Python"}</button>
            <button className="link" onClick={()=>go("treinos/"+arg)}>Escolher outro treino</button>
          </div>
        </>
      }
    }
    if (
      (path === "pratica" && lessons[idx]?.example) ||
      (path === "desafio" && modules[idx]) ||
      (path === "arquivo" && s.files[arg])
    ) {
      const isFile = path === "arquivo",
        l = path === "pratica" ? lessons[idx] : null,
        m = modules[idx];
      const file = isFile
        ? { ...s.files[arg], title: s.files[arg].name, key: arg, initial: "" }
        : l
          ? {
              key: l.uid + "-" + l.lang,
              title: l.uid + " · " + l.title,
              lang: l.lang,
              initial: l.example.code,
              task: l.editorTask,
              topic: idx,
            }
          : {
              key: m.id + "-lab-" + m.lang,
              lang: m.lang,
              title: m.title,
              task: m.lab.task,
              initial: "",
            };
      return (
        <>
          {isFile
            ? back("projetos", "Meus projetos")
            : l
              ? back("missao/" + idx, "Voltar à lição")
              : back("trilha/" + idx, "Voltar ao módulo")}
          <Editor key={file.key} {...{ file, s, result, update, status }} />
          {!isFile && (
            <button className="link" onClick={() => go("revisoes")}>
              Ver revisões <ArrowRight />
            </button>
          )}
        </>
      );
    }

    if (path === "orientador")
      return (
        <>
          {back()}
          <Training {...{s,plan,go}}/>
          <Plan {...{ plan, s, go, start }} />
        </>
      );
    if (path === "editor")
      return (
        <>
          <div className="between">{back("projetos", "Projetos")}
          <button className="link" onClick={()=>go("treinos/"+(s.language||"py"))}>Treinos guiados <Target/></button></div>
          <Editor {...{ s, update, result, status }} />
        </>
      );
    if (path === "trilhas")
      return (
        <Catalog initial={arg} {...{ order, mission, trackRow, lessonRow, start, s, go }} />
      );
    if (path === "trilha" && tracks[idx])
      return (
        <>
          {back("trilhas", "Todas as trilhas")}
          <h1>{tracks[idx][0]}</h1>
          {modules[idx] && (
            <p>
              {language(modules[idx].lang)} · {modules[idx].level}
            </p>
          )}
          <p>Resolva cada missão para ganhar 100 XP e agendar sua revisão.</p>
          <div className="list">{groups[idx].map(lessonRow)}</div>
          <button className="link" onClick={() => go("laboratorio")}>
            Explorar o laboratório <ArrowRight />
          </button>
          {modules[idx] && <Challenge m={modules[idx]} go={go} />}
        </>
      );
    if (path === "missao" && lessons[idx])
      return (
        <>
          {back("trilha/" + lessons[idx].t, lessons[idx].track)}
          <Lesson
            key={idx}
            lesson={lessonFor(idx, s.reviews[idx]?.variant)}
            {...{ result, go, s, update }}
            done={s.done.includes(idx)}
            next={
              lessons[idx].example
                ? lessons[idx + 1]
                : pending.find((l) => l.id !== idx)
            }
            start={start}
          />
        </>
      );
    if (path === "laboratorio") return <Lab />;
    if (path === "projetos")
      return (
        <>
          <h1>Projetos</h1>
          <Personal {...{ s, update, go }} />
          <h2>Desafios do catálogo</h2>
          <p>
            Escreva funções em Python ou JavaScript e passe nos testes para
            ganhar 200 XP por projeto.
          </p>
          <div className="list">
            <button className="row" onClick={() => go("editor")}>
              <span className="tile">
                <CodeXml />
              </span>
              <div className="grow">
                <strong>Editor livre</strong>
                <small>Executar e detectar erros</small>
              </div>
              <ChevronRight />
            </button>
            {projects.map(([title, , , , , t], i) => (
              <button
                className="row"
                key={i}
                onClick={() => go("projeto/" + i)}
                style={{ "--accent": tracks[t][1] }}
              >
                <span className="tile">
                  <SquareTerminal />
                </span>
                <div className="grow">
                  <strong>{title}</strong>
                  <small>
                    {tracks[t][0]} •{" "}
                    {s.solved.includes(i)
                      ? "Concluído"
                      : s.code[i] || s.code[i + "-py"] || s.code[i + "-js"]
                        ? "Em andamento"
                        : "Começar"}
                  </small>
                </div>
                <ChevronRight />
              </button>
            ))}
          </div>
        </>
      );
    if (path === "projeto" && projects[idx])
      return (
        <>
          <div className="between">{back("projetos", "Projetos")}
          <button className="link" onClick={()=>go("treinos/"+(s.language||"py"))}>Treinos guiados <Target/></button></div>
          <Editor key={idx} {...{ s, idx, update, result, status }} />
        </>
      );
    if (path === "revisoes")
      return (
        <>
          <h1>Revisões</h1>
          <p>
            Erros voltam para a fila de hoje. Acertos ampliam o intervalo de
            revisão para 1, 3, 7, 14 e até 30 dias.
          </p>
          <h2>Para hoje ({due.length})</h2>
          <div className="list">
            {due.length ? (
              <Pages list={due} row={lessonRow} />
            ) : (
              <div className="panel">
                Nenhuma revisão pendente.{" "}
                <button className="link" onClick={() => go("trilhas")}>
                  Estudar uma trilha <ArrowRight />
                </button>
              </div>
            )}
          </div>
          <h2>Agendadas</h2>
          <div className="list">
            <Pages
              list={lessons
                .filter((l) => s.reviews[l.id]?.next > Date.now())
                .sort((a, b) => s.reviews[a.id].next - s.reviews[b.id].next)}
              row={lessonRow}
            />
          </div>
        </>
      );
    if (path === "perfil")
      return (
        <>
          {back()}
          <Profile {...{ s, update, go }} />
        </>
      );
    if (path === "estatisticas") {
      const recent = s.attempts.filter((a) => week().includes(a.date));
      const errors = tracks.map(
        (_, i) =>
          recent.filter(
            (a) =>
              !a.ok && (a.project ? projects[a.id][5] : lessons[a.id].t) === i,
          ).length,
      );
      const worst = errors.indexOf(Math.max(...errors));
      return (
        <>
          {back()}
          <h1>Meu progresso</h1>
          <p>
            {xp} XP no total • {s.done.length}/{lessons.length} lições •{" "}
            {s.solved.length}/{projects.length}
            projetos
          </p>
          <div className="grid">
            <section>
              <div className="sectionhead">
                <h2>Resumo semanal</h2>
              </div>
              <div className="panel">
                <h3>
                  {recent.filter((a) => a.ok).length} acertos em {recent.length}{" "}
                  tentativas
                </h3>
                <p>
                  {errors[worst]
                    ? "Você teve mais dificuldades em " +
                      tracks[worst][0] +
                      ". Tente explicar a solução em voz alta antes de responder novamente."
                    : recent.length
                      ? "Você acertou todas as tentativas nesta semana. Experimente um projeto."
                      : "Complete uma missão para começar seu relatório semanal."}
                </p>
                <button
                  className="link"
                  onClick={() =>
                    go(
                      errors[worst]
                        ? "trilha/" + worst
                        : recent.length
                          ? "projetos"
                          : "trilhas",
                    )
                  }
                >
                  {errors[worst]
                    ? "Reforçar " + tracks[worst][0]
                    : recent.length
                      ? "Ver projetos"
                      : "Ver trilhas"}{" "}
                  <ArrowRight />
                </button>
              </div>
            </section>
            {progress()}
          </div>
          <h2>Últimas tentativas</h2>
          {s.attempts
            .slice(-10)
            .reverse()
            .map((a, i) => (
              <p key={i}>
                {a.date.split("-").reverse().join("/")} •{" "}
                {a.project ? projects[a.id][0] : lessons[a.id].title} •{" "}
                {a.ok ? "Acerto" : "Erro"}
              </p>
            ))}
        </>
      );
    }
    return home();
  }
  /* Seção ativa (fonte única: sectionOf em navigation.js) e índice do dock
   * para o indicador deslizante (-1 quando a rota não está no dock). */
  const active = sectionOf(page);
  const dockIndex = DOCK.findIndex((d) => d.slug === active);
  return (
    <>
      <header>
        <div className="wrap bar">
          <button className="brand" onClick={() => go("inicio")}>
            <Pixel id={7} color="#ab8aff" size={37} />
            DevMind
          </button>
          <nav className={menu ? "open" : ""} aria-label="Seções">
            {nav.map(([name, Icon], i) => {
              const slug = [
                "inicio",
                "trilhas",
                "laboratorio",
                "projetos",
                "revisoes",
                "orientador",
              ][i];
              return (
                <button
                  key={slug}
                  className={active === slug ? "active" : ""}
                  aria-current={active === slug ? "page" : undefined}
                  onClick={() => go(slug)}
                >
                  <Icon aria-hidden="true" />
                  {name}
                  {i === 4 && due.length > 0 && <b>{due.length}</b>}
                </button>
              );
            })}
          </nav>
          <div className="tools">
            <button
              className="cmd-trigger"
              aria-label={"Buscar comandos e lições (" + shortcutLabel + ")"}
              aria-haspopup="dialog"
              title={"Buscar ou ir para… (" + shortcutLabel + ")"}
              onClick={() => setCmd(true)}
            >
              <Search aria-hidden="true" />
              <span className="cmd-trigger-label">Buscar</span>
              <kbd aria-hidden="true">{shortcutLabel}</kbd>
            </button>
            <button
              className="streak"
              title="Dias seguidos"
              onClick={() => go("estatisticas")}
            >
              <Flame />
              {streak(days)}
            </button>
            <button
              className="avatar"
              aria-label="Perfil e configurações"
              onClick={() => go("perfil")}
            >
              <span />
              <ChevronDown />
            </button>
            <button
              className="hamb"
              aria-label={menu ? "Fechar menu" : "Abrir menu"}
              aria-expanded={menu}
              onClick={() => toggle(!menu)}
            >
              {menu ? <X /> : <Menu />}
            </button>
          </div>
        </div>
      </header>
      <div className={"shell" + (side ? " side-collapsed" : "")}>
        <aside className="side" aria-label="Navegação lateral">
          <button
            className="side-toggle"
            onClick={toggleSide}
            aria-expanded={!side}
            aria-controls="side-nav"
            aria-label={side ? "Expandir navegação" : "Recolher navegação"}
            title={side ? "Expandir navegação" : "Recolher navegação"}
          >
            {side ? (
              <PanelLeft aria-hidden="true" />
            ) : (
              <PanelLeftClose aria-hidden="true" />
            )}
          </button>
          <nav id="side-nav" className="side-nav">
            {SECTIONS.map((sec) => {
              const Icon = sectionIcons[sec.icon] || House;
              const on = active === sec.slug;
              return (
                <button
                  key={sec.slug}
                  className={"side-item" + (on ? " on" : "")}
                  aria-current={on ? "page" : undefined}
                  title={sec.title}
                  onClick={() => go(sec.slug)}
                >
                  <Icon aria-hidden="true" />
                  <span className="side-label">{sec.title}</span>
                  {sec.slug === "revisoes" && due.length > 0 && (
                    <b>{due.length}</b>
                  )}
                </button>
              );
            })}
          </nav>
          <button
            className="side-item side-cmd"
            onClick={() => setCmd(true)}
            title={"Buscar ou ir para… (" + shortcutLabel + ")"}
          >
            <Search aria-hidden="true" />
            <span className="side-label">Buscar</span>
            <kbd aria-hidden="true">{shortcutLabel}</kbd>
          </button>
        </aside>
        <main
          key={page}
          ref={pageBox}
          data-dir={dirRef.current}
          className={
            "wrap page " + (path === "inicio" ? "" : "inner")
          }
        >
          {blocked && (
            <p>
              O armazenamento está indisponível. O progresso será temporário.
            </p>
          )}
          {store.id !== "guest" && (
            <button className="sync" onClick={() => go("perfil")}>
              {status} · Conta
            </button>
          )}
          {content()}
        </main>
      </div>
      <div className="dock">
        {dockIndex >= 0 && (
          <span
            className="dock-ind"
            style={{ "--i": dockIndex }}
            aria-hidden="true"
          />
        )}
        {DOCK.map((d) => {
          const Icon = sectionIcons[d.icon] || House;
          const on = d.slug === active;
          return (
            <button
              key={d.slug}
              className={on ? "chosen" : ""}
              aria-current={on ? "page" : undefined}
              onClick={() => go(d.slug)}
            >
              <Icon aria-hidden="true" />
              {d.title}
            </button>
          );
        })}
      </div>
      {cmd && (
        <CommandPalette
          onClose={() => setCmd(false)}
          go={go}
          start={start}
        />
      )}
    </>
  );
}
/* AGENTE 10 — Experiência das lições (DevMind 1.4.0 "Motion Experience")
 * Etapas com transição (conceito → tentativa → revisão), divulgação progressiva
 * ("Quer entender mais?"), feedback em ≤300 ms com mascote, pistas em 3 níveis,
 * progresso da lição e teclado. Preserva o StudyStore (acertos, XP, reviews,
 * variant, legacy) e não anima linhas de código (só cor/opacidade). */
const LESSON_HINT_STEPS = [
  ["Quer uma pista?", "Pista"],
  ["Mostrar um trecho", "Trecho"],
  ["Ver solução comentada", "Solução"],
];
const LESSON_STAGES = ["conceito", "tentativa", "revisao"];
/* AGENTE 08 — Command Palette (Ctrl/Cmd+K): busca comandos da seção e as
 * lições do catálogo. navigation.js faz o item/filtro; aqui é só a camada de
 * interface, foco, teclado e aria. Renderizada em portal para ficar fora do
 * #root (que vira `inert` enquanto aberta). */
function CommandPalette({ onClose, go, start }) {
  const [query, setQuery] = state("");
  const [sel, setSel] = state(0);
  const inputRef = useRef(null);
  const overlayRef = useRef(null);
  const returnFocus = useRef(null);
  const all = useMemo(
    () => paletteItems({ data: { lessons, modules } }),
    [],
  );
  const results = useMemo(() => searchPalette(all, query, 12), [all, query]);
  const count = results.length;
  const current = results[Math.min(sel, count - 1)] || null;
  // Foco inicial no campo; devolve o foco ao elemento anterior ao fechar.
  useEffect(() => {
    returnFocus.current = document.activeElement;
    const root = typeof document !== "undefined" && document.getElementById("root");
    if (root) root.setAttribute("inert", "");
    const t = setTimeout(() => inputRef.current?.focus(), 0);
    return () => {
      clearTimeout(t);
      if (root) root.removeAttribute("inert");
      const back = returnFocus.current;
      if (back && typeof back.focus === "function") back.focus();
    };
  }, []);
  // Mantém o item selecionado visível na lista.
  useEffect(() => {
    const node = document.getElementById("cmdk-opt-" + sel);
    if (node && node.scrollIntoView)
      node.scrollIntoView({ block: "nearest" });
  }, [sel]);
  function run(item) {
    if (!item) return;
    if (item.kind === "lesson") start(item.lessonId);
    else if (item.id === "action:lesson") go("trilhas");
    else if (item.id === "action:run") go("editor");
    else if (item.id === "action:lab") go("laboratorio");
    else if (item.id === "action:theme") toggleTheme();
    else if (item.id === "action:home") go("inicio");
    onClose();
  }
  function keys(e) {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (count) setSel((v) => (Math.min(v, count - 1) + 1) % count);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (count) setSel((v) => (Math.min(v, count - 1) - 1 + count) % count);
    } else if (e.key === "Enter") {
      e.preventDefault();
      run(current);
    } else if (e.key === "Escape") {
      e.preventDefault();
      e.stopPropagation();
      onClose();
    } else if (e.key === "Tab") {
      // Armadilha de foco: só o campo e o botão fechar ficam dentro do diálogo.
      e.preventDefault();
      const focusables = Array.from(
        e.currentTarget.querySelectorAll("input, button:not([disabled])"),
      );
      if (!focusables.length) return;
      const at = focusables.indexOf(document.activeElement);
      const next = (at + (e.shiftKey ? -1 : 1) + focusables.length) % focusables.length;
      focusables[next].focus();
    }
  }
  if (typeof document === "undefined") return null;
  return createPortal(
    <div
      className="cmdk-overlay"
      ref={overlayRef}
      onMouseDown={(e) => {
        if (e.target === overlayRef.current) onClose();
      }}
    >
      <div
        className="cmdk"
        role="dialog"
        aria-modal="true"
        aria-label="Paleta de comandos"
        onKeyDown={keys}
      >
        <div className="cmdk-head">
          <Search aria-hidden="true" />
          <input
            ref={inputRef}
            className="cmdk-input"
            type="text"
            role="combobox"
            aria-expanded="true"
            aria-controls="cmdk-list"
            aria-autocomplete="list"
            aria-label="Buscar comandos e lições"
            aria-activedescendant={current ? "cmdk-opt-" + sel : undefined}
            autoComplete="off"
            spellCheck="false"
            placeholder="Buscar comando ou lição…"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSel(0);
            }}
          />
          <button
            className="cmdk-close"
            aria-label="Fechar paleta de comandos"
            onClick={onClose}
          >
            <X aria-hidden="true" />
          </button>
        </div>
        <ul id="cmdk-list" className="cmdk-list" role="listbox" aria-label="Resultados">
          {count === 0 && (
            <li className="cmdk-empty" role="presentation">
              Nada com “{query}”. Tente outro termo.
            </li>
          )}
          {results.map((item, i) => {
            const isLesson = item.kind === "lesson";
            const Icon = isLesson
              ? BookOpen
              : paletteIcons[(item.icon || "").split(" ")[0]] || Command;
            const subtitle = isLesson
              ? item.subtitle
              : item.id === "action:theme"
                ? "Tema atual: " +
                  (effectiveTheme() === "light" ? "claro" : "escuro")
                : item.subtitle;
            return (
              <li
                key={item.id}
                id={"cmdk-opt-" + i}
                role="option"
                aria-selected={i === sel}
                className={"cmdk-item" + (i === sel ? " selected" : "")}
                onMouseMove={() => {
                  if (sel !== i) setSel(i);
                }}
                onMouseDown={(e) => {
                  e.preventDefault();
                  run(item);
                }}
              >
                <Icon aria-hidden="true" />
                <span className="cmdk-text">
                  <span className="cmdk-title">{item.title}</span>
                  {subtitle && <small>{subtitle}</small>}
                </span>
                {i === sel && (
                  <CornerDownLeft aria-hidden="true" className="cmdk-go" />
                )}
              </li>
            );
          })}
        </ul>
        <div className="cmdk-foot">
          <span aria-hidden="true">
            <kbd>
              <ArrowUp />
            </kbd>
            <kbd>
              <ArrowDown />
            </kbd>{" "}
            navegar
          </span>
          <span aria-hidden="true">
            <kbd>
              <CornerDownLeft />
            </kbd>{" "}
            abrir
          </span>
          <span aria-hidden="true">
            <kbd>Esc</kbd> fechar
          </span>
        </div>
        <p className="cmdk-live" role="status" aria-live="polite">
          {count
            ? sel + 1 + " de " + count + ": " + (current ? current.title : "")
            : "Nenhum resultado para a busca."}
        </p>
      </div>
    </div>,
    document.body,
  );
}
function Lesson({ lesson, result, go, done, next, start, s, update }) {
  const [l] = state(lesson);
  const [alreadyDone] = state(done);
  const { store } = React.useContext(Session);
  const [variant] = state(s.reviews[l.id]?.variant || 0);
  const [saved] = state(() => {
    const answer = s.answers[l.id];
    if (answer?.variant === variant) return answer;
    const prefix = "task-" + l.id + "-" + variant;
    function old(k) {
      try {
        return store.id === "guest"
          ? JSON.parse(localStorage.getItem(prefix + k))
          : null;
      } catch {
        return null;
      }
    }
    return {
      variant,
      choice: old("choice"),
      hint: old("hint") || 0,
      order: old("order") || [0, 1, 2].sort(() => Math.random() - 0.5),
    };
  });
  const [choice, pick] = state(saved.choice ?? null),
    [hint, help] = state(Math.min(saved.hint || 0, saved.tried ? 3 : 2)),
    [feedback, show] = state(null);
  const order = saved.order,
    [tried, mark] = state(Boolean(saved.tried)),
    attempted = tried || feedback !== null;
  const [stage, setStage] = state(saved.stage === "tentativa" ? "tentativa" : "conceito");
  const [more, toggleMore] = state(false);
  const [attempt, bump] = state(0);
  const dir = React.useRef("fwd");
  const stageRef = React.useRef(null);
  const feedbackRef = React.useRef(null);
  const optionsRef = React.useRef(null);
  const moreRef = React.useRef(null);
  useEffect(() => {
    if (feedback !== true)
      update((prev) => ({
        answers: {
          ...prev.answers,
          [l.id]: { variant, order, choice, hint, tried, stage:stage==="revisao"?"tentativa":stage },
        },
      }));
  }, [choice, hint, tried, stage]);
  // Transição de etapa: avanço entra da direita (direction "left"), voltar da esquerda ("right").
  // Na entrada da lição, o conteúdo sobe (empilhamento), conforme o design-system.
  const entered = React.useRef(false);
  React.useLayoutEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    if (!entered.current) {
      entered.current = true;
      animateIn(el, { direction: "up", distance: "large", duration: "slow" });
      return;
    }
    el.focus({preventScroll:true});
    el.scrollIntoView({block:"start"});
    animateIn(el, {
      direction: dir.current === "back" ? "right" : "left",
      distance: "large",
      duration: "slow",
    });
  }, [stage]);
  // Feedback de acerto: pulsa o cartão (240–320 ms) sem depender do mascote.
  React.useLayoutEffect(() => {
    if (feedback === true && feedbackRef.current)
      pulse(feedbackRef.current, { scale: 0.04, duration: 280, glow: true });
  }, [feedback, attempt]);
  const last = modules[l.t]?.lessonIds.at(-1) === l.id;
  const pos =
    modules[l.t]?.lessonIds.indexOf(l.id) ?? -1;
  const posLabel =
    pos >= 0 ? "Lição " + (pos + 1) + " de " + modules[l.t].lessonIds.length : "";
  // Pistas em 3 níveis: pista → trecho → solução comentada (microcopy do design-system).
  const hintTexts = [
    l.hint,
    l.example ? l.example.code : l.info,
    l.options[0] + ". " + l.why,
  ];
  const hintBtn = LESSON_HINT_STEPS[Math.min(hint, LESSON_HINT_STEPS.length - 1)];
  const correct = l.options[0];
  // Destaque da linha exata do erro no código (só cor/opacidade, nunca animar linhas).
  function errorLine() {
    const code = l.example?.code;
    if (!code) return -1;
    const lines = code.split("\n");
    const m = String(l.hint || "").match(/\d+/);
    if (m) {
      const i = lines.findIndex((ln) => ln.includes(m[0]));
      if (i >= 0) return i;
    }
    return lines.length - 1;
  }
  const errLine = feedback === false ? errorLine() : -1;
  function advance(st) {
    dir.current = "fwd";
    setStage(st);
  }
  function goBack() {
    dir.current = "back";
    setStage(stage === "revisao" ? "tentativa" : "conceito");
  }
  function verify() {
    if (choice === null) {
      help(0);
      return;
    }
    mark(true);
    result(l.id, !choice);
    show(!choice);
    bump((n) => n + 1);
    advance("revisao");
  }
  // Explicação progressiva ("Quer entender mais?"): entra com animateIn 200 ms.
  React.useLayoutEffect(() => {
    if (more && moreRef.current)
      animateIn(moreRef.current, {
        direction: "up",
        distance: "small",
        duration: "med",
      });
  }, [more]);
  // Teclado: Enter verifica, setas percorrem as opções (só quando o foco está nas opções).
  function onKey(e) {
    if (stage !== "tentativa" || feedback === true) return;
    const opts = optionsRef.current?.querySelectorAll(".option");
    if (!opts || !opts.length) return;
    const onOption = e.target?.classList?.contains("option");
    const idx = order.indexOf(choice);
    if (onOption && (e.key === "ArrowDown" || e.key === "ArrowRight")) {
      e.preventDefault();
      const pos = (idx + 1) % order.length;
      pick(order[pos]);
      show(null);
      opts[pos]?.focus();
    } else if (onOption && (e.key === "ArrowUp" || e.key === "ArrowLeft")) {
      e.preventDefault();
      const pos = (idx - 1 + order.length) % order.length;
      pick(order[pos]);
      show(null);
      opts[pos]?.focus();
    } else if (onOption && e.key === "Enter") {
      // Enter na opção já selecionada verifica; senão deixa o clique nativo selecionar.
      const focusedIdx = Array.prototype.indexOf.call(opts, e.target);
      if (order[focusedIdx] === choice) {
        e.preventDefault();
        verify();
      }
    }
  }
  return (
    <>
      <h1>{l.title}</h1>
      {l.example && (
        <p>
          {l.uid} · {language(l.lang)} · {l.level}
          {posLabel ? " · " + posLabel : ""}
        </p>
      )}
      <p>{l.desc}</p>
      <div className="lesson-progress" aria-label="Progresso da lição">
        {LESSON_STAGES.map((st) => (
          <span
            key={st}
            className={
              "lesson-step" +
              (stage === st ? " active" : "") +
              (LESSON_STAGES.indexOf(st) < LESSON_STAGES.indexOf(stage)
                ? " done"
                : "")
            }
          >
            {st === "conceito"
              ? "Conceito"
              : st === "tentativa"
                ? "Tentativa"
                : "Revisão"}
          </span>
        ))}
      </div>
      <div
        className="lesson-stage"
        ref={stageRef}
        onKeyDown={onKey}
        tabIndex={-1}
      >
        {stage === "conceito" && (
          <>
            <article className="panel">
              <div className="label">
                <BookOpen /> CONCEITO
              </div>
              <p>{l.info}</p>
              {l.example && <Example l={l} go={go} />}
              {[0, 3, 5].includes(l.id) && (
                <button
                  className="link"
                  onClick={() =>
                    go(
                      "laboratorio/" + (l.id === 3 ? 2 : l.id === 5 ? 1 : 0),
                    )
                  }
                >
                  <FlaskConical /> Visualizar no laboratório
                </button>
              )}
              <button
                hidden={!attempted}
                className="link more-toggle"
                aria-expanded={more}
                onClick={() => toggleMore(!more)}
              >
                {more ? "Entendi, fechar" : "Quer entender mais?"}{" "}
                <ChevronDown className={more ? "flip" : ""} />
              </button>
              {more && attempted && (
                <div className="more-body" ref={moreRef}>
                  <p>{l.why}</p>
                  {l.example && l.cases && l.cases.length > 0 ? (
                    <Cases l={l} />
                  ) : (
                    <p className="muted">
                      {l.options[0]}. {l.why}
                    </p>
                  )}
                </div>
              )}
            </article>
            <div className="actions">
              <button className="primary" onClick={() => advance("tentativa")}>
                Tentar responder <ArrowRight />
              </button>
            </div>
          </>
        )}
        {stage === "tentativa" && (
          <article className="panel">
            {l.example&&<><p>{l.info}</p><pre>{l.example.code}</pre><small>Saída do exemplo</small><pre className="sample">{l.example.answer}</pre></>}
            <h3>{l.question}</h3>
            <div
              className="list options"
              ref={optionsRef}
              role="radiogroup"
              aria-label="Opções de resposta"
            >
              {order.map((i) => (
                <button
                  disabled={feedback === true}
                  className={"option " + (choice === i ? "selected" : "")}
                  key={i}
                  role="radio"
                  aria-checked={choice === i}
                  onClick={() => {
                    pick(i);
                    show(null);
                  }}
                >
                  {l.options[i]}
                </button>
              ))}
            </div>
            {hint > 0 && (
              <div className="hint-note">
                <Lightbulb />
                <div className="grow">
                  <small>
                    {LESSON_HINT_STEPS[hint - 1][1]} {hint}/3
                  </small>
                  {hint === 2 && l.example ? (
                    <pre className="hint-code">{hintTexts[1]}</pre>
                  ) : (
                    <p>{hintTexts[hint - 1]}</p>
                  )}
                </div>
              </div>
            )}
            <div className="actions">
              <button
                className="primary"
                disabled={choice === null}
                onClick={verify}
              >
                Verificar resposta
              </button>
              <button
                className="link"
                disabled={hint >= (attempted?3:2)}
                onClick={() => help(hint + 1)}
              >
                <Lightbulb />
                {!attempted&&hint>=2?"Pistas usadas":hintBtn[0]}
              </button>
              <button className="link" onClick={goBack}>
                <ArrowLeft /> Voltar ao conceito
              </button>
            </div>
          </article>
        )}
        {stage === "revisao" && (
          <article
            className={
              "panel lesson-review" + (feedback ? " is-ok" : " is-err")
            }
            ref={feedbackRef}
            role="status"
            aria-live="polite"
          >
            <p className="review-question">{l.question}</p>
            <div className="review-head">
              <Pixel
                key={feedback + "-" + attempt}
                id={6}
                color="#b096ff"
                size={42}
                estado={feedback ? "celebrar" : "erro"}
                aoRepetir={false}
                humor={feedback ? "feliz" : "triste"}
              />
              <div className="grow">
                <h3 className={feedback ? "success" : "error"}>
                  {feedback ? "Deu certo." : "Quase."}
                </h3>
                {feedback && !alreadyDone && (
                  <small className="xp-note">+100 XP · revisão agendada</small>
                )}
                <p>
                  {feedback
                    ? "Próximo: " +
                      (next ? next.title : "Ver projetos") +
                      " →"
                    : "O resultado esperado era " +
                      correct +
                      ". " +
                      l.hint}
                </p>
              </div>
            </div>
            {l.example ? <Cases l={l}/> : <p>{l.why}</p>}
            {!feedback && l.example && errLine >= 0 && (
              <div className="code-hint">
                <small>Confira a linha {errLine + 1}:</small>
                <pre>
                  {l.example.code.split("\n").map((ln, i) => (
                    <span
                      key={i}
                      className={i === errLine ? "hl" : ""}
                    >
                      {ln}
                    </span>
                  ))}
                </pre>
              </div>
            )}
            <div className="actions">
              {feedback ? (
                <>
                  <button
                    className="primary"
                    onClick={() =>
                      next ? start(next.id) : go("projetos")
                    }
                  >
                    {next ? "Próxima missão" : "Ver projetos"} <ArrowRight />
                  </button>
                  <button className="link" onClick={() => go("inicio")}>
                    Voltar ao início
                  </button>
                </>
              ) : (
                <>
                  <button className="primary" onClick={() => goBack()}>
                    Tentar de novo <RotateCcw />
                  </button>
                  <button className="link" onClick={() => go("inicio")}>
                    Voltar ao início
                  </button>
                </>
              )}
            </div>
          </article>
        )}
      </div>
      {last && <Challenge m={modules[l.t]} go={go} />}
      {l.example && (
        <div className="actions tabs">
          <button className="link" onClick={() => go("pratica/" + l.id)}>
            Praticar no editor
          </button>
          <button className="link" onClick={() => go("revisoes")}>
            Ver revisões
          </button>
        </div>
      )}
      <Coach
        attempted={attempted}
        lesson={l}
        wrong={feedback === false ? l.options[choice] : null}
        s={s}
        update={update}
      />
    </>
  );
}
function Profile({ s, update, go }) {
  const profileForm = React.useRef();
  useEffect(() => {
    const fields = profileForm.current.elements;
    if ((fields.nickname.value.trim() || "dev") !== s.name)
      fields.nickname.value = s.name;
    fields.goal.value = String(s.goal);
  }, [s.name, s.goal]);

  return (
    <>
      <h1>Meu perfil</h1>
      <p>DevMind {version} · Seus dados ficam salvos neste aparelho.</p>
      <Account />
      <form
        ref={profileForm}
        className="panel"
        onSubmit={(e) => {
          e.preventDefault();
          update({
            name: e.target.nickname.value.trim() || "dev",
            goal: +e.target.goal.value,
          });
          announce("Perfil salvo");
          go("inicio");
        }}
      >
        <label>
          Como quer ser chamado?
          <input
            name="nickname"
            onChange={(e) => update({ name: e.target.value.trim() || "dev" })}
            maxLength="24"
            defaultValue={s.name}
          />
        </label>
        <label>
          Meta semanal
          <select
            name="goal"
            onChange={(e) => update({ goal: +e.target.value })}
            defaultValue={s.goal}
          >
            {[1, 2, 3, 4, 5, 6, 7].map((d) => (
              <option key={d} value={d}>
                {d} {d === 1 ? "dia" : "dias"} com pelo menos um acerto
              </option>
            ))}
          </select>
        </label>
        <button className="primary">Salvar perfil</button>
      </form>
      <HistoryImport {...{ s, update }} />
    </>
  );
}
function Lab() {
  const labKey = "lab-" + location.hash;
  const [mode, change] = stored(
      labKey + "mode",
      Number(location.hash.split("/")[1]) || 0,
    ),
    [pos, step] = stored(labKey + "step", 0),
    [target, set] = stored(labKey + "set", 16),
    [stack, push] = stored(labKey + "push", [3, 8]),
    [value, input] = stored(labKey + "input", 5),
    [message, log] = stored(labKey + "log", "O último item está no topo.");
  const list = [2, 5, 8, 12, 16, 23, 38],
    frames = [];
  let a = 0,
    b = list.length - 1;
  while (a <= b) {
    const i = mode === 1 ? a : Math.floor((a + b) / 2),
      v = list[i];
    frames.push({
      a,
      b,
      i,
      msg:
        v === target
          ? "Encontrado! O valor " + v + " está no índice " + i + "."
          : mode === 1
            ? v + " é diferente de " + target + ". Avance uma posição."
            : v < target
              ? v +
                " é menor que " +
                target +
                ". Descarte até o índice " +
                i +
                " e siga à direita."
              : v +
                " é maior que " +
                target +
                ". Descarte do índice " +
                i +
                " em diante e siga à esquerda.",
    });
    if (v === target) break;
    if (mode === 1 || v < target) a = i + 1;
    else b = i - 1;
  }
  if (a > b)
    frames.push({
      a,
      b,
      i: -1,
      msg: "O intervalo ficou vazio. O valor não está na lista.",
    });
  const f = frames[pos];
  return (
    <>
      <h1>Laboratório</h1>
      <p>Explore cada operação passo a passo.</p>
      <div className="actions tabs">
        {["Busca binária", "Busca linear", "Pilha"].map((label, i) => (
          <button
            className={"option " + (mode === i ? "selected" : "")}
            key={i}
            onClick={() => {
              change(i);
              step(0);
            }}
          >
            {label}
          </button>
        ))}
      </div>
      <section className="panel">
        {mode === 2 ? (
          <>
            <div className="pile">
              {stack.map((v, i) => (
                <div key={i}>{v}</div>
              ))}
            </div>
            <p>{message}</p>
            <div className="actions">
              <input
                aria-label="Valor"
                type="number"
                value={value}
                onChange={(e) => input(e.target.value)}
              />
              <button
                disabled={stack.length >= 8 || value === ""}
                className="primary"
                onClick={() => {
                  push([...stack, +value]);
                  log(value + " entrou no topo.");
                }}
              >
                push
              </button>
              <button
                className="option"
                disabled={!stack.length}
                onClick={() => {
                  push(stack.slice(0, -1));
                  log(stack.at(-1) + " saiu do topo.");
                }}
              >
                pop
              </button>
              <button
                className="link"
                onClick={() => {
                  push([3, 8]);
                  log("Pilha restaurada.");
                }}
              >
                <RotateCcw />
                Reiniciar
              </button>
            </div>
          </>
        ) : (
          <>
            <div className="between">
              <label>
                Alvo{" "}
                <select
                  value={target}
                  onChange={(e) => {
                    set(+e.target.value);
                    step(0);
                  }}
                >
                  {[...list, 20].map((n) => (
                    <option key={n}>{n}</option>
                  ))}
                </select>
              </label>
              <small>
                Passo {pos + 1}/{frames.length}
              </small>
            </div>
            <div className="array">
              {list.map((v, i) => (
                <div
                  key={i}
                  className={
                    i === f.i ? "marked" : i < f.a || i > f.b ? "out" : ""
                  }
                >
                  {v}
                  <small>{i}</small>
                </div>
              ))}
            </div>
            <p>{f.msg}</p>
            <div className="actions">
              <button
                className="option"
                disabled={pos === 0}
                onClick={() => step(pos - 1)}
              >
                Anterior
              </button>
              <button
                className="primary"
                disabled={pos === frames.length - 1}
                onClick={() => step(pos + 1)}
              >
                Próximo passo <ArrowRight />
              </button>
              <button className="link" onClick={() => step(0)}>
                <RotateCcw />
                Reiniciar
              </button>
            </div>
          </>
        )}
      </section>
      <button
        className="link"
        onClick={() => (location.hash = "missao/" + [0, 5, 3][mode])}
      >
        Ir para a lição <ArrowRight />
      </button>
    </>
  );
}
createRoot(document.querySelector("#root")).render(<Root App={App} />);

if (
  import.meta.env.PROD &&
  location.hostname !== "appassets.androidplatform.net" &&
  "serviceWorker" in navigator
) {
  navigator.serviceWorker
    .register("/sw.js")
    .catch(() => console.warn("Cache offline indisponível neste navegador."));
}
