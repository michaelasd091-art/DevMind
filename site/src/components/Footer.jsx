import React from "react";
import { ArrowUpRight, ExternalLink } from "lucide-react";
import GithubIcon from "./GithubIcon.jsx";
import Pixel from "../sprites.jsx";
import { SITE } from "../content.js";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-line" aria-hidden="true" />
      <div className="wrap">
        <div className="footer-grid">
          <div className="footer-brand">
            <a className="brand" href="#topo">
              <Pixel id={7} color="#ab8aff" size={30} className="brand-sprite" />
              DevMind
            </a>
            <p>
              Aprenda Python e JavaScript no Android, mesmo sem internet.
              Software livre, privado por design.
            </p>
          </div>
          <div>
            <h2>Site</h2>
            <ul className="footer-links">
              <li><a href="#recursos">Recursos</a></li>
              <li><a href="#trilhas">Trilhas</a></li>
              <li><a href="#laboratorio">Laboratório</a></li>
              <li><a href="#ide">Editor</a></li>
              <li><a href="#orientador">Orientador</a></li>
              <li><a href="#download">Download</a></li>
              <li><a href="#faq">Perguntas frequentes</a></li>
            </ul>
          </div>
          <div>
            <h2>Projeto</h2>
            <ul className="footer-links">
              <li>
                <a href={SITE.repo} target="_blank" rel="noopener noreferrer">
                  <GithubIcon size={14} aria-hidden="true" /> GitHub
                  <ArrowUpRight size={13} aria-hidden="true" />
                </a>
              </li>
              <li>
                <a href={`${SITE.repo}/releases`} target="_blank" rel="noopener noreferrer">
                  <ExternalLink size={14} aria-hidden="true" /> Releases
                </a>
              </li>
              <li>
                <a href={SITE.downloadsBranch} target="_blank" rel="noopener noreferrer">
                  <ExternalLink size={14} aria-hidden="true" /> Branch downloads
                </a>
              </li>
              <li>
                <a href={`${SITE.repo}/blob/main/docs/GUIA.md`} target="_blank" rel="noopener noreferrer">
                  <ExternalLink size={14} aria-hidden="true" /> Guia do projeto
                </a>
              </li>
              <li>
                <a href={`${SITE.repo}/blob/main/LICENSE`} target="_blank" rel="noopener noreferrer">
                  <ExternalLink size={14} aria-hidden="true" /> Licença ISC
                </a>
              </li>
            </ul>
          </div>
        </div>
        <div className="footer-bottom">
          <span>DevMind · versão {SITE.version} · {new Date().getFullYear()}</span>
          <span>
            Feito em Python e JavaScript, com <code>~</code> no coração
          </span>
        </div>
      </div>
    </footer>
  );
}
