import React, { useEffect, useRef, useState } from "react";
import { Menu, X, Download } from "lucide-react";
import GithubIcon from "./GithubIcon.jsx";
import Pixel from "../sprites.jsx";
import { SITE } from "../content.js";

const NAV = [
  ["Recursos", "#recursos"],
  ["Trilhas", "#trilhas"],
  ["Laboratório", "#laboratorio"],
  ["Orientador", "#orientador"],
  ["Download", "#download"],
  ["FAQ", "#faq"],
];

export default function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const menuBtnRef = useRef(null);
  const mobileNavRef = useRef(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === "Escape") {
        setOpen(false);
        menuBtnRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    // Trava o scroll e leva o foco para o primeiro link do menu.
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    mobileNavRef.current?.querySelector("a")?.focus();
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [open]);

  return (
    <>
      <header className={"header" + (scrolled ? " scrolled" : "")}>
        <div className="wrap header-inner">
          <a
            className="brand"
            href="#topo"
            aria-label="DevMind — início"
            onClick={() => setOpen(false)}
          >
            <Pixel id={7} color="#ab8aff" size={30} className="brand-sprite" />
            DevMind
          </a>
          <nav className="nav" aria-label="Seções do site">
            {NAV.map(([label, href]) => (
              <a key={href} href={href}>
                {label}
              </a>
            ))}
          </nav>
          <div className="header-actions">
            <a
              className="btn btn-ghost btn-sm"
              href={SITE.repo}
              target="_blank"
              rel="noopener noreferrer"
            >
              <GithubIcon size={16} aria-hidden="true" />
              GitHub
            </a>
            <a className="btn btn-primary btn-sm" href={SITE.apk} download>
              <Download size={16} aria-hidden="true" />
              Baixar APK
            </a>
            <button
              ref={menuBtnRef}
              className="menu-btn"
              type="button"
              aria-label={open ? "Fechar menu" : "Abrir menu"}
              aria-expanded={open}
              aria-controls="menu-mobile"
              onClick={() => setOpen((v) => !v)}
            >
              {open ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
            </button>
          </div>
        </div>
      </header>

      <nav
        ref={mobileNavRef}
        id="menu-mobile"
        className={"mobile-nav" + (open ? " open" : "")}
        aria-label="Menu móvel"
        aria-hidden={!open}
        inert={!open}
      >
        {NAV.map(([label, href]) => (
          <a key={href} href={href} onClick={() => setOpen(false)}>
            {label}
          </a>
        ))}
        <a
          className="btn btn-ghost"
          href={SITE.repo}
          target="_blank"
          rel="noopener noreferrer"
        >
          <GithubIcon size={17} aria-hidden="true" />
          Código no GitHub
        </a>
        <a className="btn btn-primary" href={SITE.apk} download>
          <Download size={17} aria-hidden="true" />
          Baixar APK {SITE.version}
        </a>
      </nav>
    </>
  );
}
