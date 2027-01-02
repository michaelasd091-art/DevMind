# Identidade gráfica — DevMind 1.4.0 "Motion Experience"

<!-- AGENTE 25: inicio -->

> **Em uma frase:** a identidade gráfica da 1.4.0 gira em torno do motivo **"nó-faísca"** — um nó de trilha (círculo com halo fino) que vira um traço de código quando o aluno avança. Tudo é original, geométrico, abstrato e feito em blocos de 4 px ("pixelado de alta resolução"), com a paleta restrita do design system (roxo, teal, âmbar, linha e superfície). **Nenhum** ativo, logo, mascote ou traço de terceiros foi copiado.

Alinhado à direção criativa do agente 01 (`docs/design-system.md`, seção 9) e à pesquisa do agente 02. Os tokens de cor usados são os do `:root` de `site/src/styles.css` / `style.css`: `--brand #b698ff`, `--teal #50dcca`, `--amber #ffce69`, `--ok #76e2b8`, `--error #ffa388`, `--info #75b6ff`, `--border #2b2b36`, `--surface #191920`, `--bg #101015`, `--cta-ink #1b1033`.

## 1. Componentes SVG (React) — `site/src/sprites.jsx`

Adicionados **sem remover** os exports existentes (`sprites`, `Pixel` padrão). Todos retornam `<svg>` original, compacto, sem dependência externa.

| Componente | Uso recomendado | Acessibilidade |
|---|---|---|
| `NodeSpark` | Motivo de marca (nó-faísca). Ícone de conquista/destaque, favicon, marca d'água. Props: `color`, `accent`, `size`, `label`. | Decorativo por padrão (`aria-hidden`). Com `label` vira `role="img"` + `aria-label` + `<title>`. |
| `EmptyState` | Estado vazio genérico (painel de código com nó central). | Decorativo (`aria-hidden`). |
| `EmptyList` | Histórico/lista vazia ("Nenhuma execução ainda"). | Decorativo. |
| `NoProjects` | "Sem projetos". | Decorativo. |
| `ErrorState` | Erro / execução que falhou. | Decorativo. |
| `SuccessState` | Acerto / lição concluída (check + âmbar). | Decorativo. |
| `OfflineState` | Estado offline ("Você está offline — tudo continua funcionando"). | Decorativo. |
| `Badge` | Medalhas/badges por tier: `tier="bronze"｜"silver"｜"gold"｜"xp"`. Props: `size`, `label`. | Decorativo por padrão; com `label` vira `role="img"`. |
| `PatternDots` | Padrão de pontos tileable (fundo). | Decorativo. |
| `PatternGrid` | Grade de linhas finas tileable. | Decorativo. |
| `PatternMesh` | Malha de nós conectados (nó-faísca como padrão). | Decorativo. |
| `Horizon` | Horizonte roxo-âmbar (herança do `sky.png`). | Decorativo. |
| `IllustrationPython` | Ilustração abstrata de Python (blocos + `>>>`), sem logo oficial. | Decorativo. |
| `IllustrationJS` | Ilustração abstrata de JavaScript (`{ }` + nó), sem logo oficial. | Decorativo. |
| `MockupFrame` | Moldura de aparelho baseada no app real (ex.: página de download). | Decorativo. |

### Regras de uso
- **Cor:** todas as peças herdam a paleta por props com default da marca; passe `color="currentColor"` se quiser herdar do contexto (funciona porque o `fill`/`stroke` usam a prop).
- **Tamanho:** o `size` controla `width`/`height`; o `viewBox` escala sem perda. Ilustrações de estado vazio: 96 px; ícone de estado vazio: 32–64 px.
- **Movimento:** as peças são estáticas por design; qualquer animação (ex.: check desenhando, faísca pulsando) deve respeitar `prefers-reduced-motion` (ver `docs/design-system.md`, seção 7).
- **Acessibilidade:** SVG puramente decorativo é `aria-hidden="true" focusable="false"`. SVG com significado usa `role="img"` + `aria-label` + `<title>` (via prop `label` em `NodeSpark` e `Badge`).

## 2. Arquivos SVG avulsos (servidos como `background-image` / ícones)

Total **~2,3 KB** (bem abaixo do teto de 300 KB). São standalone, sem recursos externos.

| Arquivo | Papel | Peso |
|---|---|---:|
| `site/public/img/pattern-dots.svg` | Tile 12×12 de pontos roxos (fundo). | 154 B |
| `site/public/img/pattern-grid.svg` | Tile 16×16 de grade fina (fundo). | 150 B |
| `site/public/img/pattern-mesh.svg` | Tile 24×48 de malha de nós conectados. | 262 B |
| `site/public/img/noh-faisca.svg` | Motivo de marca (sem fundo). | 433 B |
| `site/public/img/favicon.svg` | Favicon alternativo original (nó-faísca sobre `#101015`). | 426 B |
| `public/noh-faisca.svg` | Ícone da marca para o app Android (root `public/`). | 486 B |
| `public/noh-faisca-favicon.svg` | Favicon alternativo original (root `public/`). | 426 B |

> **Não quebra o existente:** os arquivos legados (`img/favicon.png`, `img/og.png`, `bot.png`, `sky.png` e os `shot-*.png`) foram mantidos intactos e continuam referenciados em `index.html`. Os novos SVGs foram adicionados ao lado, prontos para agentes 21–24 conectarem (`<link rel="icon" href="img/favicon.svg">`, `background-image: url(...)`, etc.).

## 3. Limitações e pontos para integração

- **Não alterei** `site/src/App.jsx`, `site/src/components/*`, `site/src/styles.css`, `style.css`, `index.html` nem `docs/design-system.md` (reservados aos agentes 21–24, 03 e 02). Os componentes novos existem em `sprites.jsx` e aguardam uso pelos componentes do site (estado vazio acionável, badges, download, etc.).
- **Web manifest** não foi criado: exigiria `<link rel="manifest">` no `index.html` (fora do meu escopo e sujeito a conflito com o agente 21/22). Fica a sugestão registrada para quem editar o `index.html`.
- **Sem render por navegador:** o ambiente tem Chromium instável (SIGTRAP) e Firefox sem protocolo de automação; a validação foi feita por **build real do Vite** + **render SSR de cada componente** via `react-dom/server` (16/16 renderizaram `<svg>` com `aria-hidden`/`role` corretos). A qualidade visual final precisa de conferência humana no browser.
- As ilustrações são **abstratas/generativas** (formas geométricas + sinais de código `>>>`, `{ }`, nós): deliberadamente não usam os logos oficiais de Python/JavaScript nem imagem de terceiros.

## 4. Validação executada

- `cd site && npm run build` → **OK** (vite 8.4.6, 2274 módulos, `dist/` gerado; assets novos copiados para `dist/img/`).
- Render SSR dos 15 componentes novos + `Pixel` legado → todos renderizam `<svg>`; `NodeSpark`/`Badge` com `label` → `role="img"`.

<!-- AGENTE 25: fim -->
