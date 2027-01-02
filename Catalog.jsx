import React, { useState } from "react";
import { lessons, tracks, groups, modules } from "./data";
import {
  ArrowRight,
  Search,
  BookOpen,
  CodeXml,
  List,
  Map as MapIcon,
  Copy,
  Check,
} from "lucide-react";
import TrackMap from "./Paths.jsx";
import { copyText, announce } from "./micro";
export const language = (lang) => (lang === "py" ? "Python" : "JavaScript");
const norm = (s) =>
  s
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .trim();

/* Contagem de lições concluídas por grupo de filtro (dados reais do StudyStore). */
const FILTERS = [
  ["py", "Python"],
  ["js", "JavaScript"],
  ["base", "Fundamentos"],
];
function filterCount(s, key) {
  let done = 0,
    total = 0,
    list = 0;
  for (let i = 0; i < tracks.length; i++) {
    if ((modules[i]?.lang || "base") !== key) continue;
    list++;
    total += groups[i].length;
    done += groups[i].filter((l) => s.done?.includes(l.id)).length;
  }
  return { done, total, tracks: list };
}

export function Catalog({ initial, order, mission, trackRow, lessonRow, start, s, go }) {
  const [filter, set] = useState(["py","js"].includes(initial)?initial:lessons[s.current]?.lang || "py");
  const [term, search] = useState("");
  const [view, setView] = useState("lista"); // "lista" (acessível) | "mapa" (visual)
  const query = norm(term);
  const found = query
    ? lessons.filter((l) =>
        norm([l.title, l.uid, l.track].join(" ")).includes(query),
      )
    : [];
  return (
    <section className="catalog">
      <h1>Trilhas de estudo</h1>
      <p>
        {s.done.length} de {lessons.length} lições concluídas em {tracks.length}{" "}
        trilhas
      </p>
      <button
        className="resume"
        onClick={() => (s.last ? go(s.last) : start(mission.id))}
      >
        <div>
          <small>{s.last ? "Continuar de onde parei" : "Próxima missão"}</small>
          <strong>
            {s.last?.startsWith("arquivo/")
              ? "Projeto pessoal"
              : s.last === "editor"
                ? "Editor livre"
                : s.last?.startsWith("projeto/")
                  ? "Desafio de código"
                  : lessons[Number(s.last?.split("/")[1])]?.title ||
                    mission.title}
          </strong>
        </div>
        <ArrowRight />
      </button>
      <label className="lookup">
        <Search />
        <input
          type="search"
          aria-label="Buscar lições"
          placeholder="Título, módulo ou DM-001"
          value={term}
          onChange={(e) => search(e.target.value)}
        />
      </label>
      {query ? (
        <>
          <p>
            {found.length} {found.length === 1 ? "resultado" : "resultados"} em
            todas as trilhas
          </p>
          <Pages key={query} list={found} row={lessonRow} />
        </>
      ) : (
        <>
          <div className="catalog-toolbar">
            <div
              className="actions tabs"
              role="group"
              aria-label="Filtrar trilhas"
            >
              {FILTERS.map(([key, label]) => {
                const c = filterCount(s, key);
                return (
                  <button
                    key={key}
                    aria-pressed={filter === key}
                    className={"option " + (filter === key ? "selected" : "")}
                    onClick={() => set(key)}
                  >
                    {label}
                    <span className="option-count" aria-hidden="true">
                      {c.done}/{c.total}
                    </span>
                  </button>
                );
              })}
            </div>
            <div
              className="view-switch"
              role="group"
              aria-label="Modo de visualização"
            >
              <button
                aria-pressed={view === "lista"}
                className={view === "lista" ? "selected" : ""}
                onClick={() => setView("lista")}
                title="Vista em lista"
              >
                <List size={15} aria-hidden="true" /> Lista
              </button>
              <button
                aria-pressed={view === "mapa"}
                className={view === "mapa" ? "selected" : ""}
                onClick={() => setView("mapa")}
                title="Mapa visual da trilha"
              >
                <MapIcon size={15} aria-hidden="true" /> Mapa
              </button>
            </div>
          </div>
          {view === "mapa" ? (
            <TrackMap s={s} go={go} start={start} filter={filter} query="" />
          ) : (
            <div className="list two">
              {order
                .filter((i) => (modules[i]?.lang || "base") === filter)
                .map(trackRow)}
            </div>
          )}
        </>
      )}
    </section>
  );
}

/* AGENTE 05 — Botão "Copiar" das respostas/exemplos. Feedback: o ícone troca para Check e vira
 * o estado .mi-copied (cor --ok) por 1,6 s; o toast global (aria-live) confirma a cópia. */
export function CopyCode({ text, label = "Copiar" }) {
  const [done, set] = useState(false);
  return (
    <button
      type="button"
      className={"link mi-copy" + (done ? " mi-copied" : "")}
      aria-label={done ? "Copiado" : label}
      onClick={async () => {
        const ok = await copyText(text);
        announce(ok ? "Copiado" : "Não foi possível copiar", ok ? "ok" : "err");
        if (!ok) return;
        set(true);
        setTimeout(() => set(false), 1600);
      }}
    >
      {done ? <Check /> : <Copy />}
      {done ? "Copiado" : label}
    </button>
  );
}

export function Pages({ list, row }) {
  const [limit, more] = useState(20);
  return (
    <div className="list">
      {list.slice(0, limit).map(row)}
      {list.length > limit && (
        <button className="link" onClick={() => more(limit + 20)}>
          Mostrar mais
        </button>
      )}
    </div>
  );
}
export function Challenge({ m, go }) {
  return (
    <article className="panel challenge">
      <div className="label">
        <CodeXml /> DESAFIO DO MÓDULO
      </div>
      <p>{m.lab.task}</p>
      <button className="link" onClick={() => go("desafio/" + m.trackIndex)}>
        Abrir desafio do módulo <ArrowRight />
      </button>
      <details>
        <summary>Conferir resposta</summary>
        <pre>{m.lab.expected}</pre>
        <CopyCode text={m.lab.expected} label="Copiar resposta" />
      </details>
    </article>
  );
}
export function Example({ l, go }) {
  const previous = lessons.find((p) => p.uid === l.prerequisiteUid);
  return (
    <>
      {previous && (
        <button className="link" onClick={() => go("missao/" + previous.id)}>
          Antes desta lição · {previous.uid} {previous.title}
        </button>
      )}
      <pre>{l.example.code}</pre>
      <CopyCode text={l.example.code} label="Copiar código" />
      <small>Saída do exemplo</small>
      <pre className="sample">{l.example.answer}</pre>
      <button className="primary" onClick={() => go("pratica/" + l.id)}>
        Abrir no editor <ArrowRight />
      </button>
      <p>{l.editorTask}</p>
    </>
  );
}
export function Cases({ l }) {
  return (
    <article className="panel">
      <div className="label">
        <BookOpen /> CONFERÊNCIA
      </div>
      <p>{l.why}</p>
      {l.cases.map((c, i) => (
        <details key={i}>
          <summary>Conferir programa {i + 1}</summary>
          <pre>{c.code}</pre>
          <CopyCode text={c.code} label="Copiar programa" />
          <pre className="sample">{c.answer}</pre>
        </details>
      ))}
    </article>
  );
}
