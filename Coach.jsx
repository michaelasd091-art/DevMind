import { IDE } from "./IDE";
import React, { useRef, useEffect, useState } from "react";
import {
  Play,
  Lightbulb,
  ChevronRight,
  ArrowRight,
  BrainCircuit,
  MessageCircleQuestion,
  Upload,
  LoaderCircle,
} from "lucide-react";
import { lessons, projects, tracks, groups, modules } from "./data";
import { ask, execute, analyzeHistory } from "./services";
export function Coach({ lesson, wrong, s, update, attempted }) {
  const [busy, wait] = useState(false);
  const [err, error] = useState("");
  const id = lesson.id;
  async function teach(action) {
    wait(true);
    error("");
    try {
      const text = await ask({ op: "guide", action, lesson, wrong });
      update({
        guidance: {
          ...s.guidance,
          [id]: { text, action, question: lesson.question },
        },
      });
    } catch {
      error("O orientador não carregou. Reabra o aplicativo.");
    } finally {
      wait(false);
    }
  }
  const note = s.guidance?.[id];
  return (
    <section className="coach panel">
      <div className="label">
        <MessageCircleQuestion /> ORIENTADOR
      </div>
      <p aria-live="polite">
        {busy
          ? "Preparando orientação…"
          : err ||
            ((!lesson.example ||
              attempted ||
              ["hint", "example", "explain"].includes(note?.action)) &&
            note?.question === lesson.question
              ? note.text
              : wrong
                ? "Quer uma pista para rever sua resposta?"
                : "Escolha como quer trabalhar esta questão.")}
      </p>
      <div className="actions">
        {[
          ["hint", wrong ? "Rever meu erro" : "Dar uma pista"],
          ["example", lesson.example ? "Rever exemplo" : "Outro exemplo"],
          ["explain", "Explicar conceito"],
          ["solve", "Ver solução"],
        ]
          .filter(([id]) => id !== "solve" || !lesson.example || attempted)
          .map(([id, title]) => (
            <button
              key={id}
              className="option"
              disabled={busy}
              onClick={() => teach(id)}
            >
              {title}
            </button>
          ))}
      </div>
    </section>
  );
}
export function Plan({ plan, s, go, start }) {
  return (
    <>
      <h1>Orientador</h1>
      <p>O que praticar agora, com base nas suas dúvidas e tentativas.</p>
      <section className="panel">
        <div className="label">
          <BrainCircuit /> PLANO DE ESTUDO
        </div>
        <p>
          Considero dúvidas dos 90 dias anteriores à importação e até seis
          tentativas por assunto dos últimos 30 dias. Dois acertos seguidos
          retiram o tema desta lista.
        </p>
        {plan.length === 0 && (
          <p>
            Sem sinais recentes suficientes. Resolva uma missão ou importe suas
            conversas para encontrar pontos de revisão.
          </p>
        )}
        <div className="list">
          {plan.map(({ topic, recent, errors }) => (
            <button key={topic} className="row" onClick={() => start(topic)}>
              <div className="grow">
                <strong>{lessons[topic].title}</strong>
                <small>Indícios nas conversas • {recent}</small>
                <small>Erros no app • {errors}</small>
              </div>
              <ChevronRight />
            </button>
          ))}
        </div>
        <button className="link" onClick={() => go("perfil")}>
          <Upload />
          {s.profile ? "Ver análise do histórico" : "Importar conversas"}
        </button>
      </section>
      <h2>Praticar com código</h2>
      <p>Teste suas ideias e receba ajuda com os erros.</p>
      <button className="primary" onClick={() => go("editor")}>
        Abrir editor <ArrowRight />
      </button>
    </>
  );
}
export function HistoryImport({ s, update }) {
  const [msg, set] = useState("");
  const [busy, wait] = useState(false);
  async function analyze(file) {
    if (!file) return;
    wait(true);
    set("Abrindo o arquivo…");
    try {
      const profile = await analyzeHistory(file, (n) =>
        set(n + " mensagens lidas…"),
      );
      const scores = tracks.map((_, i) =>
        modules[i]
          ? 0
          : groups[i].reduce((a, l) => a + (profile.topics[l.id] || 0), 0),
      );
      update({ profile, scores });
      set("Análise concluída. Veja o plano no Orientador.");
    } catch (e) {
      set(
        "Não consegui ler o histórico. Selecione o JSON de conversas extraído do ZIP, com as mensagens do ChatGPT.",
      );
    } finally {
      wait(false);
    }
  }
  return (
    <article className="panel">
      <h2>DNA de aprendizado</h2>
      <p>
        Selecione conversations.json ou conversas.json. Só leio suas mensagens.
        Procuro termos de estudo e sinais de dificuldade, como “não entendi” ou
        “deu erro”. Salvo contagens e datas neste aparelho. A estimativa pode
        errar.
      </p>
      <label className="upload">
        <Upload />
        Importar histórico
        <input
          disabled={busy}
          aria-label="Histórico"
          type="file"
          accept=".json,application/json"
          onChange={(e) => {
            analyze(e.target.files[0]);
            e.target.value = "";
          }}
        />
      </label>
      <p role="status">{msg}</p>
      {s.profile && (
        <>
          <h3>{s.profile.count} mensagens analisadas</h3>
          <p>
            Por lição, veja menções, possíveis dúvidas e quantas dessas dúvidas
            são recentes.
          </p>
          {lessons
            .filter((l) => !l.example && s.profile.topics?.[l.id])
            .map(({ id, title }) => (
              <div className="reading" key={id}>
                <strong>{title}</strong>
                <small>
                  {s.profile.topics[id]} menções ·{" "}
                  {s.profile.signals?.[id] ?? 0} dúvidas ·{" "}
                  {s.profile.recent?.[id] ?? 0} recentes
                </small>
              </div>
            ))}
          <div className="actions">
            <button
              className="link"
              onClick={() => (location.hash = "orientador")}
            >
              Ver plano <ArrowRight />
            </button>
            <button
              className="link"
              onClick={() => {
                update({ profile: null, scores: [] });
                set("Análise removida.");
              }}
            >
              Remover análise
            </button>
          </div>
        </>
      )}
    </article>
  );
}
const hints = [
  "Inicie total = 0. Percorra a lista com for n in numeros: e some cada n antes de retornar total.",
  "Crie uma lista vazia. Use append para adicionar ações e pop para desfazer quando houver itens.",
  "Use inicio e fim. Calcule meio = (inicio + fim) // 2 e reduza o intervalo até localizar o alvo ou esgotar a lista.",
];
export function Editor({ s, idx, update, result, file, status }) {
  const free = idx == null;
  const drill = Boolean(file?.tests),
    graded = drill || !free;
  const [title, desc, params, projectTests, hint] = projects[idx] || [
    "Editor livre",
    "Execute trechos de Python ou JavaScript. Use print() ou console.log() para ver a saída. A primeira execução do Python pode levar alguns segundos.",
    "",
    [],
  ];
  const tests = file?.tests ?? projectTests;
  const active = useRef();
  const [focus, setFocus] = useState(false);
  useEffect(() => () => active.current?.abort(), []);
  function cancel() {
    active.current?.abort();
  }
  const [busy, wait] = useState(false),
    [error, fail] = useState("");
  const lang = file?.lang || s.language || "py",
    py = lang === "py";
  const key = file?.key || (free ? "livre" : idx) + "-" + lang;
  const rows = s.console?.[key] || [];
  const code =
    s.code[key] ??
    (!py && !free ? s.code[idx] : undefined) ??
    file?.initial ??
    (free
      ? py
        ? "for i in range(3):\n    print(i)"
        : "for (let i = 0; i < 3; i++) {\n  console.log(i);\n}"
      : py
        ? "def resolver(" +
          params +
          "):\n    # Escreva sua solução aqui\n    return None"
        : "function resolver(" +
          params +
          ") {\n  // Escreva sua solução aqui\n  return undefined;\n}");
  function edit(v) {
    update({
      code: { ...s.code, [key]: v },
      console: { ...s.console, [key]: [] },
    });
  }
  async function test() {
    if (active.current) return;
    active.current = new AbortController();
    wait(true);
    fail("");
    try {
      const items = await execute(
        code,
        lang,
        tests,
        idx,
        active.current.signal,
      );
      const ok =
        items.length === (graded ? tests.length : 1) &&
        items.every((i) => i.ok);
      update((s) => ({
        ...(ok && s.code[key] == null && !s.removed.includes(key)
          ? { code: { ...s.code, [key]: code } }
          : {}),
        console: { ...s.console, [key]: items },
        ...(ok ? { working: { ...s.working, [key]: code } } : {}),
      }));
      if (!free) result(idx, ok, true, lang);
      else {
        const err = items[0].error || "";
        const topic =
          file?.topic ??
          (/IndexError/.test(err)
            ? 5
            : /Recursion/.test(err)
              ? 2
              : /interrupted|demorou/.test(err) || /\b(for|while)\b/.test(code)
                ? 8
                : /\b(if|else|elif)\b/.test(code) || /ZeroDivision/.test(err)
                  ? 7
                  : 6);
        update((s) => ({
          practice: [
            ...(s.practice || []),
            {
              event: crypto.randomUUID(),
              at: Date.now() / 1000,
              topic,
              ok,
              lang,
            },
          ].slice(-100),
        }));
      }
    } catch (e) {
      if (e.name === "AbortError") {
        fail("Execução interrompida. Seu código foi mantido.");
        return;
      }

      fail(
        "Falha ao carregar o interpretador. Verifique se o Android System WebView está atualizado.",
      );
    } finally {
      active.current = null;
      wait(false);
    }
  }
  const ok =
    rows.length === (graded ? tests.length : 1) && rows.every((r) => r.ok);
  return (
    <div className={"workbench " + (focus ? "zen" : "")}>
      {!focus && (
        <>
          <h1>{file?.title || title}</h1>
          {file && (
            <>
              <p>{file.task}</p>
              {drill && (
                <p>
                  Complete <code>resolver(x)</code> e use <code>return</code>.
                </p>
              )}
              {drill && (
                <div className="drill-tests">
                  <details>
                    <summary>Exemplo e pista</summary>
                    <p>
                      <code>
                        {"resolver(" +
                          JSON.stringify(tests[0][0]) +
                          ") → " +
                          JSON.stringify(tests[0][1])}
                      </code>
                    </p>
                    <p>{file.hint}</p>
                    {file.related && (
                      <button
                        className="link"
                        onClick={() =>
                          (location.hash = "missao/" + file.related.id)
                        }
                      >
                        Estudar {file.related.uid} · {file.related.title}
                      </button>
                    )}
                  </details>
                </div>
              )}
              {file.initial && !drill && (
                <details>
                  <summary>Comparar com o exemplo original</summary>
                  <pre>{file.initial}</pre>
                </details>
              )}
            </>
          )}
          {!free && <p>{desc}</p>}
        </>
      )}
      <div className="panel coding">
        <div className="between">
          <div className="actions">
            {[
              ["py", "Python"],
              ["js", "JavaScript"],
            ]
              .filter(([v]) => !file || file.lang === v)
              .map(([value, label]) => (
                <button
                  key={value}
                  className={"option " + (value === lang ? "selected" : "")}
                  disabled={busy}
                  onClick={() => {
                    fail("");
                    update({ language: value });
                  }}
                >
                  {label}
                </button>
              ))}
          </div>
          <small>
            {free ? status : s.solved.includes(idx) ? "Concluído" : "+200 XP"}
          </small>
        </div>
        <IDE
          key={key}
          code={code}
          lang={lang}
          busy={busy}
          onEdit={edit}
          onRun={test}
          focus={focus}
          toggleFocus={() => setFocus((v) => !v)}
          last={s.working?.[key]}
          problem={rows.find((row) => row.error)}
        />
        <div className="actions">
          <small
            className={busy ? "mi-loading" : ""}
            role={busy ? "status" : undefined}
          >
            {busy && <LoaderCircle />}
            {busy ? "Executando…" : py ? "Python 3 · local" : "QuickJS · local"}
          </small>
          <div className="run">
            {busy ? (
              <button className="option" aria-busy="true" onClick={cancel}>
                Interromper
              </button>
            ) : (
              <button className="primary" onClick={test}>
                <Play />
                {graded ? "Executar testes" : "Executar código"}
              </button>
            )}
          </div>
        </div>
        {error && (
          <p className="error m-in" role="alert">
            {error}
          </p>
        )}
        {rows.length > 0 && (
          <div
            key={rows.length + "-" + ok}
            role="status"
            className="output m-in"
          >
            <h3>
              {ok
                ? drill
                  ? "Treino concluído!"
                  : free
                    ? "Saída"
                    : "Projeto concluído!"
                : "Vamos corrigir"}
              {graded &&
                " · " +
                  rows.filter((r) => r.ok).length +
                  "/" +
                  tests.length +
                  " testes"}
            </h3>
            {rows.map((r, i) => (
              <div key={i}>
                <p className={r.ok ? "success" : "error"}>
                  <code>
                    {r.line ? "Linha " + r.line + " • " : ""}
                    {r.error ||
                      (!graded
                        ? r.actual
                        : r.call +
                          " → " +
                          r.actual +
                          (r.ok ? " ✓" : " • Esperado: " + r.expected))}
                  </code>
                </p>
                {r.tip && <p>{r.tip}</p>}
              </div>
            ))}
            {!ok && drill && <p>{file.hint}</p>}
            {!ok && graded && (
              <p>
                Compare o primeiro caso que falhou com o retorno da sua função.
                Use{" "}
                {py
                  ? "return em vez de só imprimir com print()."
                  : "return para devolver o resultado."}
              </p>
            )}
          </div>
        )}
      </div>
      {!focus && (
        <details className="panel">
          <summary>Como usar a IDE</summary>
          {free && <p>{desc}</p>}
          <p>
            {py
              ? "Depois de def, if ou for, termine o cabeçalho com dois-pontos e pressione Enter. A próxima linha começa com quatro espaços."
              : "Pressione Enter entre as chaves para criar uma linha com dois espaços de recuo."}
          </p>
          <p>
            Toque em Sugerir para inserir um exemplo ou completar um nome. Use a
            lupa para buscar e substituir, e o relógio para recuperar a última
            versão que passou nos testes ou rodou sem erro. Desfazer reverte a
            recuperação.
          </p>
          <p>
            Com teclado físico, use Ctrl + Enter para executar, Ctrl + Espaço
            para sugestões e Ctrl + / para comentar.
          </p>
        </details>
      )}
      {!free && !focus && (
        <article className="panel">
          <div className="label">
            <Lightbulb /> ORIENTADOR
          </div>
          <p>{py ? hints[idx] : hint}</p>
          <button
            className="link"
            onClick={() => (location.hash = "missao/" + [5, 3, 0][idx])}
          >
            Revisar conceito <ArrowRight />
          </button>
        </article>
      )}
    </div>
  );
}
