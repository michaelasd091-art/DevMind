import React from "react";
import { Download, WifiOff, ShieldCheck, Flame, Check } from "lucide-react";
import GithubIcon from "./GithubIcon.jsx";
import { SITE } from "../content.js";

/* Janela de código do herói: mostra Python real, com sintaxe colorida. */
function CodeWindow() {
  return (
    <div className="window">
      <div className="window-bar" aria-hidden="true">
        <span className="window-dots" aria-hidden="true">
          <i /><i /><i />
        </span>
        <span className="window-title">principal.py</span>
        <span className="window-tabs" aria-hidden="true">
          <span className="window-tab active">Python</span>
          <span className="window-tab">JavaScript</span>
        </span>
      </div>
      <div
        className="code"
        role="img"
        aria-label="Editor do DevMind com um código Python que define a função dobro e imprime 42"
      >
        <div className="code-line"><span className="code-ln">1</span><span className="code-src"><span className="c-kw">def</span> <span className="c-fn">dobro</span><span className="c-brace">(</span><span className="c-id">n</span><span className="c-brace">):</span></span></div>
        <div className="code-line"><span className="code-ln">2</span><span className="code-src">    <span className="c-kw">return</span> <span className="c-id">n</span> <span className="c-op">*</span> <span className="c-num">2</span></span></div>
        <div className="code-line"><span className="code-ln">3</span><span className="code-src" /></div>
        <div className="code-line active"><span className="code-ln">4</span><span className="code-src"><span className="c-fn">print</span><span className="c-brace">(</span><span className="c-fn">dobro</span><span className="c-brace">(</span><span className="c-num">21</span><span className="c-brace">))</span><span className="code-inline-caret" /></span></div>
      </div>
      <div className="window-out">
        <span className="lbl">Saída</span>
        <span className="res">42</span>
        <span className="ok"><Check size={15} aria-hidden="true" /> Executado no aparelho</span>
      </div>
    </div>
  );
}

export default function Hero() {
  return (
    <section className="hero" id="topo" aria-labelledby="hero-title">
      <div className="hero-sky" aria-hidden="true">
        <img src="img/sky.png" alt="" width="460" height="132" loading="eager" fetchPriority="high" decoding="async" />
      </div>
      <div className="hero-veil" aria-hidden="true" />

      <div className="wrap hero-grid">
        <div className="hero-copy">
          <p className="hero-badge">
            <span className="dot" aria-hidden="true" />
            <span>App Android gratuito</span>
            <code>v{SITE.version}</code>
            <span>· código aberto</span>
          </p>

          <h1 id="hero-title">
            Aprenda Python e JavaScript <span className="grad">no Android</span>, mesmo sem internet.
          </h1>

          <p className="hero-sub">
            O DevMind junta <strong>lições curtas</strong>, um <strong>editor de código
            de verdade</strong> e um orientador que explica em português — tudo rodando
            dentro do celular. Sem conta, sem nuvem, sem conexão.
          </p>

          <div className="hero-ctas">
            <a className="btn btn-primary btn-lg" href={SITE.apk} download>
              <Download size={19} aria-hidden="true" />
              Baixar APK {SITE.version}
            </a>
            <a
              className="btn btn-ghost btn-lg"
              href={SITE.repo}
              target="_blank"
              rel="noopener noreferrer"
            >
              <GithubIcon size={19} aria-hidden="true" />
              Ver no GitHub
            </a>
          </div>

          <div className="hero-meta">
            <span><SmartphoneIcon /> Android 9+</span>
            <span><WifiOff size={15} aria-hidden="true" /> Funciona offline</span>
            <span><ShieldCheck size={15} aria-hidden="true" /> Sem login</span>
            <span><ScaleIcon /> Licença ISC</span>
          </div>

          <div className="chips" aria-label="Tecnologias que rodam no aparelho">
            <span className="chip"><i className="led" aria-hidden="true" style={{ background: "#ffce69" }} />Python 3 · Pyodide</span>
            <span className="chip"><i className="led" aria-hidden="true" style={{ background: "#50dcca" }} />JavaScript · QuickJS</span>
            <span className="chip"><i className="led" aria-hidden="true" style={{ background: "#b698ff" }} />CodeMirror 6</span>
            <span className="chip"><i className="led" aria-hidden="true" style={{ background: "#76e2b8" }} />0 servidores</span>
          </div>
        </div>

        <div className="hero-art reveal">
          <div className="glow" aria-hidden="true" />
          <img
            className="bot"
            src="img/bot.png"
            alt="Mascote do DevMind: um robô pixelado olhando o horizonte"
            width="280"
            height="180"
            decoding="async"
          />
          <CodeWindow />
          <div className="float-stat" aria-hidden="true">
            <span className="ico"><Flame size={18} /></span>
            <span>
              <b>18 lições</b>
              <small>em 6 trilhas de estudo</small>
            </span>
          </div>
        </div>
      </div>

      <div className="horizon" aria-hidden="true" />
    </section>
  );
}

function SmartphoneIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="6" y="2" width="12" height="20" rx="2.5" />
      <path d="M11 18h2" />
    </svg>
  );
}

function ScaleIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 3v18" />
      <path d="M5 7h14" />
      <path d="M5 7l-3 7a4 4 0 0 0 6 0z" />
      <path d="M19 7l-3 7a4 4 0 0 0 6 0z" />
    </svg>
  );
}
