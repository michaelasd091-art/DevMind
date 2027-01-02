import React, { useMemo, useRef, useEffect, useState } from "react";
import { tracks, lessons, groups, modules } from "./data";
import {
  Check,
  Lock,
  Play,
  ChevronDown,
  ChevronRight,
  CodeXml,
  Flag,
  SearchX,
  Layers,
  Map as MapIcon,
} from "lucide-react";
import Pixel from "./Pixel";
import { stagger, playWhenVisible, motionReduced } from "./motion.js";

/* ==========================================================================
 * AGENTE 09 — TRILHAS INTERATIVAS (mapa de aprendizado visual)
 * --------------------------------------------------------------------------
 * Vista "Mapa": trilha vertical de nós conectados com estados concluído /
 * atual / próximo, progresso real do StudyStore, busca instantânea, filtros
 * (Python/JavaScript/Fundamentos) e contadores. Renderização eficiente:
 * só as trilhas expandidas desenham os seus nós (≤ 10 cada) e há um teto de
 * trilhas abertas — nunca renderiza as 400 lições de uma vez.
 * Acessibilidade: alterna com a vista "Lista" (Catalog.jsx) e respeita
 * prefers-reduced-motion (motion.js/motion.css).
 * ========================================================================== */

export const language = (lang) => (lang === "py" ? "Python" : "JavaScript");

const norm = (s) =>
  s
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .trim();

/* Estado de cada lição na travessia da trilha (dados reais do StudyStore). */
export function lessonProgress(s, l, group) {
  if (s.done?.includes(l.id)) return "done";
  if (s.current === l.id) return "current";
  const open = group.filter((x) => !s.done?.includes(x.id));
  if (!open.length) return "done";
  if (open[0].id === l.id) return "current";
  if (open[1]?.id === l.id) return "next";
  return "upcoming";
}

/* Linguagem da trilha: módulos (py/js); trilhas base = Fundamentos. */
export function trackLang(i) {
  const m = modules[i];
  return m ? m.lang : "base";
}

/* Lições concluídas numa trilha. */
export function trackDone(s, i) {
  return groups[i].filter((l) => s.done?.includes(l.id)).length;
}

/* Teto de trilhas abertas ao mesmo tempo (evita renderizar as 400 lições). */
const MAX_OPEN = 6;

/* ============================= Nó da lição ============================= */
function Node({ l, state, index, onOpen }) {
  const color = l.color || tracks[l.t]?.[1] || "var(--brand)";
  const done = state === "done";
  const current = state === "current";
  const next = state === "next";
  const title = (l.example ? l.uid + " · " : "") + l.title;
  const status = done
    ? "Concluída"
    : current
      ? "Atual — comece por aqui"
      : next
        ? "Próxima"
        : "15 min · 100 XP";
  return (
    <li
      className={"path-node pm-" + state}
      style={{ "--m-i": index, "--node": color }}
      data-state={state}
    >
      <button
        className="path-node-btn"
        onClick={() => onOpen(l.id)}
        aria-current={current ? "step" : undefined}
        aria-label={
          title +
          (done
            ? " (concluída)"
            : current
              ? " (atual)"
              : next
                ? " (próxima)"
                : "")
        }
      >
        <span className="path-node-dot" aria-hidden="true">
          {done ? (
            <Check size={16} strokeWidth={2.6} />
          ) : current ? (
            <Play size={15} strokeWidth={2.6} />
          ) : next ? (
            <Flag size={15} strokeWidth={2.2} />
          ) : (
            <Lock size={14} strokeWidth={2.2} />
          )}
        </span>
        <span className="path-node-label">
          <strong>{title}</strong>
          <small>{status}</small>
        </span>
        <ChevronRight className="path-node-chev" size={16} aria-hidden="true" />
      </button>
    </li>
  );
}

/* ====================== Trilha (segmento vertical) ====================== */
function Track({ i, s, start, open, onToggle }) {
  const ref = useRef(null);
  const m = modules[i];
  const group = groups[i];
  const [title, color] = tracks[i];
  const total = group.length;
  const d = trackDone(s, i);
  const pct = total ? Math.round((d * 100) / total) : 0;
  const states = group.map((l) => lessonProgress(s, l, group));

  useEffect(() => {
    if (open && ref.current && !motionReduced()) {
      stagger(ref.current.querySelectorAll(".path-node"), {
        step: 40,
        max: 320,
        distance: "small",
      });
    }
  }, [open]);

  return (
    <section
      ref={ref}
      className={"path-track" + (open ? " is-open" : "")}
      style={{ "--accent": color }}
    >
      <button
        className={"path-track-head" + (open ? " open" : "")}
        onClick={() => onToggle(i)}
        aria-expanded={open}
      >
        <span className="path-track-tile" aria-hidden="true">
          {m ? <CodeXml size={20} /> : <Pixel id={i} color={color} size={26} />}
        </span>
        <span className="path-track-info">
          <strong>{title}</strong>
          <small>
            {m ? language(m.lang) + " · " + m.level + " · " : "Fundamentos · "}
            {d}/{total} lições · {pct}%
          </small>
        </span>
        <span className="path-track-meter" aria-hidden="true">
          <span
            className="m-progress path-meter-fill"
            style={{ "--m-v": total ? d / total : 0 }}
          />
        </span>
        <ChevronDown className="path-track-chev" size={18} aria-hidden="true" />
      </button>

      {open && (
        <ol className="path-nodes" aria-label={"Trilha " + title}>
          {group.map((l, idx) => (
            <Node
              key={l.id}
              l={l}
              state={states[idx]}
              index={idx}
              onOpen={start}
            />
          ))}
        </ol>
      )}
    </section>
  );
}

/* ========================= Mapa de aprendizado ========================= */
export default function TrackMap({ s, go, start, filter = "all", query = "" }) {
  const [openList, setOpenList] = useState([]); // trilhas expandidas (teto MAX_OPEN)
  const [batch, setBatch] = useState(0); // janela do "ver mais trilhas"
  const rootRef = useRef(null);

  const q = norm(query);

  const tracksShown = useMemo(() => {
    const list = [];
    for (let i = 0; i < tracks.length; i++) {
      if (filter !== "all" && trackLang(i) !== filter) continue;
      if (q) {
        const match = groups[i].some((l) =>
          norm([l.title, l.uid, l.track].join(" ")).includes(q),
        );
        if (!match) continue;
      }
      list.push(i);
    }
    return list;
  }, [filter, q]);

  const matchingLessons = useMemo(() => {
    if (!q) return [];
    return lessons.filter((l) =>
      norm([l.title, l.uid, l.track].join(" ")).includes(q),
    );
  }, [q]);

  /* Trilha "atual": contém a lição em andamento ou a primeira não concluída. */
  const currentTrack = useMemo(() => {
    for (const i of tracksShown) {
      if (groups[i].some((l) => !s.done?.includes(l.id))) return i;
    }
    return tracksShown[0];
  }, [tracksShown, s.done]);

  /* Abre automaticamente a trilha atual (uma só) ao montar/trocar filtro. */
  useEffect(() => {
    if (currentTrack == null) return;
    setOpenList((prev) =>
      prev.includes(currentTrack)
        ? prev
        : [currentTrack, ...prev].slice(0, MAX_OPEN),
    );
  }, [currentTrack]);

  const toggle = (i) =>
    setOpenList((prev) =>
      prev.includes(i)
        ? prev.filter((x) => x !== i)
        : [i, ...prev].slice(0, MAX_OPEN),
    );

  const expandAll = () => {
    setOpenList(tracksShown.slice(0, MAX_OPEN));
    setBatch(0);
  };
  const more = () => {
    const next = batch + MAX_OPEN;
    setOpenList(tracksShown.slice(next, next + MAX_OPEN));
    setBatch(next);
  };
  const collapseAll = () => {
    setOpenList([]);
    setBatch(0);
  };

  useEffect(() => {
    if (rootRef.current && !motionReduced()) {
      const stop = playWhenVisible(
        rootRef.current.querySelectorAll(".path-track-head"),
        (n) => n.classList.add("is-in"),
        { threshold: 0.15 },
      );
      return stop;
    }
  }, [tracksShown]);

  /* Busca ativa: mostra as lições encontradas (lista acessível + nós). */
  if (q) {
    const found = matchingLessons;
    return (
      <div className="path-map" ref={rootRef}>
        <div className="path-summary">
          <div>
            <strong>{found.length}</strong>{" "}
            <span>
              {found.length === 1 ? "resultado" : "resultados"} em{" "}
              {tracksShown.length}{" "}
              {tracksShown.length === 1 ? "trilha" : "trilhas"}
            </span>
          </div>
        </div>
        {found.length ? (
          <ol className="path-nodes path-search">
            {found.slice(0, 40).map((l, idx) => (
              <Node
                key={l.id}
                l={l}
                state={lessonProgress(s, l, groups[l.t])}
                index={idx}
                onOpen={start}
              />
            ))}
          </ol>
        ) : (
          <div className="path-empty">
            <SearchX size={34} aria-hidden="true" />
            <p>Nada encontrado para “{query}”.</p>
            <small>Tente o título, o módulo ou o UID (ex.: DM-120).</small>
          </div>
        )}
      </div>
    );
  }

  const doneTotal = tracksShown.reduce((a, i) => a + trackDone(s, i), 0);
  const lessonTotal = tracksShown.reduce((a, i) => a + groups[i].length, 0);
  const hasMore = tracksShown.length > batch + MAX_OPEN;

  return (
    <div className="path-map" ref={rootRef}>
      <div className="path-summary">
        <div>
          <strong>{tracksShown.length}</strong>{" "}
          <span>
            {tracksShown.length === 1 ? "trilha" : "trilhas"} · {doneTotal} de{" "}
            {lessonTotal} lições concluídas
          </span>
        </div>
        <div className="path-summary-actions">
          <button className="link" onClick={expandAll}>
            <Layers size={15} aria-hidden="true" /> Expandir
          </button>
          <button className="link" onClick={collapseAll}>
            Recolher
          </button>
        </div>
      </div>

      {tracksShown.length ? (
        <div className="path-tracks">
          {tracksShown.map((i) => (
            <Track
              key={i}
              i={i}
              s={s}
              start={start}
              open={openList.includes(i)}
              onToggle={toggle}
            />
          ))}
          {hasMore && (
            <button className="link path-more" onClick={more}>
              Ver mais trilhas
            </button>
          )}
        </div>
      ) : (
        <div className="path-empty">
          <MapIcon size={34} aria-hidden="true" />
          <p>Nenhuma trilha neste filtro.</p>
          <small>Escolha Python, JavaScript ou Fundamentos acima.</small>
        </div>
      )}
    </div>
  );
}
