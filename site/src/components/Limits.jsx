import React from "react";
import { CircleAlert } from "lucide-react";

const LIMITS = [
  ["Trechos curtos, sem rede", "O editor executa trechos síncronos, com limite de 30 s. Sem pacotes externos, stdin, DOM ou acesso ao sistema."],
  ["Testes são exemplos de saída", "Os testes dos projetos conferem exemplos, não provam que a solução está correta em todos os casos."],
  ["Orientador aproximado", "A ajuda é baseada em regras e exemplos. A classificação de mensagens e de código pode errar."],
  ["Progresso só no aparelho", "Não há conta nem sincronização. Desinstalar ou limpar os dados apaga o seu progresso."],
  ["Importação pontual", "Um arquivo conversations.json (ou conversas.json) por vez; cada análise substitui a anterior. Conversas muito grandes podem exceder a memória."],
  ["Validação em aparelho físico", "O app é testado no código e no build, mas a instalação em um aparelho físico ainda precisa ser validada."],
];

export default function Limits() {
  return (
    <section className="section" aria-labelledby="limites-title">
      <div className="wrap">
        <div className="limits reveal">
          <p className="eyebrow" style={{ color: "var(--warn)" }}>
            <CircleAlert size={15} aria-hidden="true" />
            Limites honestos
          </p>
          <h2 id="limites-title" style={{ fontSize: "clamp(26px, 3.4vw, 36px)", marginTop: 12 }}>
            O que o DevMind não faz
          </h2>
          <p className="lead" style={{ marginTop: 12, maxWidth: "62ch" }}>
            Um bom app é claro sobre o que não promete. Estes são os limites
            reais, para você saber exatamente o que esperar.
          </p>
          <ul className="limits-grid">
            {LIMITS.map(([title, text]) => (
              <li key={title}>
                <CircleAlert size={17} aria-hidden="true" />
                <span>
                  <b>{title}.</b> {text}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
