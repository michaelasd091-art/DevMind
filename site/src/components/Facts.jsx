import React from "react";
import { facts } from "../content.js";

export default function Facts() {
  return (
    <section className="facts" aria-label="Números do DevMind">
      <div className="wrap facts-grid">
        {facts.map((f, i) => (
          <div className="fact reveal" key={f.label} style={{ "--rd": i * 70 + "ms" }}>
            <div className="num">{f.num}</div>
            <div className="lbl">{f.label}</div>
          </div>
        ))}
      </div>
    </section>
  );
}
