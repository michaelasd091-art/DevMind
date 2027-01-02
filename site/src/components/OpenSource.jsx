import React from "react";
import { Code2, Scale } from "lucide-react";
import GithubIcon from "./GithubIcon.jsx";
import { SITE } from "../content.js";

export default function OpenSource() {
  return (
    <section className="section" id="codigo-aberto" aria-labelledby="aberto-title">
      <div className="wrap">
        <div className="open reveal">
          <div>
            <h2 id="aberto-title">Código aberto, do jeito que deve ser</h2>
            <p>
              O DevMind é software livre sob a licença ISC. Leia o código,
              sugira melhorias ou relate um problema no GitHub — com um exemplo
              curto e, de preferência, um teste.
            </p>
            <span className="license">
              <Scale size={14} aria-hidden="true" />
              Licença {SITE.license} · {SITE.repo.replace("https://", "")}
            </span>
          </div>
          <div className="open-ctas">
            <a
              className="btn btn-ghost btn-lg"
              href={SITE.repo}
              target="_blank"
              rel="noopener noreferrer"
            >
              <GithubIcon size={19} aria-hidden="true" />
              Repositório
            </a>
            <a
              className="btn btn-ghost btn-lg"
              href={`${SITE.repo}/blob/main/docs/GUIA.md`}
              target="_blank"
              rel="noopener noreferrer"
            >
              <Code2 size={19} aria-hidden="true" />
              Guia do projeto
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
