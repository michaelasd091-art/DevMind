import React, { useState as state, useEffect } from "react";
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
  Clock,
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
} from "lucide-react";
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
import { animateIn, pulse } from "./motion.js";
const nav = [
  ["Início", House],
  ["Trilhas", Layers],
  ["Laboratório", FlaskConical],
  ["Projetos", FolderCode],
  ["Revisões", History],
  ["Orientador", BrainCircuit],
];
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
      route(location.hash.slice(1) || "inicio");
      toggle(false);
      scrollTo(0, 0);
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
    return (
      <>
        <div className="between greeting">
          <div>
            <h1>
              Olá, {s.name}! <span className="hand">👋</span>
            </h1>
            <p>
              {s.done.length
                ? "Vamos continuar de onde você parou?"
                : "Tudo pronto para aprender algo novo hoje?"}
            </p>
          </div>
          <span className="date">
            <CalendarDays />
            {dateStr()}
          </span>
        </div>
        <section className="hero">
          <div className="label">
            <Target /> MISSÃO DO DIA
          </div>
          <h2>{mission.title}</h2>
          <p>{mission.desc}</p>
          <div className="meta">
            <span>
              <Clock />
              15 min
            </span>
            <span>
              <ChartNoAxesColumn />
              {mission.level ||
                ([0, 3, 6, 9, 12, 15].includes(mission.id)
                  ? "Fácil"
                  : "Intermediário")}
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
        <div className="grid">
          <section>
            <div className="between sectionhead">
              <h2>Trilhas de estudo</h2>
              <button className="link" onClick={() => go("trilhas")}>
                Ver todas <ArrowRight />
              </button>
            </div>
            <div className="list">{order.slice(0, 3).map(trackRow)}</div>
          </section>
          {progress()}
        </div>
      </>
    );
  }
  function content() {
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
          <Plan {...{ plan, s, go, start }} />
        </>
      );
    if (path === "editor")
      return (
        <>
          {back("projetos", "Projetos")}
          <Editor {...{ s, update, result, status }} />
        </>
      );
    if (path === "trilhas")
      return (
        <Catalog {...{ order, mission, trackRow, lessonRow, start, s, go }} />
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
          {back("projetos", "Projetos")}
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
  const active =
    path === "missao" || path === "trilha"
      ? "trilhas"
      : path === "projeto"
        ? "projetos"
        : path;
  return (
    <>
      <header>
        <div className="wrap bar">
          <button className="brand" onClick={() => go("inicio")}>
            <Pixel id={7} color="#ab8aff" size={37} />
            DevMind
          </button>
          <nav className={menu ? "open" : ""}>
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
                  onClick={() => go(slug)}
                >
                  <Icon />
                  {name}
                  {i === 4 && due.length > 0 && <b>{due.length}</b>}
                </button>
              );
            })}
          </nav>
          <div className="tools">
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
      <main className={"wrap " + (path === "inicio" ? "" : "inner")}>
        {blocked && (
          <p>O armazenamento está indisponível. O progresso será temporário.</p>
        )}
        {store.id !== "guest" && (
          <button className="sync" onClick={() => go("perfil")}>
            {status} · Conta
          </button>
        )}
        {content()}
      </main>
      <div className="dock">
        {[
          ["inicio", "Início", House],
          ["trilhas", "Trilhas", Layers],
          ["editor", "Editor", CodeXml],
          ["orientador", "Orientador", BrainCircuit],
          ["perfil", "Perfil", SettingsIcon],
        ].map(([slug, title, Icon]) => (
          <button
            key={slug}
            className={slug === active ? "chosen" : ""}
            onClick={() => go(slug)}
          >
            <Icon />
            {title}
          </button>
        ))}
      </div>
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
function Lesson({ lesson, result, go, done, next, start, s, update }) {
  const [l] = state(lesson);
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
    [hint, help] = state(Math.min(saved.hint || 0, 3)),
    [feedback, show] = state(null);
  const order = saved.order,
    [tried, mark] = state(Boolean(saved.tried)),
    attempted = tried || feedback !== null;
  const [stage, setStage] = state("conceito");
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
          [l.id]: { variant, order, choice, hint, tried },
        },
      }));
  }, [choice, hint, tried]);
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
                className="link more-toggle"
                aria-expanded={more}
                onClick={() => toggleMore(!more)}
              >
                {more ? "Entendi, fechar" : "Quer entender mais?"}{" "}
                <ChevronDown className={more ? "flip" : ""} />
              </button>
              {more && (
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
                disabled={hint >= 3}
                onClick={() => help(hint + 1)}
              >
                <Lightbulb />
                {hintBtn[0]}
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
                {feedback && !done && (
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
      <p>Seus dados ficam salvos neste aparelho.</p>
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
      <Account />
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
