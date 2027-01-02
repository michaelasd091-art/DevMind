import React, { useEffect } from "react";
import Header from "./components/Header.jsx";
import Hero from "./components/Hero.jsx";
import Facts from "./components/Facts.jsx";
import Steps from "./components/Steps.jsx";
import Tracks from "./components/Tracks.jsx";
import Lab from "./components/Lab.jsx";
import Ide from "./components/Ide.jsx";
import Mentor from "./components/Mentor.jsx";
import Limits from "./components/Limits.jsx";
import Download from "./components/Download.jsx";
import Faq from "./components/Faq.jsx";
import OpenSource from "./components/OpenSource.jsx";
import Footer from "./components/Footer.jsx";

/* Revela os elementos .reveal à medida que entram na viewport. */
function useReveal() {
  useEffect(() => {
    const nodes = document.querySelectorAll(".reveal");
    if (!("IntersectionObserver" in window)) {
      nodes.forEach((n) => n.classList.add("in"));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("in");
            io.unobserve(e.target);
          }
        });
      },
      { rootMargin: "0px 0px -6% 0px", threshold: 0.04 },
    );
    nodes.forEach((n) => io.observe(n));
    return () => io.disconnect();
  }, []);
}

export default function App() {
  useReveal();
  return (
    <>
      <a className="skip" href="#main">
        Pular para o conteúdo
      </a>
      <Header />
      <main id="main" tabIndex={-1}>
        <Hero />
        <Facts />
        <Steps />
        <Tracks />
        <Lab />
        <Ide />
        <Mentor />
        <Limits />
        <Download />
        <Faq />
        <OpenSource />
      </main>
      <Footer />
    </>
  );
}
