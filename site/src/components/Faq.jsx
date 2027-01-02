import React from "react";
import { CircleHelp, Plus } from "lucide-react";
import { faq } from "../content.js";

export default function Faq() {
  return (
    <section className="section" id="faq" aria-labelledby="faq-title">
      <div className="wrap">
        <div className="section-head reveal">
          <p className="eyebrow">
            <CircleHelp size={15} aria-hidden="true" />
            Perguntas frequentes
          </p>
          <h2 id="faq-title">Dúvidas comuns, respostas diretas</h2>
        </div>

        <div className="faq">
          {faq.map((item, i) => (
            <details className="qa reveal" key={item.q} style={{ "--rd": i * 40 + "ms" }}>
              <summary>
                {item.q}
                <span className="plus" aria-hidden="true">
                  <Plus size={16} />
                </span>
              </summary>
              <div className="qa-body">
                <p>{item.a}</p>
              </div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
