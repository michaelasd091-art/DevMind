import React from "react";
const sprites = [
  [
    "     ww         ",
    "    wpppp       ",
    "   wpppppdd     ",
    "  wppddppppdd   ",
    "  bppppddppppd  ",
    "  bbpppppddpdd  ",
    "  dbbpppppdddb  ",
    "  dddbbppddbbd  ",
    "  ppdddbdbbddp  ",
    "  bppdddbddppb  ",
    "  dbbppddppbbd  ",
    "  ppdbbppbbddp  ",
    "  bbppdbbddppb  ",
    "   dbbppppbbd   ",
    "     dbbbbd     ",
    "       dd       ",
  ],
  [
    "      wwww      ",
    "     wppppd     ",
    "     wppppd     ",
    "     bppppd     ",
    "      dddd      ",
    "       pp       ",
    "       pp       ",
    "  wppppppppppp  ",
    "  pp        pp  ",
    "  pp        pp  ",
    " wwww      wwww ",
    "wppppd    wppppd",
    "wppppd    wppppd",
    "bppppd    bppppd",
    " dddd      dddd ",
  ],
  [
    "          ww    ",
    "         wpd    ",
    "         pp     ",
    "   ww    pd  ww ",
    "  wpd   wp   pbd",
    " wpd    pp    pb",
    "wpd    wpd     p",
    "pb     pp     wp",
    " bbd   pd    wpb",
    "  bbd wp    wpb ",
    "   bd pp    pb  ",
    "     wpd        ",
    "     pp         ",
    "    wpb         ",
    "    bd          ",
  ],
  [
    "   wwwwwww   ",
    " wpppppppppd ",
    "wpppppppppppd",
    "bpwwpppppppbd",
    "bbdddddddddbd",
    "ppbbbbbbbbbpp",
    "bpwwpppppppbd",
    "bbdddddddddbd",
    "ppbbbbbbbbbpp",
    "bpwwpppppppbd",
    " bbdddddddbd ",
    "   bbbbbbb   ",
  ],
  [
    "  p p p p  ",
    "  p p p p  ",
    "ppwwwwwwwpp",
    "  wdddddb  ",
    "ppwdpppdbpp",
    "  wdpppdb  ",
    "ppwdpppdbpp",
    "  wdddddb  ",
    "ppbbbbbbbpp",
    "  p p p p  ",
    "  p p p p  ",
  ],
  [
    "   wppppw   ",
    " wp  pp  pd ",
    "wp  p  p  pd",
    "p   p  p   p",
    "pppppppppppp",
    "p  p    p  p",
    "p  p    p  p",
    "pppppppppppp",
    "p   p  p   p",
    "bp  p  p  pb",
    " bp  pp  pb ",
    "   bppppb   ",
  ],
  [
    "      wwww      ",
    "     wppppw     ",
    "    wppwwppw    ",
    "   wppwwwwppw   ",
    "  wppwwwwwwppw  ",
    " wppwwwwwwwwppw ",
    "wppppppppppppppw",
    "bpppbbbbbbbbpppb",
    " dbppbbbbbbppbd ",
    "  dbppbbbbppbd  ",
    "   dbppbbppbd   ",
    "    dbppppbd    ",
    "     dbppbd     ",
    "      dbbd      ",
    "       dd       ",
  ],
  [
    "     pp      pp     ",
    "      pp    pp      ",
    "     pppppppppp     ",
    "   pppppppppppppp   ",
    "  pppppppppppppppp  ",
    "  ppp  pppppp  ppp  ",
    "ppppp  pppppp  ppppp",
    "pppppppppppppppppppp",
    "pp pppppppppppppp pp",
    "pp pppppppppppppp pp",
    "pp pp          pp pp",
    "     ppp    ppp     ",
  ],
];
/* Painéis de 1 linha x 3 colunas pintados por cima do sprite "inseto" (id 6),
 * que é o personagem "aluno" de corpo inteiro. "w" = branco (olho aberto),
 * "d" = traço (olho fechado / piscando), "b" = meio-tom (pupila). */
const eyes = {
  aberto: ["wdw", "wbw"],
  fechado: ["ddd", "ddd"],
  triste: ["wdw", "ddw"],
  confuso: [null, ["dwd", "bbb"]],
  feliz: ["dwd", "wbw"],
  atento: [["wdw", "wdw"], null],
};

/* Catálogo de estados do mascote. "idle" e o comportamento original (sem animacao). */
export const ESTADOS = {
  idle: { anim: null, olhos: "aberto", rotulo: "Em repouso" },
  piscar: { anim: "pdm-blink", olhos: "fechado", rotulo: "Piscando" },
  flutuar: { anim: "pdm-float", olhos: "aberto", rotulo: "Flutuando" },
  observar: { anim: "pdm-look", olhos: "atento", rotulo: "Observando você digitar" },
  pensar: { anim: "pdm-think", olhos: "confuso", rotulo: "Pensando" },
  celebrar: { anim: "pdm-cheer", olhos: "feliz", rotulo: "Comemorando" },
  erro: { anim: "pdm-shake", olhos: "triste", rotulo: "Reagindo ao erro" },
  apontar: { anim: "pdm-point", olhos: "atento", rotulo: "Apontando uma dica" },
  cumprimentar: { anim: "pdm-wave", olhos: "feliz", rotulo: "Cumprimentando" },
  fim: { anim: "pdm-fim", olhos: "feliz", rotulo: "Fim de trilha" },
};

const HUMORES = ["normal", "feliz", "triste", "confuso"];

/* Estilos globais uma única vez: keyframes e regras do mascote.
 * Prefers-reduced-motion desliga tudo (estado parado), inclusive o piscar periódico. */
const css = `
@keyframes pdm-breathe{0%,100%{transform:translateY(0) scaleY(1)}50%{transform:translateY(-3%) scaleY(1.03)}}
@keyframes pdm-hover{0%,100%{transform:translateY(0)}50%{transform:translateY(-10%)}}
@keyframes pdm-blink{0%,90%,100%{transform:scaleY(1)}94%{transform:scaleY(.1)}}
@keyframes pdm-think{0%,100%{transform:rotate(-4deg)}50%{transform:rotate(4deg)}}
@keyframes pdm-cheer{0%{transform:translateY(0) scale(1)}35%{transform:translateY(-18%) scale(1.08)}65%{transform:translateY(0) scale(.96)}100%{transform:translateY(0) scale(1)}}
@keyframes pdm-shake{0%,100%{transform:translateX(0)}20%{transform:translateX(-8%) rotate(-6deg)}40%{transform:translateX(8%) rotate(6deg)}60%{transform:translateX(-5%) rotate(-4deg)}80%{transform:translateX(5%) rotate(4deg)}}
@keyframes pdm-point{0%,100%{transform:translateX(0) rotate(0)}50%{transform:translateX(8%) rotate(6deg)}}
@keyframes pdm-wave{0%,100%{transform:rotate(0)}25%{transform:rotate(-10deg)}75%{transform:rotate(10deg)}}
@keyframes pdm-fim{0%{transform:translateY(0)}30%{transform:translateY(-16%)}50%{transform:translateY(0)}70%{transform:translateY(-8%)}100%{transform:translateY(0)}}
@keyframes pdm-glint{0%,100%{opacity:.35;transform:scale(.8)}50%{opacity:1;transform:scale(1.1)}}
@keyframes pdm-pop{0%{opacity:0;transform:scale(.4)}60%{opacity:1;transform:scale(1.15)}100%{opacity:1;transform:scale(1)}}
.pdm{display:inline-block;overflow:visible;transform-origin:50% 85%;transition:transform var(--motion-med,200ms) var(--ease-out,cubic-bezier(.22,1,.36,1))}
.pdm-idle{animation:pdm-breathe 3.2s var(--ease-in-out,ease) infinite}
.pdm-float{animation:pdm-hover 2.6s var(--ease-in-out,ease) infinite}
.pdm-blink{animation:pdm-blink 4.8s steps(1,end) infinite}
.pdm-look{animation:pdm-hover 4.8s var(--ease-in-out,ease) infinite;transform:skewX(-3deg)}
.pdm-think{animation:pdm-think 1.1s var(--ease-in-out,ease) infinite}
.pdm-cheer{animation:pdm-cheer var(--motion-slow,320ms) var(--ease-pop,cubic-bezier(.34,1.56,.64,1)) 2}
.pdm-erro{animation:pdm-shake 420ms var(--ease-out,ease) 1}
.pdm-apontar{animation:pdm-point 1.4s var(--ease-in-out,ease) infinite}
.pdm-cumprimentar{animation:pdm-wave 900ms var(--ease-in-out,ease) 2}
.pdm-fim{animation:pdm-fim 1.2s var(--ease-pop,ease) 1}
.pdm-marca{transform-origin:50% 50%}
.pdm-maga{animation:pdm-glint 1.8s var(--ease-in-out,ease) infinite}
.pdm-faisca{mix-blend-mode:screen}
.pdm-pop{animation:pdm-pop var(--motion-slow,320ms) var(--ease-pop,ease) both}
.pdm-umavez{animation-iteration-count:1 !important}
.pdm-tam-g{transform:scale(1.25)}
@media (prefers-reduced-motion: reduce){
  .pdm,.pdm *{animation:none !important;transition:none !important}
}
/* Interação mínima: a formiga "aperta" levemente no hover/foco (não em toque). */
@media (hover:hover) and (prefers-reduced-motion: no-preference){
  button:hover > .pdm.pdm-cara, button:focus-visible > .pdm.pdm-cara{transform:scale(1.08)}
}
`;

let injetado = false;
function Sheet() {
  if (typeof document !== "undefined" && !injetado && !document.querySelector('style[data-pdm="agent06"]')) {
    const el = document.createElement("style");
    el.dataset.pdm = "agent06";
    el.textContent = css.replace(/\n/g, "");
    document.head.appendChild(el);
    injetado = true;
  }
  return null;
}

function Pixels({ rows, color }) {
  return rows.map((row, y) =>
    row.split("").map(
      (v, x) =>
        v != " " && (
          <rect
            key={x + "-" + y}
            x={x}
            y={y}
            width="1"
            height="1"
            fill={v == "w" ? "white" : color}
            opacity={v == "b" ? 0.72 : v == "d" ? 0.43 : v == "w" ? 0.85 : 1}
          />
        ),
    ),
  );
}

/* Olhos do personagem "aluno" (id 6): o par fica nas colunas 5-7 e 10-12, linhas 2-3. */
function Olhos({ tipo, color }) {
  const linhas = eyes[tipo];
  if (!linhas) return null;
  const xs = [5, 10];
  return [
    ...linhas.map((linha, ly) =>
      linha
        ? xs.map((bx, i) =>
            (Array.isArray(linha) ? linha[i] : linha).split("").map(
              (v, x) =>
                v != "_" && (
                  <rect
                    key={"o" + bx + x + ly}
                    x={bx + x}
                    y={2 + ly}
                    width="1"
                    height="1"
                    fill={v == "w" ? "white" : color}
                    opacity={v == "d" ? 0.9 : 1}
                  />
                ),
            ),
          )
        : null,
    ),
  ];
}

/* Chama "nó-faísca" (símbolo oficial de marca) desenhada em pixels, para celebração e fim de trilha. */
function Faisca({ color, x = 12, y = -6, size = 6 }) {
  return (
    <g className="pdm-faisca" transform={"translate(" + x + " " + y + ")"}>
      <rect x="2" y="0" width="2" height="6" fill={color} />
      <rect x="0" y="2" width="6" height="2" fill={color} />
      <rect x="2" y="2" width="2" height="2" fill="white" opacity=".9" />
    </g>
  );
}

export default function Pixel({
  id,
  color,
  size = 38,
  estado,
  humor,
  tamanho,
  aoRepetir = true, // true = mantém o estado em loop; false = dispara uma vez (celebrar, erro...)
  rotulo,
}) {
  Sheet();
  const rows = sprites[id];
  const w = rows[0].length,
    h = rows.length;
  /* Retrocompatível: sem props novas, o render é exatamente o original (salvo o <style>). */
  const ativo = estado && ESTADOS[estado] ? estado : null;
  if (!ativo) {
    return (
      <svg
          className={"pdm pdm-s" + id + (id === 6 ? " pdm-cara" : "")}
          width={size}
          height={size}
          viewBox={"0 0 " + w + " " + h}
          shapeRendering="crispEdges"
          aria-hidden="true"
        >
          <Pixels rows={rows} color={color} />
        </svg>
    );
  }
  const conf = ESTADOS[ativo];
  const pad = ativo == "fim" || ativo == "celebrar" ? 8 : 0;
  const olhos = (id === 6 && conf.olhos) || null;
  const umavez = !aoRepetir;
  const classes = [
    "pdm",
    conf.anim || "pdm-" + ativo,
    olhos ? "pdm-cara" : "",
    conf.anim && umavez ? "pdm-umavez" : "",
    ativo == "fim" ? "pdm-marca" : "",
    tamanho ? "pdm-tam-" + tamanho : "",
  ]
    .filter(Boolean)
    .join(" ");
  const nome = rotulo || conf.rotulo;
  return (
      <span
        className={classes}
        style={{ width: size + "px", height: size + "px" }}
        role="img"
        aria-label={nome}
        data-estado={ativo}
        data-humor={HUMORES.includes(humor) ? humor : undefined}
        data-vez={umavez ? "uma" : "sempre"}
      >
        <svg
          width={size}
          height={size}
          viewBox={
            (pad ? -pad + " " + -pad + " " : "0 0 ") +
            (w + pad * 2) +
            " " +
            (h + pad * 2)
          }
          shapeRendering="crispEdges"
          aria-hidden="true"
          style={{ display: "block", overflow: "visible" }}
        >
          <Pixels rows={rows} color={color} />
          {olhos && <Olhos tipo={olhos} color={color} />}
          {ativo == "celebrar" && (
            <g className="pdm-pop">
              <Faisca color="#ffce69" x={-2} y={-4} />
              <Faisca color={color} x={w - 4} y={-2} />
            </g>
          )}
          {ativo == "fim" && (
            <g className="pdm-pop">
              <g className="pdm-maga">
                <Faisca color="#ffce69" x={w - 6} y={-6} />
              </g>
              <Faisca color={color} x={-4} y={-3} />
              <circle cx={w - 2} cy={h - 2} r="2.6" fill="none" stroke="#ffce69" strokeWidth=".9" />
            </g>
          )}
        </svg>
      </span>
  );
}
