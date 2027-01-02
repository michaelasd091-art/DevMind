import React from "react";
import { Layers, CheckCircle2 } from "lucide-react";
import Pixel from "../sprites.jsx";
import { tracks, projects } from "../content.js";

export default function Tracks() {
  return (
    <section className="section" id="trilhas" aria-labelledby="trilhas-title">
      <div className="wrap">
        <div className="section-head reveal">
          <p className="eyebrow">
            <Layers size={15} aria-hidden="true" />
            Trilhas de estudo
          </p>
          <h2 id="trilhas-title">Seis trilhas, dezoito lições e nada de enrolação</h2>
          <p>
            Cada trilha tem três lições curtas, com duas variações de pergunta e
            três alternativas por questão. Acertos e erros alimentam a revisão
            espaçada: mesmo dia e depois 1, 3, 7, 14 e 30 dias.
          </p>
        </div>

        <div className="tracks">
          {tracks.map((t, i) => (
            <article
              className="track reveal"
              key={t.name}
              style={{ "--tc": t.color, "--rd": (i % 3) * 80 + "ms" }}
            >
              <div className="track-top">
                <div className="track-sprite" aria-hidden="true">
                  <Pixel id={i} color={t.color} size={34} />
                </div>
                <span className="track-n">0{i + 1}</span>
              </div>
              <h3>{t.name}</h3>
              <p className="track-tag">{t.lessons} lições</p>
              <p className="track-desc">{t.desc}</p>
              <ul className="track-list">
                {t.topics.map((topic) => (
                  <li key={topic}>{topic}</li>
                ))}
              </ul>
            </article>
          ))}
        </div>

        <div className="section-head reveal" style={{ marginTop: 64 }}>
          <p className="eyebrow">
            <CheckCircle2 size={15} aria-hidden="true" />
            Projetos com testes
          </p>
          <h2 id="projetos-title" style={{ fontSize: "clamp(26px, 3.4vw, 36px)", marginTop: 12 }}>
            Três projetos para colocar a mão na massa
          </h2>
        </div>

        <div className="steps" aria-label="Projetos">
          {projects.map((p, i) => (
            <article
              className="step reveal"
              key={p.name}
              style={{ "--rd": i * 90 + "ms" }}
            >
              <div className="step-n">{String(p.tests).padStart(2, "0")} testes</div>
              <h3 style={{ marginTop: 14 }}>{p.name}</h3>
              <p>{p.desc}</p>
              <p style={{ marginTop: 12, fontSize: 13, color: "var(--brand-soft)", fontWeight: 560 }}>
                {p.lang}
              </p>
            </article>
          ))}
        </div>

        <p className="lead reveal" style={{ marginTop: 26, fontSize: 14.5, color: "var(--muted)" }}>
          Os testes conferem exemplos de saída — são um guia, não uma prova de
          que a solução está correta para todos os casos.
        </p>
      </div>
    </section>
  );
}
