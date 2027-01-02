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
