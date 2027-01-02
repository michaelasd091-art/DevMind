import React from "react";
import {
  Code2,
  IndentIncrease,
  Braces,
  Lightbulb,
  History,
  Maximize2,
  AlertTriangle,
} from "lucide-react";

const FEATURES = [
  {
    icon: IndentIncrease,
    title: "Recuo automático",
    text: "4 espaços no Python, 2 no JavaScript. Pressione Enter e a próxima linha já vem alinhada.",
  },
  {
    icon: Braces,
    title: "Fechamento de pares",
    text: "Parênteses, colchetes, chaves e aspas se fecham sozinhos — e uma barra de símbolos fica sempre à mão.",
  },
  {
    icon: Lightbulb,
    title: "Sugestões de código",
    text: "Modelos prontos de def, for, if, print e console.log que você insere com um toque.",
  },
  {
    icon: AlertTriangle,
    title: "Diagnóstico em tempo real",
    text: "O editor aponta o erro e, em casos simples, sugere a correção — como inserir os dois-pontos que faltaram.",
  },
  {
    icon: History,
    title: "Histórico da sua solução",
    text: "Desfazer, refazer e restaurar a última versão aprovada quando a experiência deu certo.",
  },
  {
    icon: Maximize2,
    title: "Modo foco e execução rápida",
    text: "Amplie o editor para escrever sem distração e execute com um toque (ou Ctrl+Enter).",
  },
];

export default function Ide() {
  return (
    <section className="section" id="ide" aria-labelledby="ide-title">
      <div className="wrap">
        <div className="section-head reveal">
          <p className="eyebrow">
            <Code2 size={15} aria-hidden="true" />
            Editor de código
          </p>
          <h2 id="ide-title">Uma IDE de verdade, cabendo na palma da mão</h2>
          <p>
            O editor é construído com CodeMirror 6 e roda dentro do aparelho.
            Escreva, execute e corrija sem sair do app — e sem internet.
          </p>
        </div>

        <div className="ide-grid">
          <div className="shot-frame reveal">
            <img
              src="img/shot-editor.png"
              alt="Tela do editor do DevMind em Python: a função quadrados(n) retorna uma lista com compreensão de lista e print(quadrados(5)); abaixo, o botão Executar código e o texto Python 3 · local."
              width="780"
              height="1688"
              loading="lazy"
              decoding="async"
            />
            <p className="shot-caption">Editor real do app · Python 3 · local</p>
          </div>

          <div>
            <div className="feature-list">
              {FEATURES.map((f, i) => (
                <div key={f.title} className="feature reveal" style={{ "--rd": i * 50 + "ms" }}>
                  <div className="feature-ico" aria-hidden="true">
                    <f.icon size={20} />
                  </div>
                  <div>
                    <h3>{f.title}</h3>
                    <p>{f.text}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="engine-row reveal">
              <span className="engine-pill">
                <i className="led" style={{ background: "#ffce69" }} aria-hidden="true" />
                Python 3 · Pyodide 0.27.7
              </span>
              <span className="engine-pill">
                <i className="led" style={{ background: "#50dcca" }} aria-hidden="true" />
                JavaScript · QuickJS
              </span>
              <span className="engine-pill">
                <GalleryIcon />
                QuickJS · limites: 8 MB, 300 ms
              </span>
            </div>

            <p className="lead reveal" style={{ marginTop: 18, fontSize: 14.5, color: "var(--muted)" }}>
              O editor roda trechos curtos e síncronos, com tempo limite de 30 segundos
              por execução. Sem pacotes externos, stdin, DOM ou acesso à rede — e a
              primeira execução do Python pode levar um tempo para carregar o motor.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

function GalleryIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </svg>
  );
}
