import React, { useEffect, useRef, useState } from "react";
import {
  Download as DownloadIcon,
  Smartphone,
  WifiOff,
  ShieldCheck,
  HardDrive,
  FileCheck2,
  Check,
  Copy,
} from "lucide-react";
import GithubIcon from "./GithubIcon.jsx";
import { SITE } from "../content.js";

const REQS = [
  [Smartphone, "Android 9 ou superior", "API 28 — o APK é compilado para API 28 a 35"],
  [FileCheck2, "Android System WebView atualizado", "O app roda na WebView do sistema; mantenha-a atualizada na Play Store"],
  [HardDrive, `APK de ${SITE.apkSize}`, "Instalação manual: o Android pode pedir para permitir fontes desconhecidas"],
  [WifiOff, "Nenhuma permissão de internet", "O app não pede internet e bloqueia conexões na própria WebView"],
  [ShieldCheck, "Sem login, sem coleta", "Nada de conta, anúncios ou telemetria — o progresso fica no aparelho"],
];

export default function Download() {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef(null);

  useEffect(() => () => clearTimeout(timerRef.current), []);

  const copyHash = async () => {
    try {
      await navigator.clipboard.writeText(SITE.sha256);
      setCopied(true);
      clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => setCopied(false), 1800);
    } catch {
      /* clipboard indisponível — sem erro visível */
    }
  };

  return (
    <section className="section" id="download" aria-labelledby="download-title">
      <div className="wrap">
        <div className="download">
          <div className="dl-card reveal">
            <p className="eyebrow">
              <DownloadIcon size={15} aria-hidden="true" />
              Baixar o DevMind
            </p>
            <h2 id="download-title">Comece a programar hoje mesmo</h2>
            <p>
              Baixe o APK da versão {SITE.version}, instale no seu Android e
              abra o app. Funciona sem conexão e sem criar conta.
            </p>

            <div className="dl-meta" aria-label="Informações do download">
              <span className="mini-chip">
                <Check size={13} aria-hidden="true" />
                Versão {SITE.version}
              </span>
              <span className="mini-chip">
                <Check size={13} aria-hidden="true" />
                {SITE.apkSize}
              </span>
              <span className="mini-chip">
                <Check size={13} aria-hidden="true" />
                Licença {SITE.license}
              </span>
              <span className="mini-chip">
                <Check size={13} aria-hidden="true" />
                Código aberto
              </span>
            </div>

            <div className="hero-ctas" style={{ marginTop: 0 }}>
              <a className="btn btn-primary btn-lg" href={SITE.apk} download>
                <DownloadIcon size={19} aria-hidden="true" />
                Baixar APK {SITE.version}
              </a>
              <a
                className="btn btn-ghost btn-lg"
                href={SITE.repo}
                target="_blank"
                rel="noopener noreferrer"
              >
                <GithubIcon size={19} aria-hidden="true" />
                Ver o código
              </a>
            </div>

            <div className="hash">
              <b>SHA-256 do APK</b>
              {SITE.sha256}
              <button
                type="button"
                onClick={copyHash}
                className="btn btn-ghost btn-sm"
                style={{ marginTop: 10 }}
              >
                {copied ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
                <span aria-live="polite">{copied ? "Copiado" : "Copiar SHA-256"}</span>
              </button>
            </div>

            <p className="dl-alt">
              Outras versões e os checksums ficam no{" "}
              <a href={SITE.downloadsBranch} target="_blank" rel="noopener noreferrer">
                branch downloads
              </a>{" "}
              e no{" "}
              <a href={`${SITE.repo}/releases`} target="_blank" rel="noopener noreferrer">
                histórico de releases
              </a>
              .
            </p>
          </div>

          <div className="req-card reveal" style={{ "--rd": "100ms" }}>
            <h3>Requisitos e detalhes</h3>
            <ul className="req-list">
              {REQS.map(([Icon, title, sub]) => (
                <li key={title}>
                  <span className="ico" aria-hidden="true">
                    <Icon size={17} />
                  </span>
                  <span>
                    <b>{title}</b>
                    <small>{sub}</small>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="section-head reveal" style={{ marginTop: 48, marginBottom: 24 }}>
          <p className="eyebrow">Telas do app</p>
          <h2 id="telas-title" style={{ fontSize: "clamp(24px, 3vw, 32px)", marginTop: 10 }}>
            É assim que o DevMind se parece por dentro
          </h2>
        </div>

        <div className="shots reveal" aria-label="Capturas de tela do app">
          {[
            ["img/shot-inicio.png", "Tela inicial do DevMind com a missão do dia “Busca binária” e as trilhas de estudo"],
            ["img/shot-editor.png", "Editor livre em Python com a função quadrados"],
            ["img/shot-javascript.png", "Editor livre em JavaScript executando a função dobro e mostrando a saída 42"],
            ["img/shot-laboratorio.png", "Laboratório visual com a busca binária no passo 2 de 3, alvo 16"],
          ].map(([src, alt]) => (
            <figure key={src} className="shot-mobile">
              <img src={src} alt={alt} width="780" height="1688" loading="lazy" decoding="async" />
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
