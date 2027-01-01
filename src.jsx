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
  Upload,
  Pencil,
  Menu,
  X,
  BookOpen,
  CodeXml,
} from "lucide-react";
import "@fontsource-variable/inter";
import "@fontsource-variable/space-grotesk";
import "./style.css";
import { tracks, lessons, projects, lessonFor } from "./data";
import Pixel from "./Pixel";
const nav = [
  ["Início", House],
  ["Trilhas", Layers],
  ["Laboratório", FlaskConical],
  ["Projetos", FolderCode],
  ["Revisões", History],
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
const blank = {
  name: "dev",
  goal: 4,
  done: [],
  solved: [],
  attempts: [],
  scores: [],
  code: {},
  reviews: {},
  current: null,
};
function read() {
  try {
    return JSON.parse(localStorage.getItem(key)) || blank;
  } catch {
    return blank;
  }
}
function App() {
  const [s, set] = state(read),
    [page, route] = state(location.hash.slice(1) || "inicio"),
    [menu, toggle] = state(false),
    [blocked, warn] = state(false);
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(s));
    } catch {
      warn(true);
    }
  }, [s]);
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
    set((prev) => ({ ...prev, ...obj }));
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
    .flatMap((i) => lessons.slice(i * 3, i * 3 + 3))
    .filter((l) => !s.done.includes(l.id));
  const mission = lessons[s.current] || due[0] || pending[0] || lessons[0];
  function start(id) {
    update({ current: id });
    go("missao/" + id);
  }
  function result(id, ok, project = false) {
    const log = { date: today(), id, project, ok };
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
    update(data);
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
      n = s.done.filter((j) => Math.floor(j / 3) == i).length;
    return (
      <button
        key={i}
        className="row"
        style={{ "--accent": color }}
        onClick={() => go("trilha/" + i)}
      >
        <span className="tile">
          <Pixel id={i} color={color} size={29} />
        </span>
        <div className="grow">
          <div className="between">
            <strong>{title}</strong>
            <small>{n}/3 lições</small>
          </div>
          <meter max={3} value={n} />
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
          <strong>{l.title}</strong>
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
              {mission.id % 3 === 0 ? "Fácil" : "Intermediário"}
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
    if (path === "trilhas")
      return (
        <>
          <h1>Trilhas de estudo</h1>
          <p>Escolha um tema para explorar suas três lições.</p>
          <div className="list two">{order.map(trackRow)}</div>
        </>
      );
    if (path === "trilha" && tracks[idx])
      return (
        <>
          {back("trilhas", "Todas as trilhas")}
          <h1>{tracks[idx][0]}</h1>
          <p>Resolva cada missão para ganhar 100 XP e agendar sua revisão.</p>
          <div className="list">
            {lessons.filter((l) => l.t === idx).map(lessonRow)}
          </div>
          <button className="link" onClick={() => go("laboratorio")}>
            Explorar o laboratório <ArrowRight />
          </button>
        </>
      );
    if (path === "missao" && lessons[idx])
      return (
        <>
          {back("trilha/" + lessons[idx].t, lessons[idx].track)}
          <Lesson
            key={idx}
            lesson={lessonFor(idx, s.reviews[idx]?.variant)}
            {...{ result, go }}
            done={s.done.includes(idx)}
            next={pending.find((l) => l.id !== idx)}
            start={start}
          />
        </>
      );
    if (path === "laboratorio") return <Lab />;
    if (path === "projetos")
      return (
        <>
          <h1>Projetos</h1>
          <p>
            Escreva funções em JavaScript e passe nos testes para ganhar 200 XP
            por projeto.
          </p>
          <div className="list">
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
                      : s.code[i]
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
          <Editor key={idx} {...{ s, idx, update, result }} />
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
              due.map(lessonRow)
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
            {lessons
              .filter((l) => s.reviews[l.id]?.next > Date.now())
              .sort((a, b) => s.reviews[a.id].next - s.reviews[b.id].next)
              .map(lessonRow)}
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
            {xp} XP no total • {s.done.length}/18 lições • {s.solved.length}/3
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
              aria-label="Menu"
              onClick={() => toggle(!menu)}
            >
              {menu ? <X /> : <Menu />}
            </button>
          </div>
        </div>
      </header>
      <main className={"wrap " + (path === "inicio" ? "" : "inner")}>
        {blocked && (
          <p>O navegador bloqueou o salvamento. O progresso será temporário.</p>
        )}
        {content()}
      </main>
    </>
  );
}
function Lesson({ lesson, result, go, done, next, start }) {
  const [l] = state(lesson);
  const [choice, pick] = state(null),
    [feedback, show] = state(null),
    [hint, help] = state(0);
  const [order] = state(() => [0, 1, 2].sort(() => Math.random() - 0.5));
  const hints = [
    "Qual parte do enunciado determina o resultado?",
    l.hint,
    l.info,
    "Elimine esta alternativa: " + l.options[2],
    l.options[0] + ". " + l.why,
  ];
  return (
    <>
      <h1>{l.title}</h1>
      <p>{l.desc}</p>
      <article className="panel">
        <div className="label">
          <BookOpen /> CONCEITO
        </div>
        <p>{l.info}</p>
        {[0, 3, 5].includes(l.id) && (
          <button
            className="link"
            onClick={() =>
              go("laboratorio/" + (l.id === 3 ? 2 : l.id === 5 ? 1 : 0))
            }
          >
            <FlaskConical /> Visualizar no laboratório
          </button>
        )}
      </article>
      <article className="panel">
        <h3>{l.question}</h3>
        <div className="list">
          {order.map((i) => (
            <button
              disabled={feedback === true}
              className={"option " + (choice === i ? "selected" : "")}
              key={i}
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
          <p>
            Ajuda {hint}/5 • {hints[hint - 1]}
          </p>
        )}
        {feedback !== null && (
          <p role="status" className={feedback ? "success" : "error"}>
            {feedback
              ? (done ? "Acertou! " : "Acertou! +100 XP. ") +
                l.why +
                " Revisão agendada."
              : "Ainda não. " + l.hint}
          </p>
        )}
        <div className="actions">
          {feedback === true ? (
            <>
              <button
                className="primary"
                onClick={() => (next ? start(next.id) : go("projetos"))}
              >
                {next ? "Próxima missão" : "Ver projetos"} <ArrowRight />
              </button>
              <button className="link" onClick={() => go("inicio")}>
                Voltar ao início
              </button>
            </>
          ) : (
            <>
              <button
                className="primary"
                disabled={choice === null || feedback === false}
                onClick={() => {
                  result(l.id, !choice);
                  show(!choice);
                }}
              >
                Verificar resposta
              </button>
              <button
                className="link"
                disabled={hint === 5}
                onClick={() => help(hint + 1)}
              >
                <Lightbulb />
                Modo Sócrates • {hint}/5
              </button>
            </>
          )}
        </div>
      </article>
    </>
  );
}
function Profile({ s, update, go }) {
  const [msg, set] = state("");
  async function analyze(file) {
    if (!file) return;
    try {
      set("Analisando…");
      const json = JSON.parse(await file.text());
      if (!Array.isArray(json)) throw Error();
      const scores = tracks.map(() => 0);
      let count = 0;
      for (const chat of json)
        for (const node of Object.values(chat.mapping || {})) {
          const m = node?.message;
          if (m?.author?.role !== "user" || !Array.isArray(m.content?.parts))
            continue;
          const text = m.content.parts
            .filter((v) => typeof v === "string")
            .join(" ")
            .toLowerCase();
          count++;
          tracks.forEach((t, i) => {
            if (t[2].split("|").some((k) => text.includes(k))) scores[i]++;
          });
        }
      if (!count) throw Error();
      update({ scores, current: null });
      set(
        count +
          (count === 1 ? " mensagem analisada. " : " mensagens analisadas. ") +
          (scores.some(Boolean)
            ? "Suas trilhas foram reordenadas."
            : "Nenhum tema identificado."),
      );
    } catch {
      set(
        "Não foi possível ler o histórico. Selecione o arquivo conversations.json extraído da exportação do ChatGPT.",
      );
    }
  }
  return (
    <>
      <h1>Meu perfil</h1>
      <p>Seus dados ficam salvos neste navegador.</p>
      <form
        className="panel"
        onSubmit={(e) => {
          e.preventDefault();
          update({
            name: e.target.nickname.value.trim() || "dev",
            goal: +e.target.goal.value,
          });
          go("inicio");
        }}
      >
        <label>
          Como quer ser chamado?
          <input name="nickname" maxLength="24" defaultValue={s.name} />
        </label>
        <label>
          Meta semanal
          <select name="goal" defaultValue={s.goal}>
            {[1, 2, 3, 4, 5, 6, 7].map((d) => (
              <option key={d} value={d}>
                {d} {d === 1 ? "dia" : "dias"} com pelo menos um acerto
              </option>
            ))}
          </select>
        </label>
        <button className="primary">Salvar perfil</button>
      </form>
      <article className="panel">
        <h2>DNA de aprendizado</h2>
        <p>
          Importe o arquivo conversations.json da sua exportação do ChatGPT. O
          DevMind conta mensagens suas com palavras-chave de cada trilha para
          priorizar seus interesses. A análise ocorre no navegador e só as
          contagens são salvas.
        </p>
        <label className="upload">
          <Upload />
          Importar histórico
          <input
            type="file"
            accept=".json"
            onChange={(e) => analyze(e.target.files[0])}
          />
        </label>
        <p role="status">{msg}</p>
        {s.scores.length > 0 && (
          <>
            {s.scores.map((n, i) => (
              <p key={i}>
                {tracks[i][0]} • {n}
              </p>
            ))}
            <button
              className="link"
              onClick={() => {
                update({ scores: [] });
                set("Contagens removidas.");
              }}
            >
              Remover análise
            </button>
          </>
        )}
      </article>
    </>
  );
}
function Editor({ s, idx, update, result }) {
  const [title, desc, params, tests, hint] = projects[idx];
  const [rows, show] = state([]),
    [busy, wait] = state(false),
    [error, fail] = state("");
  const code =
    s.code[idx] ??
    "function resolver(" +
      params +
      ") {\n  // Escreva sua solução aqui\n  return undefined;\n}";
  function edit(v) {
    show([]);
    update({ code: { ...s.code, [idx]: v } });
  }
  async function test() {
    wait(true);
    fail("");
    try {
      const { run } = await import("./runner");
      const items = await run(code, tests, idx === 2);
      show(items);
      result(
        idx,
        items.every((i) => i.ok),
        true,
      );
    } catch (e) {
      fail(
        "Não foi possível iniciar o ambiente JavaScript. Tente recarregar a página.",
      );
    } finally {
      wait(false);
    }
  }
  return (
    <>
      <h1>{title}</h1>
      <p>{desc}</p>
      <div className="panel">
        <div className="between">
          <span className="label">
            <CodeXml /> JAVASCRIPT
          </span>
          <small>{s.solved.includes(idx) ? "Concluído" : "+200 XP"}</small>
        </div>
        <textarea
          disabled={busy}
          aria-label="Código"
          value={code}
          spellCheck="false"
          onChange={(e) => edit(e.target.value)}
        />
        <div className="actions">
          <button className="primary" onClick={test} disabled={busy}>
            <Play />
            {busy ? "Testando…" : "Executar testes"}
          </button>
          <details>
            <summary>Dica</summary>
            <p>{hint}</p>
          </details>
        </div>
        {error && <p>{error}</p>}
        {rows.length > 0 && (
          <div role="status">
            <hr />
            <h3>
              {rows.every((i) => i.ok)
                ? "Projeto concluído!"
                : "Revise sua função"}
            </h3>
            {rows.map((row, i) => (
              <p className={row.ok ? "success" : "error"} key={i}>
                <code>
                  {row.call} → {row.error || row.actual}
                </code>{" "}
                {row.ok ? "✓" : row.error ? "" : "• Esperado: " + row.expected}
              </p>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
function Lab() {
  const [mode, change] = state(Number(location.hash.split("/")[1]) || 0),
    [pos, step] = state(0),
    [target, set] = state(16),
    [stack, push] = state([3, 8]),
    [value, input] = state(5),
    [message, log] = state("O último item está no topo.");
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
createRoot(document.querySelector("#root")).render(<App />);
