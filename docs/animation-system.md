# Sistema de animação — DevMind 1.4.0 "Motion Experience"

> **Em uma frase:** o movimento do DevMind existe para **explicar**: de onde veio a tela, o que mudou, o que respondeu ao toque. Cada animação tem causa, direção e duração proporcional à distância — e nada anima se o usuário pedir menos movimento.

<!-- AGENTE 04: inicio -->

## Sistema de animação

### 1. Decisão: CSS + Web Animations API nativa (sem biblioteca)

**Escolha:** **CSS (tokens do agente 03) + Web Animations API (WAAPI) nativa**, com um módulo JS próprio (`motion.js`) e um arquivo de utilitários (`motion.css`). **Motion for React (`motion` / ex-`framer-motion`) não foi instalado.**

| Critério | CSS + WAAPI nativo | Motion for React (`motion@15.1.0`) |
|---|---|---|
| Peso no repositório | **0 KB** de dependência; `motion.js` ≈ 18 KB de código-fonte, ~5 KB gzip; `motion.css` ≈ 8 KB, ~2 KB gzip | `motion` + `motion-dom` + `motion-utils` ≈ **3,2 MB descompactados** (`du -sh` local: 835K + 2,0M + 333K; `dist.unpackedSize` do `motion` = 1.124.334 B), só parte no bundle, mas exige `npm install` e atualiza `package-lock.json` |
| Requisitos da 1.4.0 | Entrada/saída, stagger, número (countUp), pulse, reveal ao rolar, feedback, loading, skeleton, gráfico — **todos cabem** em `transform`/`opacity` com WAAPI | Mesmos recursos + layout animations/géstures/springs físicas, que o design do agente 01 **proíbe** (nada de bounce, "passar do ponto" exceto +4% no acerto) |
| Stack | App é React + CSS puro (Vite), sem dependência de animação; o site é React 19 + Vite 8. Ambos já suportam CSS `@import` e `element.animate()` (Chrome 36+, WebView Android 9+) | API React-first; exigiria wrappers em cada componente e contexto `MotionConfig` |
| `prefers-reduced-motion` | Resolvido pelos tokens do agente 03 (um bloco `@media` zera tudo) + checagem `motionReduced()` no JS + regras no `motion.css` | Resolvido por hook/`MotionConfig reducedMotion="user"` — equivalente |
| Interop | Funciona igual no app e no site, em HTML/CSS puro | Só em React |
| Manutenção | Código nosso, ~500 linhas, sem breaking changes externos | Atualizações periódicas, árvore de dependências |
| Ganho que **não** temos | — | Orquestração complexa (`useAnimate` sequences), `AnimatePresence`, `layoutId`, drag, spring física — **não necessários** para o catálogo daqui |

**Quando reconsiderar:** se um agente (ex.: 13 Laboratório, 15 Estatísticas ou 22 Hero) precisar de animação de layout compartilhada (`layoutId`), gesto de arrastar ou spring física real, avaliar `motion` com justificativa medida de bundle e apenas naquele ponto de entrada (import dinâmico). Até lá, **não instale** nem use `framer-motion`/`motion`.

**View Transitions API** (transição entre telas): disponível no Chrome/WebView 111+; usada de forma progressiva pelos agentes 08/10 via CSS (`@view-transition`/`view-transition-name`) com fallback para `.m-page`/`animateIn`. Sem dependência.

### 2. Princípios

1. **Movimento orgânico** — curvas suaves, desacelerando no final (`--ease-out` em entradas, `--ease-in` em saídas). Sem quique, sem rotação decorativa. Exceção única: `--ease-pop` no feedback de acerto (escala 1 → 1.04 → 1).
2. **Causa-efeito** — todo movimento mostra o que causou e para onde vai. Entra **de baixo** (empilhamento) ou **da direita** (avanço de lição); sai pelo caminho inverso. Se não explica nada, é só fade.
3. **Duração pela distância** — quanto mais longe o elemento viaja, mais tempo leva, mas sempre entre 120 ms e 320 ms. `motion.js → durationForDistance(px)` devolve por faixa: ≤ 8 px → 120 ms; ≤ 16 → 140; ≤ 24 → 160; ≤ 40 → 180; ≤ 80 → 220; acima → 320 (`--motion-slow`).

   | Distância | Exemplo | Duração |
   |---|---|---|
   | 6 px (`DISTANCE.nudge`) | troca de linha, aba ativa | 120 ms (`--motion-fast`) |
   | 12 px (`DISTANCE.small`) | cartão, item de lista | 140 ms |
   | 20 px (`DISTANCE.medium`) | painel, sheet parcial | 160 ms |
   | 32 px (`DISTANCE.large`) | tela inteira, avanço de lição | 180 ms → com `--motion-slow` (320 ms) em transição de tela |
   | Opacidade pura (`direction:"fade"`) | troca de texto | 120–200 ms |
4. **Rápido no toque, calmo na leitura** — resposta ao toque em **≤ 100 ms** (início visível), conclusão em até 320 ms. Nada bloqueia o usuário esperando animação.
5. **Um movimento por vez** — uma animação dominante por tela; listas usam stagger curto (passo 40 ms, teto 320 ms) e itens além do 8º entram juntos.
6. **Só `transform` e `opacity`** — nunca `width`, `height`, `top`, `left`. Progresso usa `scaleX` (`.m-progress`), barras usam `scaleY` (`.m-grow`), desenho SVG usa `stroke-dashoffset` (`.m-draw`).
7. **Reduced-motion é padrão de código** — nenhuma animação é condição para ver conteúdo ou entender estado.

### 3. Tokens usados (do agente 03)

| Token | Valor | Uso na animação |
|---|---|---|
| `--motion-fast` | 120 ms | toque, chip, aba, saída, troca de cor |
| `--motion-med` | 200 ms | entrada de cartão/lista, abertura de painel, sheet parcial |
| `--motion-slow` | 320 ms | transição de tela, conclusão de lição, expansão de trilha |
| `--motion-fade` | 0 ms (100 ms só em reduced-motion) | fade seco de transição de tela permitido em reduced-motion |
| `--ease-out` | `cubic-bezier(.22,1,.36,1)` | entradas, aberturas, **tudo que aparece** |
| `--ease-in` | `cubic-bezier(.4,0,1,1)` | saídas, fechamentos |
| `--ease-in-out` | `cubic-bezier(.65,0,.35,1)` | movimento no lugar (indicador de aba) |
| `--ease-pop` | `cubic-bezier(.34,1.56,.64,1)` | **só** feedback de acerto (`.m-pulse`, `pulse()`) |
| `--shadow-4` | luz roxa | brilho opcional do `pulse({ glow: true })` |
| `--surface-2`, `--brand-wash` | — | `.m-skeleton` e seu brilho |
| `--radius-sm` | 8 px | cantos do `.m-skeleton` |

Distâncias ficam em `motion.css` como `--m-d-nudge/small/med/large` (6/12/20/32 px) e em `motion.js` como `DISTANCE`. Nenhum hex ou duração solta fora de token.

### 4. Catálogo de padrões

Arquivos: **`/root/DevMind/motion.js`** (helpers) · **`/root/DevMind/motion.css`** (classes) · importados por `style.css` (app) e `site/src/styles.css` (site) via `@import` na 1ª linha.

#### 4.1 Entrada

| Padrão | Onde usar | JS | CSS |
|---|---|---|---|
| Entrada padrão (12 px, fade) | cartão, item, chip | `animateIn(el, { direction: "up", distance: "small" })` | `.m-in` |
| Entrada de painel (20 px) | sheet parcial, painel, expansão | `animateIn(el, { direction: "up", distance: "medium" })` | `.m-in-out` |
| Entrada de tela (32 px, 320 ms) | troca de seção/lição | `animateIn(el, { direction: "up", distance: "large", duration: "slow" })` | `.m-in-page` |
| Avanço (da direita) | próxima lição, próximo passo | `animateIn(el, { direction: "left", distance: "large", duration: "slow" })` | `.m-in-page-right` |
| Prefixo "quase" — pop de cima | dialog, paleta de comando | `animateIn(el, { direction: "down" })` | `.m-in-down` |
| Escala | popover, tooltip | `animateIn(el, { direction: "scale" })` | `.m-in-scale` |
| Só fade | troca de texto/valor | `animateIn(el, { direction: "fade" })` | `.m-fade` |

#### 4.2 Saída

| Padrão | JS | CSS |
|---|---|---|
| Saída rápida (fade + 6 px para baixo) | `await animateOut(el, { direction: "down", remove: true })` | `.m-out` (remover no `animationend`) |
| Saída lateral | `animateOut(el, { direction: "left" })` | — |
| Saída em escala | `animateOut(el, { direction: "scale" })` | — |

`animateOut` devolve **sempre** `Promise<boolean>`: resolve `true` quando termina (ou é cortado por reduced-motion) e nunca rejeita.

#### 4.3 Página / tela

- `animateIn(tela, { distance: "large", duration: "slow" })` ao montar a tela; `animateOut` ao sair, aguardando a promise antes de trocar o conteúdo.
- Progresso/avanço: entra da direita (`direction: "left"`); voltar: `direction: "right"`.
- `.m-page` é o fade seco permitido em reduced-motion (`--motion-fade`), e também cobre View Transitions (`@view-transition`) com fallback: ver §7.
- O App do site já tem `.reveal` + IntersectionObserver (`site/src/App.jsx`). Para novos blocos, preferir `.m-reveal` + `playWhenVisible(el, (n) => n.classList.add("is-in"))`, que usa os tokens novos e não mexe no código existente.

#### 4.4 Lista com stagger

```js
// JS (recomendado quando a lista é dinâmica)
stagger(document.querySelectorAll(".lesson-card"), { step: 40, max: 320, distance: "small" });
// CSS (lista estática): adicione --m-i no item
// <li className="m-stagger"><span style={{ "--m-i": 0 }}>…</span>…</li>
```
Passo **40 ms**, teto **320 ms** (8 itens). Itens além do 8º entram junto. Em reduced-motion tudo aparece de uma vez.

#### 4.5 Feedback

| Situação | Padrão | Como |
|---|---|---|
| Toque em botão | escala 0.98 por 120 ms (`--motion-fast`) | CSS do agente 05 (`:active { transform: scale(.98) }`) com `transition: transform var(--motion-fast) var(--ease-out)` |
| **Acerto** | `pulse(el, { scale: 0.04, duration: 240, glow: true })` ou `.m-pulse` — **escala 1 → 1.04 → 1**, `--ease-pop`, brilho `--shadow-4` | `motion.js`; CSS `.m-pulse` |
| Valor atualizado (XP, sequência) | `.m-flash` / `countUp` | `motion.css` / `motion.js` |
| Erro | shake **não**; o erro é sinalizado por cor (`--error`) + texto (voz do agente 01) + um fade curto | `.m-fade` na mensagem |
| Aba indicador | `transition: transform var(--motion-med) var(--ease-in-out)` | agente 08 |

#### 4.6 Loading

- Spinner: `.m-spin` (800 ms linear infinito, conforme agente 01 §9) ou `spinner(el)` para ativar/desativar. Em reduced-motion vira estático — o texto ("Executando…") informa o estado.
- Sem ponto animado: "Executando…" fica fixo (voz do agente 01).
- Botão carregando: spinner + `aria-busy="true"`, sem animar altura do botão.

#### 4.7 Skeleton

```html
<div class="m-skeleton" style="height: 18px; width: 60%"></div>
```
`.m-skeleton` usa `--surface-2` + shimmer `--brand-wash` (1,4 s ease-in-out). Em reduced-motion o shimmer se desliga e fica o bloco cinza. Use só enquanto o conteúdo real **ainda não** chegou (dados locais do IndexedDB resolvem em milissegundos — skeleton apenas para Pyodide/worker e sincronização).

#### 4.8 Número (contador)

```js
playWhenVisible(el, (n) => countUp(n, { from: 0, to: 1200, suffix: " XP", duration: 600 }));
```
- Tabular (`font-variant-numeric: tabular-nums`) obrigatório no elemento.
- `preserveWidth` fixa `min-width` na largura final para o número não "pular".
- Ao final grava o valor exato (`to` formatado em `pt-BR`, milhar com ponto).
- Reduced-motion / SSR: grava o texto final direto.
- Tempo de contagem: 400–600 ms, nunca > 800 ms; contadores pequenos (≤ 5) não animam.

#### 4.9 Gráfico

- Barras: `.m-grow` (`transform-origin: bottom`) com `--m-delay: calc(var(--i) * 40ms)`, cresce de `scaleY(0)` a 1 em `--motion-slow`.
- Linha/anel: `.m-draw` com `--m-len` (comprimento do traço) em `stroke-dashoffset` 600 ms `--ease-out`; anel de progresso: `stroke-dasharray` + transição de `stroke-dashoffset` com `--motion-slow`.
- Progresso: `.m-progress` com `style={{ "--m-v": 0.72 }}` (scaleX).
- Mapa de calor: só opacidade (sem escala por tile).
- Reduced-motion: todas as classes acima cortam para o estado final.

### 5. Acessibilidade — reduced-motion

Três camadas, todas obrigatórias e já implementadas:

1. **Tokens (agente 03)** — `@media (prefers-reduced-motion: reduce)` em `style.css` zera `--motion-fast/med/slow` (0.01 ms), `--motion-fade = 100 ms` e curvas → `linear`. Qualquer CSS que use os tokens respeita sozinho. No site, o bloco equivalente (zera `--motion-fast/med/slow`, linear em `--ease-in/in-out`) + `*.{animation-duration:.001ms !important}`.
2. **JS (`motion.js`)** — `motionReduced()` consulta `prefers-reduced-motion` **e** `data-motion="reduced"` no `<html>` (preferência do perfil, agente 18; `data-motion="full"` força cheio). Com reduzido: `animateIn/stagger/pulse` colocam o estado final e retornam `null`/`[]`; `animateOut` corta e resolve; `countUp` grava o valor final; `duration()` devolve 0; `playWhenVisible` continua chamando o callback (para o estado final). **Reduced-motion nunca esconde conteúdo.**
3. **CSS (`motion.css`)** — além dos tokens, um bloco `@media` + `:root[data-motion="reduced"]` anulam `animation`/`transform` das classes `.m-*` e deixam `opacity: 1`. Único movimento que sobra: `.m-page` (fade `--motion-fade`, 100 ms).

Regras:

- Nunca use `animation` como única forma de mostrar estado (cor + texto + `aria-live` sempre).
- Nada de `autoplay` infinito decorativo; `m-spin` é a única animação infinita permitida (estado de carregamento).
- Foco e leitores de tela: animações só em `transform`/`opacity` não disparam mudanças de layout; `aria-live="polite"` em contadores e toasts.
- SSR/Node: importar `motion.js` não toca em `window`/`document` (verificado com `node -e "import('./motion.js')"`); todas as funções devolvem valor inofensivo sem DOM.

### 6. API de `motion.js` (resumo)

| Função | Devolve | Uso |
|---|---|---|
| `animateIn(alvo, opts)` | `Animation \| null` | entrada em `transform` + `opacity`; `opts`: `direction` (`up`/`down`/`left`/`right`/`scale`/`fade`), `distance` (px ou `nudge`/`small`/`medium`/`large`), `duration` (`fast`/`med`/`slow`\|ms; **se omitido**, deriva da distância via `durationForDistance`), `ease` (`out`/`in`/`inOut`/`pop`), `delay`, `fill`, `onDone`, `id` |
| `animateOut(alvo, opts)` | `Promise<boolean>` | saída; `remove: true` tira do DOM; `ease` padrão `"in"`, `duration` padrão `"fast"` (120 ms) |
| `stagger(alvos, opts)` | `Animation[]` | entrada em sequência; `step: 40`, `max: 320`, `from: "start"\|"end"` + opções de `animateIn` |
| `countUp(alvo, opts)` | handle `{cancel, finished}` \| `null` | contador; `from`, `to`, `duration`, `ease`, `format(n)`, `prefix`, `suffix`, `preserveWidth` |
| `pulse(alvo, opts)` | `Animation \| null` | feedback de acerto; `scale: 0.04`, `duration: 240`, `glow: false`, `ease: "pop"` |
| `playWhenVisible(alvo, cb, opts)` | `() => void` (cancelar) | dispara `cb(el)` ao entrar na viewport; `threshold: 0.2`, `rootMargin: "0px 0px -8% 0px"`, `once: true`, `each: false` |
| `motionReduced()` / `prefersReducedMotion()` | `boolean` | `true` se SO ou `data-motion="reduced"`; `false` sem DOM |
| `onMotionPreferenceChange(cb)` | `() => void` | observa mudança de `prefers-reduced-motion` |
| `duration(nome)` / `durationForDistance(px)` / `easing(nome)` | ms / ms / curva | leitura dos tokens (0/linear em reduzido) |
| `prepareEnter`, `clearMotionStyle`, `withClass`, `spinner` | — | utilidades para React (estado inicial, limpar inline, classes, spinner) |

Constantes exportadas: `DURATION`, `EASE`, `DISTANCE`.

### 7. Recomendações para os próximos agentes

- **05 Microinterações** — use `--motion-fast` + `--ease-out` em hover/press (`:active { transform: scale(.98) }`, nunca só hover); o "acerto" usa `.m-pulse`/`pulse()`. Não crie keyframes novos sem token; reaproveite `.m-flash`, `.m-progress`. Foco: `outline: 2px solid var(--focus-ring); outline-offset: 3px` (não animar outline).
- **06 Mascote** — estados (piscar, respirar, flutuar, pensar, apontar, celebrar) com `transform`/`opacity` nos sprites/SVG; pausar **todas** as animações em `prefers-reduced-motion` (use `.m-spin`-like regras próprias ou `motionReduced()`); `celebrar` pode usar `pulse()` uma vez (240–320 ms) e volta ao repouso; nunca animar durante a leitura de código. `node check.mjs` para validar.
- **07 Dashboard** — cartões entram com `stagger(..., { step: 40, max: 320 })`; números de XP/estatísticas com `countUp` disparado por `playWhenVisible`; anéis com `.m-draw`; skeleton só para dados assíncronos; grade bento usa `animateIn` (não animar layout de colunas).
- **08 Navegação** — indicador ativo deslizante com `transform` + `--motion-med var(--ease-in-out)`; transição de seção com `animateIn`/`animateOut` (direção pelo sentido da navegação); se usar View Transitions (`document.startViewTransition`), com fallback `.m-page` e checagem `motionReduced()`.
- **09 Trilhas** — nós e conexões: `.m-draw` nas linhas (comprimento via `--m-len`), nós com `stagger` por nível/setor, conclusão com `pulse` + `.m-flash` no selo; lista virtualizada (400 lições) **não** anima itens fora da viewport (`playWhenVisible(..., { each: true })`).
- **10 Lições** — etapas entram com direção (avanço: `left`, voltar: `right`, `distance: "large"`, `duration: "slow"`), explicações progressivas com `animateIn` 200 ms; comparação de respostas sem shake; destaque de código só cor/opacidade (não animar linhas do CodeMirror).
- **11 IDE / 12 Terminal** — **não** animar digitação, cursor, seleção, IME, teclado virtual, nem linhas do editor; estados de execução: `.m-spin` no ícone + texto fixo; "rodando" usa `--info`; testes passando: `.m-flash` na linha, sem autoplay em pisca; saída do terminal sem animação de scroll (usuário controla).
- **13 Laboratório** — passos determinísticos: destaque de linha/comparação/troca via `transition: transform var(--motion-med) var(--ease-out)` e classes `.m-flash`/`pulse`; velocidade do usuário controla a duração dos passos (120–320 ms entre passos); pausar/avançar/voltar sem animação quando o passo é manual; `prefers-reduced-motion` corta as transições mas mantém o estado final de cada passo.
- **14 Gamificação** — celebração: `pulse(cartão, { scale: 0.04, glow: true })` uma vez + `countUp` no XP (≤ 600 ms) + `.m-flash` no selo; sem confete contínuo, sem moedas girando; ámbar `--amber` só em conquista/XP.
- **15 Estatísticas** — gráficos com `.m-grow` (barras) / `.m-draw` (linhas e anéis) disparados por `playWhenVisible`; mapa de calor só opacidade; contadores com `countUp` e tabular-nums; dados reais, sem animação que esconda valores.
- **16 Orientador** — mensagens entram com `animateIn` (12 px) e `stagger` curto no histórico; indicador "digitando" = `.m-spin` ou 3 pontos via `opacity` (não em reduced-motion: estático).
- **17 Projetos** — cards com stagger; confirmação de exclusão entra com `.m-in-scale` (`--motion-med`), saída com `animateOut`; renomear/duplicar com `.m-flash` no item.
- **18 Perfil** — implemente a intensidade de animação gravando `data-motion="reduced" | "full" | ""` em `<html>` (vazio segue o SO); o `motion.js` e o `motion.css` já reagem a isso. Preferências de fonte não dependem de animação.
- **21/22 Hero / 23 Scroll / 24 Playground** — hero: entradas com `animateIn` em sequência (stagger 40 ms), digitação por `transform`/`opacity` sem travar o LCP, parallax moderado só com `transform` e desligado em reduced-motion; scroll: **nunca** sequestrar rolagem (sem hijacking), reveal com `.m-reveal`/`playWhenVisible` (o `App.jsx` já usa IntersectionObserver + `.reveal` — não altere o hook existente; adicione `playWhenVisible` nos novos blocos); progresso de leitura via `scaleX` (`.m-progress`); playground: Pyodide sob demanda com `.m-skeleton`/`.m-spin`, sem bloquear o primeiro render.
- **26 Performance** — priorize `transform`/`opacity`, evite `will-change` permanente em listas grandes, use `playWhenVisible` para não animar fora da viewport, `once: true`; bundle de animação atual ≈ 2 KB gzip no CSS + 5 KB gzip no JS.
- **27/28/29/30** — teste `prefers-reduced-motion: reduce` (Playwright `reducedMotion: "reduce"`) e `data-motion="reduced"`; confirme que nenhum painel/valor fica invisível; repita `npm run test:catalog`, `node --check motion.js` e `cd site && npm run build`.

### 8. Verificação executada por este agente

- `node --check motion.js` → OK; `import('./motion.js')` em Node (SSR) → OK, sem tocar em `window`.
- `npm run test:catalog` → **OK** (`40 módulos e desafios, 400 lições, 800 perguntas OK`).
- `cd site && npm run build` → **OK** (`vite v8.4.6`, 2274 módulos, 5,16 s; `index-*.css` 36,18 kB / gzip 8,40 kB; `index-*.js` 277,37 kB / gzip 85,83 kB) — após o `@import "../../motion.css"` no topo de `site/src/styles.css`; o CSS do bundle contém as classes `.m-*` (confirmado por `grep` no `dist/`).
- Build do app (`npx vite build`) → o CSS final inclui `motion.css` (`.m-in`, `.m-skeleton` presentes no bundle), mas **o build falha no JS** por dependência ausente no `node_modules` desta máquina: `@supabase/supabase-js` (pasta `node_modules/@supabase/` vazia; `Account.jsx` linha 8 importa o pacote) — **falha pré-existente de ambiente**, não causada por este agente; não instalado por restrição de escopo.
- `node --input-type=module` com DOM falso: `animateIn`/`animateOut`/`stagger`/`countUp`/`pulse`/`motionReduced`/`durationForDistance` exercitados em modo normal e em reduced-motion (`data-motion`/`prefers-reduced-motion`) → comportamento esperado (verificado nesta sessão).
- Smoke do site em navegador: Chromium local morre com SIGTRAP (bloqueio conhecido do ambiente, agente 29) — não declarado como aprovado.

<!-- AGENTE 04: fim -->

<!-- AGENTE 06: inicio -->
## Mascote DevMind (Agente 06)

O mascote é o componente `Pixel.jsx` (sprites originais em pixel art). Ele continua sendo exatamente o mesmo desenho; só ganhou estados animados. Sem props novas, renderiza como antes (`<svg>` com o sprite).

### API

| Prop | Tipo | Padrão | Descrição |
|---|---|---|---|
| `id` | número 0–7 | — | Sprite. `6` é o personagem „aluno" (corpo inteiro) e é o único que recebe olhos expressivos. |
| `color` | cor | — | Cor principal do sprite. |
| `size` | px | `38` | Largura e altura. |
| `estado` | chave de `ESTADOS` | `undefined` | Ativa a animação. Ausente ou inválido = comportamento original (retrocompatível). |
| `humor` | `normal`/`feliz`/`triste`/`confuso` | — | Vai para `data-humor` (gancho de CSS/telemetria visual; não muda o desenho). |
| `tamanho` | `g` | — | Escala visual (`pdm-tam-g`, 1,25×). |
| `aoRepetir` | booleano | `true` | `false` = toca uma vez (celebrar, erro, cumprimentar, fim). |
| `rotulo` | texto | nome do estado | Sobrescreve o `aria-label`. |

Os estados aparecem também como export `ESTADOS`. O estado ativo tem `role="img"`, `aria-label` e `data-estado`.

### Catálogo de estados

| Estado | Animação (keyframe) | Duração / tokens | Expressão (id 6) | Onde é usado |
|---|---|---|---|---|
| `idle` (repouso) | `pdm-breathe`: respira/estica suave | 3,2 s, `--ease-in-out`, infinito | olhos abertos | Qualquer mascote em tela sem atividade (ex.: escala de trilhas) |
| piscar | `pdm-blink`: olhos fecham por 1 frame a cada ciclo | 4,8 s, `steps(1)` | olhos fechados no quadro | Junto ao repouso, ícone do app / cabeçalho |
| `flutuar` | `pdm-hover`: sobe e desce | 2,6 s, `--ease-in-out`, infinito | abertos | Tela de início / estado vazio, mascote convidando a estudar |
| `observar` | `pdm-look`: flutua devagar e inclina | 4,8 s | olhos atentos (quadrados) | Enquanto o aluno digita no editor ou escolhe uma alternativa |
| `pensar` | `pdm-think`: balança a cabeça ±4° | 1,1 s, infinito | olhos „confuso" (pupila baixa) | Carregando, executando código, processando revisão |
| `celebrar` | `pdm-cheer`: pulo com escala + faíscas „nó-faísca" | `--motion-slow`, `--ease-pop`, 2× | olhos felizes (^ ^) | Acerto da questão, sequência/XP, exercício concluído |
| `erro` | `pdm-shake`: balança lateral com rotação | 420 ms, `--ease-out`, 1× | olhos tristes | Resposta errada, erro ao executar |
| `apontar` | `pdm-point`: desliza e inclina na direção da dica | 1,4 s, infinito | quer atento | Modo Sócrates (dica aberta) |
| `cumprimentar` | `pdm-wave`: aceno ±10° | 900 ms, 2× | olhos felizes | Primeira visita, saudação da tela inicial |
| `fim` | `pdm-fim`: pulo duplo + nó-faísca com brilho + anel | 1,2 s, `--ease-pop`, 1× | olhos felizes | Fim de trilha / todas as lições concluídas |

### Movimento e acessibilidade

- Todos os keyframes e classes `.pdm-*` vivem em `Pixel.jsx` (objeto `css`), injetados uma vez em `<head>` como `<style data-pdm="agent06">`. Não há bibliotecas novas.
- Depende dos tokens do Agente 03 (`--motion-fast/med/slow`, `--ease-out/in/in-out/pop`) com fallback embutido.
- `@media (prefers-reduced-motion: reduce)` desliga `animation` e `transition` de `.pdm` e filhos: o mascote fica parado no estado final. O piscar periódico também é desligado.
- O arquivo `style.css` só recebeu um gancho de hover/foco (`.pdm-cara` dentro de botão) limitado a `hover:hover` e `no-preference`.
- Estados de ação `aoRepetir={false}` disparam uma vez (`pdm-umavez`); o consumidor remonta com `key` para repetir.

### Exemplos de uso

```jsx
<Pixel id={6} color="#b096ff" size={39} estado="celebrar" aoRepetir={false} />
<Pixel id={6} color="#b096ff" estado="pensar" />
<Pixel id={7} color="#ab8aff" size={37} estado="cumprimentar" aoRepetir={false} />
```

### Limitações

- Olhos expressivos apenas no sprite 6 (personagem „aluno"); os demais sprites recebem só a animação de corpo.
- As telas (`src.jsx`) ainda não foram ligadas aos estados — a API está pronta; a integração por tela depende dos agentes de UI (ex.: 05/07/08).
- `npm run build` falha de forma independente por `@supabase/supabase-js` não instalado em `Account.jsx` (fora do escopo do mascote).

<!-- AGENTE 06: fim -->
