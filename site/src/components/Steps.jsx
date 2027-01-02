import React from "react";
import { Code2, Play, MessageSquareText, ShieldCheck, WifiOff } from "lucide-react";


const STEPS = [
  {
    icon: Code2,
    n: "01",
    title: "Escreva código de verdade",
    text: "Um editor completo no celular: recuo automático, fechamento de pares, sugestões de código e uma barra com os símbolos mais usados.",
  },
  {
    icon: Play,
    n: "02",
    title: "Execute sem internet",
    text: "Python 3 roda no aparelho com Pyodide e JavaScript com QuickJS. O editor mostra a saída na hora e avisa onde está o erro.",
  },
  {
    icon: MessageSquareText,
    n: "03",
    title: "Entenda o que errou",
    text: "O orientador local dá pistas, exemplos e explicações em português, com base nas suas tentativas. Sem IA externa, sem enviar nada para lugar nenhum.",
  },
];

export default function Steps() {
  return (
    <section className="section" id="recursos" aria-labelledby="recursos-title">
      <div className="wrap">
        <div className="section-head reveal">
          <p className="eyebrow">
            <ShieldCheck size={15} aria-hidden="true" />
            Como funciona
          </p>
          <h2 id="recursos-title">Do primeiro “olá” ao primeiro erro compilado</h2>
          <p>
            Um fluxo simples, pensado para quem está começando — e que funciona
            igual no ônibus, na escola ou num lugar sem sinal.
          </p>
        </div>

        <div className="steps">
          {STEPS.map((s, i) => (
            <article
              className="step reveal"
              key={s.n}
              style={{ "--rd": i * 90 + "ms" }}
            >
              <div className="step-ico" aria-hidden="true">
                <s.icon size={22} />
              </div>
              <div className="step-n">{s.n}</div>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
            </article>
          ))}
        </div>

        <p
          className="lead reveal"
          style={{ marginTop: 30, display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}
        >
          <WifiOff size={18} aria-hidden="true" style={{ color: "var(--ok)", flex: "none" }} />
          <span>
            Nada de conta, anúncios ou coleta de dados. O APK não pede permissão
            de internet e o progresso fica guardado no seu aparelho.
          </span>
        </p>
      </div>
    </section>
  );
}
