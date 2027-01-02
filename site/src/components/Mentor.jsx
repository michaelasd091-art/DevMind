import React from "react";
import {
  BrainCircuit,
  Lightbulb,
  FileVideo,
  CircleHelp,
  ListChecks,
  Upload,
  Lock,
  MessageSquareText,
  CalendarClock,
} from "lucide-react";

// Rótulos iguais aos botões do app (Coach.jsx).
const ACTIONS = [
  { icon: Lightbulb, label: "Rever meu erro ou Dar uma pista" },
  { icon: FileVideo, label: "Outro exemplo" },
  { icon: CircleHelp, label: "Explicar conceito" },
  { icon: ListChecks, label: "Ver solução" },
];

export default function Mentor() {
  return (
    <section className="section" id="orientador" aria-labelledby="orientador-title">
      <div className="wrap">
        <div className="section-head reveal">
          <p className="eyebrow">
            <BrainCircuit size={15} aria-hidden="true" />
            Orientador local
          </p>
          <h2 id="orientador-title">Um orientador que explica — sem sair do seu aparelho</h2>
          <p>
            Ele não é uma IA na nuvem: é um guia por regras que usa as suas
            tentativas para saber o que você já domina e o que vale revisar.
          </p>
        </div>

        <div className="mentor">
          <div className="mentor-card reveal">
            <div className="mentor-head">
              <span className="mentor-avatar" aria-hidden="true">
                <MessageSquareText size={20} color="#b698ff" />
              </span>
              <span>
                <b>Orientador</b>
                <small>Roda no próprio aparelho</small>
              </span>
              <span className="badge">Local</span>
            </div>

            <div className="mentor-msg user">
              <span className="who">Você</span>
              Não entendi por que o intervalo ficou [16, 23, 38].
            </div>
            <div className="mentor-msg">
              <span className="who">Orientador</span>
              No passo anterior você comparou o alvo 16 com o valor 12, do meio
              da lista. Como 12 é menor que 16, tudo o que está à esquerda
              (e o próprio 12) já não pode conter a resposta. Os candidatos que
              sobram são 16, 23 e 38.
            </div>

            <div className="mentor-actions" role="group" aria-label="Ações do orientador">
              {ACTIONS.map((a) => (
                <span className="mini-chip" key={a.label}>
                  <a.icon size={14} aria-hidden="true" />
                  {a.label}
                </span>
              ))}
            </div>
          </div>

          <div>
            <h3 style={{ fontSize: "clamp(22px, 2.8vw, 28px)", letterSpacing: "-0.035em", marginBottom: 14 }}>
              Aprenda no seu ritmo, sem julgar
            </h3>
            <p className="lead" style={{ marginBottom: 4 }}>
              O orientador monta um plano de estudo priorizando as lições e
              dúvidas que você errou, e pode reaparecer com revisões quando o
              assunto está prestes a ser esquecido.
            </p>

            <div className="choose">
              <div className="choose-item">
                <Lightbulb size={18} aria-hidden="true" />
                <span>
                  <b>4 formas de ajuda</b>
                  Rever o erro (ou dar uma pista), ver outro exemplo, explicar
                  o conceito ou ver a solução — você escolhe.
                </span>
              </div>
              <div className="choose-item">
                <CalendarClock size={18} aria-hidden="true" />
                <span>
                  <b>Revisão espaçada</b>
                  O primeiro acerto agenda para o mesmo dia; depois 1, 3, 7, 14
                  e 30 dias. Erros voltam para a fila do dia.
                </span>
              </div>
              <div className="choose-item">
                <Upload size={18} aria-hidden="true" />
                <span>
                  <b>Importe seu histórico (opcional)</b>
                  Lê um conversations.json ou conversas.json do ChatGPT e sugere o que revisar.
                </span>
              </div>
              <div className="choose-item">
                <Lock size={18} aria-hidden="true" />
                <span>
                  <b>Nada é enviado</b>
                  O texto das conversas não é gravado e não sai do aparelho.
                </span>
              </div>
            </div>

            <p className="lead reveal" style={{ marginTop: 18, fontSize: 14.5, color: "var(--muted)" }}>
              É uma aproximação por regras e pode errar na classificação. A
              importação aceita um arquivo por vez, lê as suas mensagens (até
              12.000 caracteres por mensagem) e descarta a análise de recência
              depois de 90 dias.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
