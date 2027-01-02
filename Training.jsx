import React from "react";
import {
  ArrowRight,
  ChevronRight,
  Check,
  ListChecks,
  Target,
} from "lucide-react";
import { recommend } from "./training";
import { lessons } from "./data";
import { language } from "./Catalog";
import Pixel from "./Pixel";
import "./training.css";

export default function Training({ s, plan, go, full = false, initial }) {
  const lang = ["py", "js"].includes(initial) ? initial : s.language || "py";
  const list = recommend(s, plan, lang);
  const { ex, draft, match } = list[0];
  const total = list.filter((row) => row.passed).length;
  const open = (id) => go("treino/" + lang + "/" + id);
  const allDone = total === list.length;
  return (
    <>
      {full && (
        <>
          <h1>Treino guiado</h1>
          <p>
            Escolha um exercício e complete a função no editor. Os testes
            conferem o retorno e mostram o primeiro caso que precisa de ajuste.
          </p>
          <div className="drill-tabs">
            {["py", "js"].map((l) => (
              <button
                className={"option " + (l === lang ? "selected" : "")}
                aria-pressed={l === lang}
                key={l}
                onClick={() => go("treinos/" + l)}
              >
                {language(l)}
              </button>
            ))}
          </div>
        </>
      )}
      <section className="drill-card" aria-label="Treino sugerido">
        <div className="between">
          <span className="label">
            <Target /> TREINO GUIADO
          </span>
          <small>
            {language(lang)} · {total}/{list.length}
          </small>
        </div>
        <div className="drill-main">
          <div>
            <h2>{ex.title}</h2>
            <p>
              {draft
                ? "Você tem uma solução em andamento."
                : allDone
                  ? "Você concluiu a série. Que tal revisar?"
                  : match
                    ? "Para reforçar " + lessons[match.topic].title + "."
                    : "Resolva no editor e confira os quatro testes."}
            </p>
          </div>
          <Pixel
            id={6}
            color="#83e9dc"
            size={52}
            estado={allDone ? "celebrar" : "pensar"}
          />
        </div>
        <div className="actions">
          <button className="primary" onClick={() => open(ex.id)}>
            {draft
              ? "Continuar treino"
              : allDone
                ? "Revisar treino"
                : "Treinar agora"}{" "}
            <ArrowRight />
          </button>
          {!full && (
            <button className="link" onClick={() => go("treinos/" + lang)}>
              Ver treinos <ListChecks />
            </button>
          )}
        </div>
      </section>
      {full && (
        <>
          <h2>Exercícios de {language(lang)}</h2>
          <p>
            Os rascunhos e as soluções ficam separados por linguagem. Estes
            treinos extras não alteram seu XP.
          </p>
          <div className="list two">
            {list.map((row) => (
              <button
                key={row.key}
                className="row"
                onClick={() => open(row.ex.id)}
              >
                <span className="tile">
                  {row.passed && !row.draft ? <Check /> : <Target />}
                </span>
                <span className="grow">
                  <strong>{row.ex.title}</strong>
                  <small>
                    {row.draft
                      ? "Em andamento"
                      : row.passed
                        ? "Concluído"
                        : row.match
                          ? "Recomendado"
                          : "4 testes"}
                  </small>
                </span>
                <ChevronRight />
              </button>
            ))}
          </div>
        </>
      )}
    </>
  );
}
