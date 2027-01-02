import React, { useMemo, useState } from "react";
import { FlaskConical, RotateCcw, StepForward, ArrowRight } from "lucide-react";

/* ---- Modelos dos 3 módulos do laboratório (mesmos do app) ---- */

const ARRAY = [2, 5, 8, 12, 16, 23, 38];

/* Busca binária: passos reais para o alvo escolhido. */
function binarySteps(target) {
  const steps = [];
  let lo = 0;
  let hi = ARRAY.length - 1;
  let dropped = [];
  while (lo <= hi) {
    const mid = Math.floor((lo + hi) / 2);
    const v = ARRAY[mid];
    let note;
    if (v === target) {
      note = `Encontrou ${target} no índice ${mid}.`;
      steps.push({ mid, lo, hi, dropped: [...dropped], note, found: true });
      break;
    }
    if (v > target) {
      note = `${v} é maior que ${target}. Descarte do índice ${mid} em diante e siga à esquerda.`;
      for (let i = mid; i <= hi; i++) dropped.push(i);
      hi = mid - 1;
    } else {
      note = `${v} é menor que ${target}. Descarte do índice ${mid} para trás e siga à direita.`;
      for (let i = lo; i <= mid; i++) dropped.push(i);
      lo = mid + 1;
    }
    steps.push({ mid, lo, hi, dropped: [...dropped], note, found: false });
  }
  return steps;
}

/* Busca linear: compara um a um. */
function linearSteps(target) {
  const steps = [];
  const dropped = [];
  for (let i = 0; i < ARRAY.length; i++) {
    const v = ARRAY[i];
    if (v === target) {
      steps.push({ mid: i, dropped: [...dropped], note: `Encontrou ${target} no índice ${i} depois de ${i + 1} comparações.`, found: true });
      break;
    }
    dropped.push(i);
    steps.push({ mid: i, dropped: [...dropped], note: `${v} não é ${target}. Siga para o próximo índice.`, found: false });
  }
  return steps;
}

/* Pilha: mostra o estado de uma pilha após cada operação. */
const STACK_OPS = [
  { op: "empilhar", v: 4, note: "Empilhou 4. A pilha: [4]" },
  { op: "empilhar", v: 7, note: "Empilhou 7. A pilha: [4, 7]" },
  { op: "empilhar", v: 1, note: "Empilhou 1. A pilha: [4, 7, 1]" },
  { op: "desempilhar", v: 1, note: "Desempilhou 1. Sai o último que entrou: [4, 7]" },
  { op: "desempilhar", v: 7, note: "Desempilhou 7. A pilha: [4]" },
  { op: "empilhar", v: 9, note: "Empilhou 9. A pilha: [4, 9]" },
];

function stackStates() {
  const states = [{ items: [], note: "Pilha vazia. Empilhe o primeiro valor." }];
  let cur = [];
  for (const s of STACK_OPS) {
    cur = s.op === "empilhar" ? [...cur, s.v] : cur.slice(0, -1);
    states.push({ items: [...cur], note: s.note, op: s.op, v: s.v });
  }
  return states;
}

const MODES = [
  { id: "binaria", label: "Busca binária" },
  { id: "linear", label: "Busca linear" },
  { id: "pilha", label: "Pilha" },
];

export default function Lab() {
  const [mode, setMode] = useState("binaria");
  const [target, setTarget] = useState(16);
  const [step, setStep] = useState(0);

  const binary = useMemo(() => binarySteps(target), [target]);
  const linear = useMemo(() => linearSteps(target), [target]);
  const stack = useMemo(() => stackStates(), []);

  const reset = () => setStep(0);

  const switchMode = (id) => {
    setMode(id);
    setStep(0);
  };

  const binaryCur = binary[Math.min(step, binary.length - 1)];
  const linearCur = linear[Math.min(step, linear.length - 1)];
  const stackCur = stack[Math.min(step, stack.length - 1)];

  const activeSteps = mode === "binaria" ? binary : mode === "linear" ? linear : stack;
  const canNext = step < activeSteps.length - 1;

  return (
    <section className="section" id="laboratorio" aria-labelledby="lab-title">
      <div className="wrap">
        <div className="section-head reveal">
          <p className="eyebrow">
            <FlaskConical size={15} aria-hidden="true" />
            Laboratório visual
          </p>
          <h2 id="lab-title">Veja o algoritmo acontecer, passo a passo</h2>
          <p>
            Encontre um valor numa lista ordenada, compare a busca binária com a
            busca linear ou monte uma pilha. Um passo de cada vez, com a
            explicação do que acabou de acontecer.
          </p>
        </div>

        <div className="lab">
          <div className="lab-visual reveal">
            <div className="lab-card">
              <div className="lab-modes" role="group" aria-label="Módulo do laboratório">
                {MODES.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    className="lab-mode"
                    aria-pressed={mode === m.id}
                    onClick={() => switchMode(m.id)}
                  >
                    {m.label}
                  </button>
                ))}
              </div>

              {mode !== "pilha" && (
                <div className="lab-card-head">
                  <span>
                    Alvo: <b>{target}</b>
                  </span>
                  <span className="step-info">
                    Passo {Math.min(step, activeSteps.length - 1) + 1}/{activeSteps.length}
                  </span>
                </div>
              )}
              {mode === "pilha" && (
                <div className="lab-card-head">
                  <span>
                    Operação: <b>{stackCur.op === "empilhar" ? `empilhar ${stackCur.v}` : stackCur.op}</b>
                  </span>
                  <span className="step-info">
                    Passo {Math.min(step, stack.length - 1)}/{stack.length - 1}
                  </span>
                </div>
              )}

              {mode !== "pilha" && (
                <div className="cells" role="img" aria-label={`Lista ordenada: ${ARRAY.join(", ")}`}>
                  {ARRAY.map((v, i) => {
                    const cur = mode === "binaria" ? binaryCur : linearCur;
                    const isMid = cur.mid === i && !cur.dropped.includes(i);
                    const isDropped = cur.dropped.includes(i);
                    const isFound = cur.found && cur.mid === i;
                    return (
                      <div className="cell-wrap" key={i}>
                        <div
                          className={
                            "cell" +
                            (isFound ? " active" : isMid ? " mid" : "") +
                            (isDropped ? " dropped" : "")
                          }
                        >
                          {v}
                        </div>
                        <span className="cell-idx">{i}</span>
                      </div>
                    );
                  })}
                </div>
              )}

              {mode === "pilha" && (
                <div className="cells" style={{ gridTemplateColumns: "repeat(4, minmax(0, 1fr))" }} role="img" aria-label={`Pilha atual: ${stackCur.items.join(", ") || "vazia"}`}>
                  {[0, 1, 2, 3].map((i) => {
                    const v = stackCur.items[stackCur.items.length - 1 - i];
                    return (
                      <div className="cell-wrap" key={i}>
                        <div className={"cell" + (v !== undefined ? " active" : "")}>
                          {v !== undefined ? v : "·"}
                        </div>
                        <span className="cell-idx">{i === 0 ? "topo" : "|"}</span>
                      </div>
                    );
                  })}
                </div>
              )}

              <div className="lab-note" aria-live="polite">
                {mode === "binaria" ? (
                  <span>
                    {binaryCur.note} {binaryCur.found ? "" : "Intervalo atual: índices "}
                    {!binaryCur.found && <code>{binaryCur.lo}–{binaryCur.hi}</code>}
                  </span>
                ) : mode === "linear" ? (
                  <span>{linearCur.note}</span>
                ) : (
                  <span>{stackCur.note}</span>
                )}
              </div>

              <div className="lab-controls">
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() => setStep((s) => Math.max(0, s - 1))}
                  disabled={step === 0}
                >
                  Anterior
                </button>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => setStep((s) => Math.min(activeSteps.length - 1, s + 1))}
                  disabled={!canNext}
                >
                  Próximo passo
                  <ArrowRight size={16} aria-hidden="true" />
                </button>
                <button type="button" className="btn btn-ghost btn-sm" onClick={reset}>
                  <RotateCcw size={15} aria-hidden="true" />
                  Reiniciar
                </button>
              </div>
            </div>
          </div>

          <div className="reveal">
            <h3 style={{ fontSize: "clamp(22px, 2.8vw, 28px)", letterSpacing: "-0.035em", marginBottom: 14 }}>
              Aprender vendo, não decorando
            </h3>
            <p className="lead" style={{ marginBottom: 20 }}>
              Cada passo mostra o que o algoritmo comparou e por que descartou
              o resto da lista. É a mesma tela do laboratório do app, com os
              mesmos três módulos.
            </p>

            <div className="choose" style={{ marginTop: 0 }}>
              <div className="choose-item">
                <StepForward size={18} aria-hidden="true" />
                <span>
                  <b>Busca binária</b>
                  Divide o intervalo pela metade a cada comparação.
                </span>
              </div>
              <div className="choose-item">
                <StepForward size={18} aria-hidden="true" />
                <span>
                  <b>Busca linear</b>
                  Compara item por item, do começo ao fim.
                </span>
              </div>
              <div className="choose-item">
                <StepForward size={18} aria-hidden="true" />
                <span>
                  <b>Pilha</b>
                  O último que entra é o primeiro que sai.
                </span>
              </div>
              <div className="choose-item">
                <StepForward size={18} aria-hidden="true" />
                <span>
                  <b>Alvo variável</b>
                  Escolha outro alvo e veja a busca mudar.
                </span>
              </div>
            </div>

            <div style={{ marginTop: 22 }}>
              <span id="lab-alvo-label" style={{ fontSize: 13, color: "var(--muted-2)", fontWeight: 600 }}>
                ALVO
              </span>
              <div
                className="lab-modes"
                role="group"
                aria-labelledby="lab-alvo-label"
                style={{ marginTop: 8 }}
              >
                {ARRAY.map((v) => (
                  <button
                    key={v}
                    type="button"
                    className="lab-mode"
                    aria-pressed={target === v}
                    onClick={() => {
                      setTarget(v);
                      setStep(0);
                    }}
                    style={{ fontFamily: "var(--font-mono)" }}
                  >
                    {v}
                  </button>
                ))}
              </div>
            </div>

            <a className="lab-cta" href="#download">
              Baixe o app e abra o laboratório completo
              <ArrowRight size={16} aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
