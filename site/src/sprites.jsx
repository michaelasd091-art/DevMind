import React from "react";

/**
 * Sprites pixelados das trilhas — mesmos desenhos usados no app (Pixel.jsx).
 * Cada letra é uma "camada" de cor: w = branco, p = cor da trilha, b = escuro, d = mais escuro.
 */
export const sprites = [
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

export default function Pixel({ id, color, size = 38, className }) {
  const rows = sprites[id];
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox={"0 0 " + rows[0].length + " " + rows.length}
      shapeRendering="crispEdges"
      aria-hidden="true"
      focusable="false"
    >
      {rows.map((row, y) =>
        row
          .split("")
          .map(
            (v, x) =>
              v !== " " && (
                <rect
                  key={x + "-" + y}
                  x={x}
                  y={y}
                  width="1"
                  height="1"
                  fill={v === "w" ? "white" : color}
                  opacity={
                    v === "b" ? 0.72 : v === "d" ? 0.43 : v === "w" ? 0.85 : 1
                  }
                />
              ),
          ),
      )}
    </svg>
  );
}

/* ==========================================================================
   AGENTE 25 — IDENTIDADE GRÁFICA E ILUSTRAÇÕES
   Sistema de marca "nó-faísca": um nó de trilha (círculo com halo fino) que
   vira um traço de código quando o aluno avança. Tudo geométrico, abstrato,
   em blocos de 4 px ("pixelado de alta resolução"), paleta restrita a roxo,
   teal, âmbar, linha e superfície. Sem mascotes, sem logos de terceiros.

   Convenções:
   - SVG puramente decorativo => aria-hidden="true" (padrão).
   - SVG informativo => role="img" + aria-label + <title>.
   - Cor herda de props com defaults da marca; use "currentColor" para herdar.
   ========================================================================== */

const PAL = {
  brand: "#b698ff",
  brandDeep: "#ab8aff",
  teal: "#50dcca",
  amber: "#ffce69",
  flame: "#ff994e",
  ok: "#76e2b8",
  error: "#ffa388",
  info: "#75b6ff",
  line: "#2b2b36",
  surface: "#191920",
  bg: "#101015",
  ink: "#1b1033",
};

/* ---------- Nó-faísca: o motivo de marca ---------- */
/* Um nó de trilha (círculo com halo fino) e um traço de código que "acende". */
export function NodeSpark({
  color = PAL.brand,
  accent = PAL.amber,
  size = 64,
  className,
  label,
}) {
  const informative = !!label;
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      role={informative ? "img" : undefined}
      aria-hidden={informative ? undefined : "true"}
      aria-label={informative ? label : undefined}
      focusable="false"
    >
      {informative && <title>{label}</title>}
      {/* halo fino do nó */}
      <circle cx="32" cy="32" r="17" stroke={color} strokeOpacity="0.35" strokeWidth="2" />
      {/* nó central */}
      <circle cx="32" cy="32" r="9" fill={color} />
      {/* faísca: traço de código que acende para fora */}
      <path d="M24 44 l4 -6 3 2 6 -12" stroke={accent} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <circle cx="24" cy="44" r="2.5" fill={accent} />
    </svg>
  );
}

/* ---------- Estado vazio genérico ---------- */
/* Cartão de estado vazio acionável: painel com nó central e linhas de código. */
export function EmptyState({
  color = PAL.brand,
  accent = PAL.teal,
  size = 96,
  className,
}) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 96 96"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      {/* painel */}
      <rect x="14" y="18" width="68" height="60" rx="10" fill={PAL.surface} stroke={PAL.line} strokeWidth="2" />
      {/* barra de título do painel */}
      <path d="M14 28 h68" stroke={PAL.line} strokeWidth="2" />
      <circle cx="24" cy="23" r="2.5" fill={accent} />
      <circle cx="32" cy="23" r="2.5" fill={color} />
      {/* nó central com halo */}
      <circle cx="48" cy="52" r="15" stroke={color} strokeOpacity="0.35" strokeWidth="2" />
      <circle cx="48" cy="52" r="8" fill={color} />
      {/* linhas de código ao redor */}
      <path d="M22 44 h10 M22 60 h14" stroke={PAL.line} strokeWidth="2" strokeLinecap="round" />
      <path d="M64 42 h10 M62 58 h12" stroke={PAL.line} strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

/* ---------- Lista vazia ---------- */
export function EmptyList({
  color = PAL.brand,
  accent = PAL.teal,
  size = 96,
  className,
}) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 96 96"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <rect x="16" y="16" width="64" height="64" rx="10" fill={PAL.surface} stroke={PAL.line} strokeWidth="2" />
      {/* linhas de lista vazias */}
      <path d="M26 30 h44 M26 46 h44 M26 62 h44" stroke={PAL.line} strokeWidth="2.5" strokeLinecap="round" />
      {/* marcadores dos itens */}
      <circle cx="22" cy="30" r="2" fill={color} />
      <circle cx="22" cy="46" r="2" fill={accent} />
      <circle cx="22" cy="62" r="2" fill={color} />
      {/* nó-faísca central */}
      <circle cx="48" cy="70" r="6" fill={accent} />
      <path d="M48 76 v4 M48 80 l3 3" stroke={accent} strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}

/* ---------- Sem projetos ---------- */
export function NoProjects({
  color = PAL.brand,
  accent = PAL.amber,
  size = 96,
  className,
}) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 96 96"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      {/* caixa/pasta aberta */}
      <path d="M20 34 h22 l6 -8 h28 v8" stroke={color} strokeWidth="2.5" strokeLinejoin="round" fill="none" />
      <path d="M20 34 h56 l-6 34 h-44 z" fill={PAL.surface} stroke={PAL.line} strokeWidth="2" strokeLinejoin="round" />
      {/* nó-faísca dentro */}
      <circle cx="48" cy="46" r="9" stroke={color} strokeOpacity="0.4" strokeWidth="2" />
      <circle cx="48" cy="46" r="5" fill={color} />
      <path d="M40 52 l4 -5 3 2 4 -8" stroke={accent} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </svg>
  );
}

/* ---------- Erro ---------- */
export function ErrorState({
  color = PAL.error,
  accent = PAL.flame,
  size = 96,
  className,
}) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 96 96"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <rect x="16" y="16" width="64" height="64" rx="12" fill={PAL.surface} stroke={PAL.line} strokeWidth="2" />
      {/* nó quebrado com halo */}
      <circle cx="48" cy="48" r="17" stroke={color} strokeOpacity="0.35" strokeWidth="2" />
      <circle cx="48" cy="48" r="10" fill={color} />
      {/* linha de código errada */}
      <path d="M34 34 l14 14 M48 34 l-14 14" stroke={accent} strokeWidth="3" strokeLinecap="round" />
      {/* marcador de linha */}
      <path d="M30 62 h20 M56 62 h12" stroke={PAL.line} strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}

/* ---------- Sucesso ---------- */
export function SuccessState({
  color = PAL.ok,
  accent = PAL.amber,
  size = 96,
  className,
}) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 96 96"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <rect x="16" y="16" width="64" height="64" rx="12" fill={PAL.surface} stroke={PAL.line} strokeWidth="2" />
      {/* nó com halo */}
      <circle cx="48" cy="48" r="17" stroke={color} strokeOpacity="0.35" strokeWidth="2" />
      <circle cx="48" cy="48" r="10" fill={color} />
      {/* check desenhado (faísca de acerto) */}
      <path d="M41 48 l5 5 9 -10" stroke={accent} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      {/* linhas de código passando */}
      <path d="M28 66 h12 M56 66 h12" stroke={PAL.line} strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}

/* ---------- Offline (offline é visível) ---------- */
export function OfflineState({
  color = PAL.brand,
  accent = PAL.info,
  size = 96,
  className,
}) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 96 96"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      {/* nuvem de dados / globo local */}
      <path d="M30 60 a14 14 0 0 1 2 -27 a18 18 0 0 1 34 3 a13 13 0 0 1 0 24 z" fill={PAL.surface} stroke={PAL.line} strokeWidth="2" strokeLinejoin="round" />
      {/* nó-faísca dentro da nuvem */}
      <circle cx="48" cy="48" r="8" fill={color} />
      <circle cx="48" cy="48" r="13" stroke={color} strokeOpacity="0.35" strokeWidth="2" />
      {/* pulso de sincronização */}
      <path d="M34 48 h6 l3 -6 4 12 3 -6 h6" stroke={accent} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      {/* base */}
      <path d="M28 72 h40" stroke={PAL.line} strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}

/* ---------- Badge / medalha (nó-faísca) ---------- */
/* Uso: <Badge tier="gold" /> — tiers: "bronze" | "silver" | "gold" | "xp" */
export function Badge({
  tier = "gold",
  size = 48,
  className,
  label,
}) {
  const map = {
    bronze: { ring: "#c98a5a", fill: "#9a5f34", ink: "#2a1608" },
    silver: { ring: "#c9c9d6", fill: "#9a9aad", ink: "#14141c" },
    gold: { ring: "#ffce69", fill: "#f0b429", ink: "#2b1d00" },
    xp: { ring: "#50dcca", fill: "#2bb8a6", ink: "#062a26" },
  };
  const c = map[tier] || map.gold;
  const informative = !!label;
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      role={informative ? "img" : undefined}
      aria-hidden={informative ? undefined : "true"}
      aria-label={informative ? label : undefined}
      focusable="false"
    >
      {informative && <title>{label}</title>}
      {/* fita inferior */}
      <path d="M16 40 l4 -4 4 4 4 -4 4 4 v-6 h-16 z" fill={c.fill} stroke={c.ring} strokeWidth="1.5" strokeLinejoin="round" />
      {/* medalha */}
      <circle cx="24" cy="20" r="13" fill={c.fill} stroke={c.ring} strokeWidth="2.5" />
      <circle cx="24" cy="20" r="8.5" stroke={c.ring} strokeOpacity="0.6" strokeWidth="1.5" />
      {/* nó-faísca no centro */}
      <circle cx="24" cy="20" r="4.5" fill={c.ink} />
      <path d="M21 23 l2 -2 1.5 1 2.5 -4" stroke={c.ring} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </svg>
  );
}

/* ---------- Padrões de fundo (SVG, tileable) ---------- */
/* Grade de pontos — motivo "anoitecer pixelado". */
export function PatternDots({
  color = PAL.brand,
  dot = 1.6,
  gap = 12,
  className,
}) {
  return (
    <svg
      className={className}
      aria-hidden="true"
      focusable="false"
      width={gap}
      height={gap}
      viewBox={`0 0 ${gap} ${gap}`}
    >
      <circle cx={gap / 2} cy={gap / 2} r={dot} fill={color} />
    </svg>
  );
}

/* Grade de linhas finas. */
export function PatternGrid({
  color = PAL.line,
  gap = 16,
  className,
}) {
  return (
    <svg
      className={className}
      aria-hidden="true"
      focusable="false"
      width={gap}
      height={gap}
      viewBox={`0 0 ${gap} ${gap}`}
      fill="none"
    >
      <path d={`M0 ${gap / 2} H${gap} M${gap / 2} 0 V${gap}`} stroke={color} strokeWidth="1" />
    </svg>
  );
}

/* Malha de nós conectados — o "nó-faísca" como padrão. */
export function PatternMesh({
  color = PAL.brand,
  gap = 24,
  dot = 1.4,
  className,
}) {
  return (
    <svg
      className={className}
      aria-hidden="true"
      focusable="false"
      width={gap}
      height={gap * 2}
      viewBox={`0 0 ${gap} ${gap * 2}`}
      fill="none"
    >
      <circle cx={gap / 2} cy={gap / 2} r={dot} fill={color} />
      <circle cx={gap / 2} cy={gap + gap / 2} r={dot} fill={color} />
      <path d={`M${gap / 2} ${gap / 2} V${gap + gap / 2}`} stroke={color} strokeOpacity="0.35" strokeWidth="1" />
    </svg>
  );
}

/* ---------- Horizonte roxo-âmbar (herança do sky.png) ---------- */
export function Horizon({
  color = PAL.brand,
  accent = PAL.amber,
  size = 160,
  className,
}) {
  return (
    <svg
      className={className}
      width={size}
      height={size * 0.5}
      viewBox="0 0 160 80"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      {/* camadas do anoitecer */}
      <rect y="56" width="160" height="24" fill={PAL.bg} />
      <path d="M0 56 h160 v-6 q-40 -6 -80 0 q-40 6 -80 0 z" fill={color} fillOpacity="0.4" />
      <path d="M0 44 h160 v-5 q-40 -5 -80 0 q-40 5 -80 0 z" fill={color} fillOpacity="0.2" />
      {/* luz âmbar discreta no centro */}
      <circle cx="80" cy="54" r="3" fill={accent} />
      {/* estrelas-nós */}
      <circle cx="30" cy="22" r="1.5" fill={color} fillOpacity="0.7" />
      <circle cx="120" cy="30" r="1.5" fill={color} fillOpacity="0.7" />
      <circle cx="90" cy="16" r="1.5" fill={color} fillOpacity="0.5" />
    </svg>
  );
}

/* ---------- Ilustração abstrata de Python (sem logo) ---------- */
/* Blocos empilhados + prompt ">>>" — formas genéricas, sem marca oficial. */
export function IllustrationPython({
  color = PAL.brand,
  accent = PAL.teal,
  size = 120,
  className,
}) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 120 120"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      {/* bloco superior */}
      <rect x="24" y="20" width="72" height="40" rx="10" fill={PAL.surface} stroke={PAL.line} strokeWidth="2" />
      <path d="M34 34 h40 M34 44 h28" stroke={color} strokeWidth="2.5" strokeLinecap="round" />
      {/* prompt >>> dentro */}
      <path d="M34 54 h22" stroke={accent} strokeWidth="2.5" strokeLinecap="round" />
      {/* bloco inferior */}
      <rect x="34" y="68" width="52" height="34" rx="10" fill={PAL.surface} stroke={PAL.line} strokeWidth="2" />
      <path d="M44 82 h24 M44 92 h16" stroke={color} strokeWidth="2.5" strokeLinecap="round" />
      {/* nó-faísca conectando */}
      <circle cx="24" cy="72" r="4" fill={accent} />
      <path d="M24 76 v6" stroke={accent} strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}

/* ---------- Ilustração abstrata de JavaScript (sem logo) ---------- */
/* Chaves { } + nó-faísca — formas genéricas, sem marca oficial. */
export function IllustrationJS({
  color = PAL.brand,
  accent = PAL.amber,
  size = 120,
  className,
}) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 120 120"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      {/* chave de abertura */}
      <path d="M34 24 q10 0 10 10 v16 q0 8 8 8 q-8 0 -8 8 v16 q0 10 -10 10" stroke={color} strokeWidth="3.5" strokeLinecap="round" fill="none" />
      {/* chave de fechamento */}
      <path d="M86 24 q-10 0 -10 10 v16 q0 8 -8 8 q8 0 8 8 v16 q0 10 10 10" stroke={color} strokeWidth="3.5" strokeLinecap="round" fill="none" />
      {/* nó-faísca no centro */}
      <circle cx="60" cy="60" r="14" stroke={accent} strokeOpacity="0.4" strokeWidth="2" />
      <circle cx="60" cy="60" r="7" fill={accent} />
      <path d="M54 68 l4 -6 3 2 5 -9" stroke={PAL.bg} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </svg>
  );
}

/* ---------- Moldura de mockup (baseada no app real) ---------- */
export function MockupFrame({
  color = PAL.brand,
  accent = PAL.amber,
  size = 200,
  className,
}) {
  return (
    <svg
      className={className}
      width={size}
      height={size * 1.9}
      viewBox="0 0 200 380"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      {/* corpo do aparelho */}
      <rect x="30" y="20" width="140" height="340" rx="24" fill={PAL.bg} stroke={PAL.line} strokeWidth="2" />
      {/* notch */}
      <rect x="80" y="28" width="40" height="7" rx="3.5" fill={PAL.line} />
      {/* barra de status */}
      <circle cx="46" cy="34" r="2" fill={accent} />
      <path d="M54 30 h30" stroke={PAL.line} strokeWidth="2" strokeLinecap="round" />
      {/* cabeçalho do app */}
      <path d="M44 60 h112 M44 74 h64" stroke={color} strokeWidth="2.5" strokeLinecap="round" />
      {/* cartão de lição */}
      <rect x="44" y="92" width="112" height="60" rx="10" fill={PAL.surface} stroke={PAL.line} strokeWidth="2" />
      <circle cx="58" cy="112" r="6" fill={color} />
      <path d="M70 108 h52 M70 118 h38" stroke={PAL.line} strokeWidth="2.5" strokeLinecap="round" />
      {/* nó de trilha */}
      <circle cx="100" cy="196" r="10" stroke={color} strokeOpacity="0.4" strokeWidth="2" />
      <circle cx="100" cy="196" r="5" fill={color} />
      {/* código */}
      <path d="M44 226 h70 M44 240 h52 M44 254 h64" stroke={PAL.line} strokeWidth="2.5" strokeLinecap="round" />
      {/* faísca de execução */}
      <path d="M44 296 h40" stroke={accent} strokeWidth="2.5" strokeLinecap="round" />
      {/* barra de ação na base */}
      <rect x="44" y="318" width="112" height="30" rx="15" fill={color} />
    </svg>
  );
}
