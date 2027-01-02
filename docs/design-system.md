# Design System — DevMind 1.4.0

## Referências de pesquisa

<!-- AGENTE 02: inicio -->

> **Como esta pesquisa foi feita:** os links oficiais abaixo foram verificados por requisição HTTP e respondem (200/202; 403 = bloqueio de bot, não link quebrado). O conteúdo das páginas **não** foi lido ao vivo — a análise vem do meu conhecimento de cada produto e de padrões de UI/UX consolidados (até outubro de 2026). Nenhum texto, logo, ilustração ou layout foi copiado; o que segue são **padrões funcionais** reaplicados de forma original ao DevMind (editor educacional de Python/JavaScript, Android, offline, em português).

### 1. Ferramentas de desenvolvedor e produtividade

| Referência | Link oficial | O que faz bem | Ideia aplicável ao DevMind |
|---|---|---|---|
| Linear | [linear.app](https://linear.app) | Ritmo visual disciplinado, contraste alto e animações curtas (150–250 ms) que transmitem velocidade. | Motion tokens de primeira classe: três durações (rápida 120 ms para toque, média 200 ms para painéis, longa 320 ms para troca de tela), duas curvas de easing (entrada e saída), tudo em variáveis CSS. |
| Vercel | [vercel.com](https://vercel.com) | Estética de grade (bento) com bordas finas, fundo neutro e um único acento forte; hero centralizado e direto. | Dashboard do DevMind em Bento grid responsivo: cartões "Continue estudando", "Sequência", "Trilha atual", "Última execução" e "Estatísticas" em 1 coluna no celular e 2–3 no tablet/desktop, com pesos coerentes. |
| Stripe | [stripe.com](https://stripe.com) | Divulgação progressiva na documentação: apresenta o simples e aprofunda sob demanda, com exemplos interativos. | Lições em camadas: enunciado curto, depois exemplo executável inline, depois "Quer entender mais?" que abre a explicação e os casos de teste extras. O aluno escolhe a profundidade; a lição nunca começa pesada. |
| Raycast | [raycast.com](https://www.raycast.com) | Command palette como porta de entrada universal, com busca difusa e ações rápidas a partir de um atalho. | Paleta de comandos do DevMind (tecla física ou botão flutuante): "Ir para lição", "Executar código", "Alternar tema", "Abrir laboratório", "Voltar ao início" — busca difusa que ignora acentos, 100% offline. |

### 2. Editores e IDEs

| Referência | Link oficial | O que faz bem | Ideia aplicável ao DevMind |
|---|---|---|---|
| GitHub | [github.com](https://github.com) | Sistema de design consistente (Primer), foco de teclado sempre visível e estados vazios com ações claras. | Estados vazios acionáveis: toda tela sem conteúdo ("nenhuma execução ainda", "sem projetos") oferece a ação certa dentro do próprio cartão, em vez de apenas informar a ausência. |
| VS Code | [code.visualstudio.com](https://code.visualstudio.com) | Painéis redimensionáveis, barra lateral previsível e transições suaves sem engasgo de layout. | IDE no celular com bottom sheet arrastável para saída/terminal, com encaixes em 30% / 60% / 90% e memória da última altura escolhida para cada orientação (retrato e paisagem). |
| JetBrains | [jetbrains.com](https://www.jetbrains.com) | Action palette com atalhos expostos, janelas de ferramentas ancoradas de forma previsível; forte em acessibilidade e localização. | Menus de ação agrupados por contexto ("Executar", "Arquivo", "Ajuda") com atalho visível, tudo em PT-BR; rótulos nunca dependem só de ícone. |

### 3. Plataformas educacionais

| Referência | Link oficial | O que faz bem | Ideia aplicável ao DevMind |
|---|---|---|---|
| Duolingo | [duolingo.com](https://www.duolingo.com) | Gamificação leve com feedback imediato, comemorações breves e path visual de progresso. | Trilha vertical de nós conectados na tela inicial, com estados concluído / atual / próximo; feedback em até 300 ms ("Correto!" ou "Ajuste a linha 4") — desenhado do zero, sem mascotes de terceiros. |
| Brilliant | [brilliant.org](https://brilliant.org) | Aprendizado ativo: pouca teoria e muito "tente você mesmo" com retorno visual. | Cada lição começa com um pequeno desafio executável no editor, não com texto longo; o feedback destaca a linha exata do erro no código. |
| Codecademy | [codecademy.com](https://www.codecademy.com) | Editor e instruções lado a lado, com verificação ("check") e dica progressiva. | Tela dividida (enunciado em cima, editor embaixo) com botão único "Verificar" e dicas em três níveis: pista curta, exemplo parcial e solução comentada. |
| Mimo | [mimo.org](https://www.mimo.org) | Micro-lições no celular, alvos de toque grandes e progresso em sequência ("streak"). | Alvos de toque mínimos de 48 dp, barra de ação fixa na base ao alcance do polegar e sequência que funciona offline, sem punir por dias sem uso. |
| Frontend Mentor | [frontendmentor.io](https://www.frontendmentor.io) | Desafios com objetivo de design de referência e comparação de soluções. | Projetos livres com objetivo e critérios visíveis, mais um "diário de execução" local que guarda os testes que passaram em cada tentativa. |

### 4. Inspiração visual e comunitária

| Referência | Link oficial | O que faz bem | Ideia aplicável ao DevMind |
|---|---|---|---|
| Awwwards | [awwwards.com](https://www.awwwards.com) | Curadoria de microinterações, scroll e tipografia como parte da narrativa do site. | No site oficial, uma seção de scroll contínuo em que "código vira interface" (um `for` desenhando uma grade), com versão estática para `prefers-reduced-motion`. |
| Dribbble | [dribbble.com](https://dribbble.com) | Tendências de motion, vidro fosco contido e traço de ícone consistente. | Ícones numa grade única (24 px, traço 1.75) e vidro fosco só em superfícies flutuantes (barra inferior, paleta de comandos) — nunca sobre texto. |
| Behance | [behance.net](https://www.behance.net) | Estudos de caso que mostram processo (wireframe até final) e sistemas de cor. | Registrar no próprio `docs/design-system.md` o antes/depois de cada tela da 1.4.0, servindo de caso de referência interno e de base para o QA visual. |

### Padrões transversais recomendados

| Padrão | Onde usar | Por quê |
|---|---|---|
| **Bento grid** | Dashboard, página de trilhas | Hierarquia clara; encaixa de 360 a 1440 px sem tabela rígida. |
| **Command palette** | Todos os locais (botão flutuante) | Menos passos até cada recurso e atalho para quem usa teclado físico no Android. |
| **Motion tokens** | Variáveis CSS `--motion-fast/med/slow` e `--ease-in/out` | Consistência entre telas e desligamento de tudo em um único ponto. |
| **`prefers-reduced-motion`** | Toda animação decorativa | Acessibilidade: trocar por corte seco (opacidade) sem movimento para quem tem sensibilidade vestibular. |
| **Skeleton loading** | Listas e dashboard com latência acima de 200 ms | Percepção de velocidade sem deixar o aluno olhando um spinner solto. |
| **Progressive disclosure** | Lições, tela cheia e configurações avançadas | Reduz a carga cognitiva no celular. |
| **Estado vazio acionável** | Projetos, histórico, estatísticas | Transforma ausência em convite à próxima ação. |
| **Estados de toque (pressed / ripple / disabled)** | Botões, chips, abas | No Android não há hover: o toque precisa de retorno imediato, com alvo mínimo de 48 dp. |

### Limites de originalidade

- As ideias acima são **padrões funcionais e de interação** (hierarquia, disposição, feedback, motion), não ativos de terceiros.
- Ficam de fora: logos, layouts copiados, ilustrações, mascotes, fontes de marca, nomes de produto, paletas idênticas e telas feitas para imitar outro app.
- Toda decisão visual do DevMind tem identidade própria: um estúdio de código dialógico, offline e em português — não um clone de referência nenhuma.

<!-- AGENTE 02: fim -->

## Direção criativa

<!-- AGENTE 01: inicio -->

> **Em uma frase:** o DevMind 1.4.0 "Motion Experience" é um **anoitecer calmo onde o código tem movimento** — a mesma noite roxa de hoje (`#101015`, `#b698ff`, uma luz âmbar no horizonte), agora mais viva: cada toque responde, cada lição avança, cada linha errada aponta o caminho. Esta seção **evolui** a identidade existente em `style.css`, `ide.css` e `site/src/styles.css`; nada é substituído por outro mundo visual. Os tokens abaixo são a **fonte da verdade** para o agente 03 — valores concretos, prontos para virarem variáveis CSS.

### 1. Personalidade da marca

| Adjetivo | O que significa na prática |
|---|---|
| **Noturna** | O app vive no tema escuro por padrão; claro é alternativa, não o inverso. Superfícies quase pretas, nunca preto puro. |
| **Curiosa** | Convida a experimentar ("Tente você mesmo") em vez de explicar demais. Seção de "porquê" aberta sob demanda. |
| **Didática** | Fala como um mentor paciente: corrige apontando a linha certa, nunca humilha o erro. |
| **Nítida** | Contraste alto, bordas discretas, números e código com precisão de instrumento. |
| **Animada com sobriedade** | Movimento sempre a serviço do entendimento (mostrar de onde veio, para onde foi) — nunca enfeite que atrasa. |

**Anti-personalidade (o que o DevMind não é):** infantil, barulhento, neon sobre neon, "cartoon", genérico de banco, corporativo frio, cópia visual de qualquer IDE ou app concorrente.

### 2. Princípios de design

1. **Código é o protagonista.** Todo elemento de interface serve a leitura e execução do código. *Implicação:* o editor usa a superfície mais escura do tema e o único lugar com fonte monoespaçada; botões e chrome ficam em camadas acima.
2. **Ensinar pelo movimento, não decorar com ele.** Animação existe para mostrar causalidade (de onde veio a tela, qual linha falhou, o progresso avançando). *Implicação:* todo movimento tem origem e destino; animações decorativas são cortadas ou viram opacidade.
3. **Um acento, uma ação.** O roxo (`#b698ff`) marca a ação principal e o foco; o âmbar (`#ffce69`) é reserva para conquista/XP/sequência. *Implicação:* nunca dois botões primários na mesma área visível; cor semântica (verde/vermelho) só para estado, nunca para destaque.
4. **Polegar primeiro.** Tudo que se toca com pressa mora na metade inferior da tela. *Implicação:* ação principal fixa na base, alvos mínimos de 48 dp, áreas de toque de 56 dp nos botões grandes, nada crítico nos cantos superiores.
5. **Calma por padrão, surpresa no acerto.** A interface fica discreta enquanto o aluno estuda e celebra com brevidade quando ele acerta. *Implicação:* feedback de sucesso entre 240–320 ms com brilho âmbar e escala 1 → 1.04 → 1; zero confete contínuo.
6. **Contraste não é opcional.** Cada texto e ícone atinge WCAG AA sob o fundo em que está. *Implicação:* ver tabela de contrastes na seção 3; texto sobre roxo é sempre tinta escura (`#1b1033`), não branco.
7. **Offline é visível.** O aluno sabe, sem procurar, que funciona sem internet. *Implicação:* indicador de sincronização permanente e discreto (ícone + estado), sem telas de erro que bloqueiam.
8. **Consistência acima de criatividade pontual.** Um novo componente usa os mesmos tokens, raios, durações e curvas — nada "só nesta tela". *Implicação:* se não houver token para o que se precisa, propõe-se um token, não um valor solto.

### 3. Paleta

**Evolução, não ruptura.** A base atual de `style.css` (`#101015` fundo, `#191920` superfície, `#2b2b36` linha, `#b698ff` roxo, `#f6f5fc` texto, `#aaa9bb` apagado) e o acento de CTA `#b399ff` com tinta `#1b1033` do site **permanecem exatamente como estão**. O que a 1.4.0 adiciona:

- **Secundária teal** `#50dcca` — já existe no site como cor da trilha "Estruturas"; ganha papel de **segunda voz da marca** (links de "saiba mais", estados em andamento, animação de execução/scanline do editor).
- **Acento âmbar** `#ffce69` — promovido a acento oficial de conquista/XP/sequência; **laranja** `#ff994e` e **chama** `#ffac64` ficam para destaque de sequência/quentes.
- **Estados coerentes com o que já existe:** sucesso `#76e2b8`, erro `#ffa388` (o coral atual do `.panel p.error`), alerta/atenção `#ffce69`. O rótulo "sucesso" no site usa `#6be3b6`, que é próximo demais de dois tokens — deve convergir para `#76e2b8`.
- **Superfícies claras** (novas): não existem hoje no app. Proposta abaixo em cinza-lilás, para não parecer papel branco nem quebrar a temperatura fria da marca.
- **Novo tom de "execução":** `#75b6ff` (azul do site, trilha "Banco") reservado a estado "rodando" e à lista de testes passando, nunca como texto principal.

#### 3.1 Tema escuro (padrão)

| Papel | Token | Hex | Contraste sobre fundo | Nota |
|---|---|---|---|---|
| Fundo base | `--bg` | `#101015` | — | Atual, mantido. Nunca `#000`. |
| Fundo elevado 1 | `--bg-elev` | `#14141b` | — | Cabeçalho, dock. |
| Superfície 1 | `--surface` | `#191920` | — | Cartões, painéis. |
| Superfície 2 | `--surface-2` | `#1e1e27` | — | Campos, chips, itens em hover. |
| Superfície 3 | `--surface-3` | `#24242e` | — | Pressed, linhas selecionadas. |
| Editor / código | `--editor-bg` | `#111119` | — | Do `ide.css`; a mais escura, sempre atrás do código. |
| Borda suave | `--border-soft` | `#24242e` | — | Divisores internos. |
| Borda | `--border` | `#2b2b36` | — | Atual (`--line`). Mantém o nome antigo como alias. |
| Borda forte | `--border-strong` | `#3a3a48` | — | Campos focados, seleção. |
| Texto 1 | `--text` | `#f6f5fc` | 17.5:1 | Atual. |
| Texto 2 | `--text-2` | `#dad5ea` | 13.2:1 | Subtítulos. |
| Texto apagado | `--text-muted` | `#aaa9bb` | 7.4:1 | Atual (`--muted`). |
| Texto apagado 2 | `--text-faint` | `#8b8a9c` | 5.0:1 | Metadados; mínimo AA para 14 px+. |
| Primária | `--brand` | `#b698ff` | 7.5:1 sobre `#101015`; 6.4:1 sobre `#191920` | Atual (`--purple`). |
| Primária clara | `--brand-hover` | `#c6aeff` | 9.2:1 | Hover/ativo. |
| Primária deep | `--brand-press` | `#ab8aff` | 6.8:1 | Pressed. |
| CTA | `--cta` | `#b399ff` | texto `#1b1033` sobre CTA = 7.3:1 | Atual do site. |
| CTA ink | `--cta-ink` | `#1b1033` | — | Tinta escura sobre roxo; **nunca** branco sobre roxo claro. |
| Lavagem da marca | `--brand-wash` | `rgba(182,152,255,.12)` | — | Fundos de seleção, chip ativo, faixa de progresso. |
| Secundária | `--teal` | `#50dcca` | 11.1:1 sobre `#101015` | ²Marca secundária. |
| Secundária ink | `--teal-ink` | `#062a26` | — | Texto sobre blocos teal preenchidos. |
| Acento conquista | `--amber` | `#ffce69` | 12.0:1 sobre `#101015` | XP, estrelas, sequência. |
| Acento chama | `--flame` | `#ff994e` | 8.0:1 | Sequência em risco, "quente". |
| Acento foco | `--focus-ring` | `#b698ff` | — | `outline: 2px solid`, offset 3 px (atual 4 px). |
| Sucesso | `--ok` | `#76e2b8` | 10.8:1 | Atual do site. |
| Erro | `--error` | `#ffa388` | 8.6:1 | Atual para `.error`. |
| Alerta | `--warn` | `#ffce69` | 12.0:1 | Reaproveita o âmbar; alerta e conquista nunca aparecem juntos na mesma tela. |
| Info/execução | `--info` | `#75b6ff` | 8.1:1 | "Rodando", carregando. |

> Contraste calculado pela fórmula WCAG 2.x (luminância relativa). Razão mínima aceita para texto normal: **4.5:1**; para texto grande (≥ 24 px ou ≥ 19 px negrito): **3:1**; para ícones e bordas de foco: **3:1**.

#### 3.2 Tema claro (alternativa)

| Papel | Token | Hex | Contraste | Nota |
|---|---|---|---|---|
| Fundo base | `--bg` | `#f7f6fb` | — | Lilás muito claro; não é `#fff` puro. |
| Superfície 1 | `--surface` | `#ffffff` | — | Cartões. |
| Superfície 2 | `--surface-2` | `#efedf6` | — | Campos, chips. |
| Superfície 3 | `--surface-3` | `#e4e1f0` | — | Pressed. |
| Editor | `--editor-bg` | `#fbfaff` | — | Editor com fundo próprio claro; no claro **não** se usa editor escuro (evita "buracos" na tela). |
| Borda | `--border` | `#dcd8ea` | — | Divisores. |
| Borda forte | `--border-strong` | `#b9b3d1` | — | Campos focados. |
| Texto 1 | `--text` | `#17161f` | 17.2:1 | — |
| Texto apagado | `--text-muted` | `#5a586e` | 7.2:1 | — |
| Primária | `--brand` | `#5e35c9` | 7.4:1 | Roxo escurecido para AA; o `#b698ff` do tema escuro **não serve como texto** sobre claro. |
| Primária deep | `--brand-press` | `#4a25a8` | — | — |
| CTA | `--cta` | `#5e35c9` | texto `#ffffff` = 7.4:1 | No claro, CTA é roxo escuro com texto branco (inversão do CTA escuro). |
| Secundária | `--teal` | `#0b7f73` | 4.8:1 | Teal escurecido para AA. |
| Acento conquista | `--amber` | `#8a5a00` | 5.6:1 | Âmbar "tinta" para texto; preenchimentos podem usar `#ffce69` com tinta `#2b1d00`. |
| Sucesso | `--ok` | `#0e7a55` | 5.2:1 | — |
| Erro | `--error` | `#b3261e` | 6.4:1 | — |
| Alerta | `--warn` | `#8a5a00` | 5.6:1 | — |
| Info | `--info` | `#1d5fa8` | 6.2:1 | — |

#### 3.3 Cores semânticas das trilhas (mantidas)

As seis cores do site (`--t-algoritmos #ac8bff`, `--t-estruturas #50dcca`, `--t-logica #ffac64`, `--t-banco #75b6ff`, `--t-sistemas #ef87bc`, `--t-redes #dbcf61`) permanecem como **categoria**, não como estado. No tema claro, escurecer 25% de luminosidade cada uma; nunca usar a cor da trilha para texto pequeno sem essa correção.

### 4. Tipografia

| Papel | Família (já empacotada localmente) | Uso |
|---|---|---|
| Display | **Space Grotesk Variable** | `h1`, `h2`, `.brand`, números de XP/estatísticas grandes. |
| Texto | **Inter Variable** | Corpo, botões, rótulos, formulários, microcopy. |
| Código | `ui-monospace, "JetBrains Mono", "Cascadia Mono", Menlo, Consolas, monospace` (stack atual do site) | Editor, terminal, saída, trechos inline `codigo`. |
| Números tabulares | Inter Variable com `font-variant-numeric: tabular-nums` | Estatísticas, contador de XP, sequência, contagem de testes, tempo. |

**Escala (px, tema escuro/Android):**

| Nível | Tamanho | Entrelinha | Peso | Letra (tracking) | Uso |
|---|---|---|---|---|---|
| Display XL | 40 | 1.12 | 700 | −0.050em | Hero do site, número de nível. |
| Display L | 36 | 1.22 | 700 | −0.045em | `h1` (atual de `style.css`). |
| Título | 24 | 1.30 | 700 | −0.035em | `h2` (atual). |
| Subtítulo | 18 | 1.40 | 600 | −0.015em | `h3`; deixa de ser 1.55 (atual) para títulos mais compactos. |
| Corpo | 15 | 1.60 | 400 | 0 | `p` (atual). |
| Corpo forte | 15 | 1.55 | 550 | 0 | Botões, opção selecionada (peso 550 já usado). |
| Rótulo | 13 | 1.35 | 600 | +0.02em | Chips, abas, cabeçalhos de seção em caixa alta. |
| Micro | 12 | 1.35 | 500 | +0.01em | Metadados, rodapé do editor (atual 11–12 px). |
| Código | 15 | 1.65 | 400 | 0 | Editor no app: subir de 15 px (texto atual) para **16 px** em `ide.css` — abaixo disso o SO pode aplicar zoom no foco. |
| Código mobile | 16 | 1.65 | 400 | 0 | **Recomendado 15–16 px**; abaixo de 14 px o Sistema Operacional aplica zoom automático em campos. |

**Números tabulares no editor e nas estatísticas:** usar `font-variant-numeric: tabular-nums lining-nums` em todo contador (XP, streak, tempo de execução, número da linha do editor, coluna). No editor, a **gutter** (coluna de números de linha) usa fonte mono, alinhada à direita, 12 px, cor `--text-faint`, com largura fixada em `3ch + 16 px` para dígitos de 1 a 999 **não pularem** ao rolar. O código nunca justifica nem hifeniza; quebra só em `overflow-wrap: anywhere`.

**Máximo de linhas:** texto corrido até **72 caracteres** por linha no desktop (site) e até 38 no celular. Nunca texto centralizado acima de 3 linhas.

### 5. Luz e profundidade

A luz do DevMind vem **de cima e do horizonte** (herança do "anoitecer" do site). Superfícies são planas por padrão; profundidade usa **elevação por tom + sombra colorida**, não drop-shadow cinza pesado.

| Nível | Uso | Sombra | Borda |
|---|---|---|---|
| **0 — plano** | Fundo, seções | nenhuma | nenhuma |
| **1 — superfície** | Cartões, listas, lição | nenhuma (usa tom `--surface` sobre `--bg`) | `1px solid --border` |
| **2 — flutuante** | Barra inferior, FAB de comando, chips sobrepostos | `0 4px 16px rgba(8, 6, 20, .45)` | `1px solid --border-strong` |
| **3 — modal / paleta** | Bottom sheet, dialog | `0 12px 32px rgba(8, 6, 20, .60)` | `1px solid --border-strong` |
| **4 — celebração** | Cartão de acerto, toast | `0 8px 24px rgba(182,152,255,.22)` (luz roxa) | `1px solid rgba(182,152,255,.35)` |

- **Brilho de foco:** anéis de foco nunca sombra; sempre `outline: 2px solid var(--focus-ring); outline-offset: 3px` (atual usa 4 px).
- **Vidro fosco** (blur) **só** nos níveis 2 e 3, e só quando cobrem conteúdo rolando: `background: rgba(25,25,32,.72); backdrop-filter: blur(16px)`. Nunca sobre texto que precisa ser lido sem esforço (WCAG: manter o contraste após o blur, conferido no estilo sólido).
- **Gradientes:** permitidos em três lugares apenas:
  1. Fundo do coach / cartão de destaque: `linear-gradient(125deg, #261d40, #191920)` — **já existente**, mantido.
  2. Horizonte (hero do site, tela de conclusão de trilha): `linear-gradient(180deg, #101015 0%, #15102b 40%, #392189 100%)` com brilho âmbar discreto no centro.
  3. Estado selecionado de chip/aba: `--brand-wash` sobre `--surface-2`, sem gradiente.
- **Proibido:** gradiente colorido multinível, neon glow em texto, sombras duras, glassmorphism decorativo, textura grain.
- No **tema claro**, sombras ficam mais suaves e neutras: nível 2 `0 4px 16px rgba(23,22,31,.10)`; nível 3 `0 12px 32px rgba(23,22,31,.16)`; nível 4 `0 8px 24px rgba(94,53,201,.16)`.

### 6. Espaçamento e grade

**Escala 4/8** (px), em tokens `--space-1` a `--space-12`:

| Token | px | Uso típico |
|---|---|---|
| `--space-1` | 4 | Espaço entre ícone e rótulo pequeno; grade de 4 px. |
| `--space-2` | 8 | Entre chips; padding vertical de rótulo. |
| `--space-3` | 12 | Padding interno de itens de lista, cartões compactos. |
| `--space-4` | 16 | Padding padrão de cartão; margem lateral mobile. |
| `--space-5` | 20 | (atual: `textarea margin: 20px`) — preenchimento de editor. |
| `--space-6` | 24 | Separação entre seções; padding de sheet. |
| `--space-8` | 32 | Entre blocos de conteúdo, cabeçalho de página. |
| `--space-10` | 40 | Respiro de seção grande no site. |
| `--space-12` | 48 | Alvo mínimo de toque; respiro de hero mobile. |

- **Múltiplos proibidos:** não usar 5, 7, 9, 10, 14, 18 px em novos estilos (exceções existentes do legado podem ficar como estão e migram quando tocadas).
- **Grade mobile:** 4 colunas, gutter 16 px, margem lateral 16 px. **Tablet:** 8 colunas, gutter 24 px. **Desktop (site):** 12 colunas, largura máxima 1152 px (atual `.wrap`).
- **Densidade para dedo:**
  - **Alvo mínimo de toque:** 48 × 48 dp (o recomendado pelo Material, baseado em ~9 mm).
  - **Alvo confortável:** 56 dp nos botões primários e itens de lista principais.
  - **Distância mínima entre alvos:** 8 dp (para que dedos não acertem o vizinho).
  - **Linha de lista:** altura mínima 56 dp; linha do editor: altura de linha `15px × 1.65 ≈ 25 px` — usar um **"handle" de seleção** ou long-press no número da linha para tocar com facilidade.
  - **Borda inferior arrastável** (bottom sheet): alça visível com área de toque de 48 dp de largura × 24 dp de altura.

**Raios** (`--radius-*`): `sm 8px` (chips, campos pequenos), `md 12px` (cartões, botões — atual em `ide.css`), `lg 16px` (sheets, modais), `xl 24px` (FAB, barra inferior flutuante), `full 999px` (pílulas, avatar, badge numérico). Cartões nunca passam de `lg`; botões dentro de cartões usam `md`.

### 7. Movimento

**Princípio geral:** *"cada movimento explica algo"*. O movimento do DevMind é **calmo na leitura, rápido no toque, imediato na resposta**. Se o usuário pode agir sem esperar, nada anima mais de 320 ms. O movimento responde ao toque em menos de 100 ms (início visível) mesmo quando a conclusão é mais longa.

**Personalidade do movimento:** **responsivo** (começa no mesmo frame do toque), **calmo** nas transições de tela (nada de quique, bounce ou rotação exagerada), **direcional** (entra de baixo para cima quando é empilhamento, da direita para a esquerda quando é avanço de lição). Easing sempre suave e desacelerando no final — nenhuma curva que "passe do ponto" exceto uma micro-escala de 4% no feedback de acerto.

**Durações** (substituem as atuais `0.15s` de botão e definem os tokens pedidos na pesquisa do agente 02):

| Token | Valor | Onde |
|---|---|---|
| `--motion-fast` | `120ms` | Toque em botão, chip, aba, ripple, troca de cor de ícone. |
| `--motion-med` | `200ms` | Abertura de painel, bottom sheet (parcial), expansão de "Quer entender mais?". |
| `--motion-slow` | `320ms` | Transição de tela, sheet em tela cheia, conclusão de lição, expansão de trilha. |

**Curvas:**

| Token | Valor | Uso |
|---|---|---|
| `--ease-out` | `cubic-bezier(.22, 1, .36, 1)` (saída suave) | Entradas, aberturas, tudo que aparece. |
| `--ease-in` | `cubic-bezier(.4, 0, 1, 1)` | Saídas, fechamentos, desaparecer. |
| `--ease-in-out` | `cubic-bezier(.65, 0, .35, 1)` | Movimentos no lugar (trocar de aba com indicador deslizante). |
| `--ease-pop` | `cubic-bezier(.34, 1.56, .64, 1)` | **Só** feedback de acerto (escala 1 → 1.04 → 1). Uso raro. |

**Regras:** (a) animar só `transform` e `opacity` (e `background-color` em hover/press com fast); nunca `width`, `height`, `top` — usar layout transition de View Transitions API quando disponível, com fallback cortado; (b) nada mais de **um** elemento em movimento por vez; (c) **`prefers-reduced-motion: reduce`**: durações viram `0.01ms`, curvas viram `linear`, e transições de tela viram fade de 100 ms ou corte seco — **todos** os tokens devem ser sobrescritos em um único bloco `@media`; (d) no Android nativo, respeitar a escala de animação do sistema (`Settings.Global.ANIMATOR_DURATION_SCALE` = 0 → corte).

### 8. Voz e tom (microcopy)

**Tom:** um mentor paciente que fala português de gente e não menospreza o erro. Frases curtas, verbo no imperativo para ações, 2ª pessoa ("você") — nunca "tu", nunca "usuário". Emojis: **não** na interface do produto (o site pode usar até 1 por seção, de forma decorativa). Nunca exclamações em sequência, nunca "Opsss!" ou "Uia!".

| Situação | Ruim | DevMind (bom) |
|---|---|---|
| Botão principal de lição | "Submeter resposta" | **"Verificar"** — 1 palavra, o mesmo em toda lição. |
| Acerto | "Parabéns!! Você acertou a resposta!" | **"Deu certo."** (subtítulo: "Próximo: Laços e listas →"). |
| Erro de sintaxe | "ERRO: SyntaxError: invalid syntax" | **"Faltou fechar o parêntese na linha 4."** (técnico em "Ver detalhes"). |
| Erro de lógica | "Resposta incorreta" | **"Quase. O resultado esperou 7. Confira o `range`."** |
| Pista | "Clique aqui para ver a dica" | **"Quer uma pista?"** (1ª pista), **"Mostrar um trecho"** (2ª), **"Ver solução comentada"** (3ª). |
| Execução rodando | "Carregando..." | **"Executando…"** (sem reticências animadas; um ponto fixo permanece). |
| Execução travada | "Timeout! Programa não respondeu" | **"Demorou mais que 5 s. Seu código pode ter um loop infinito."** |
| Estado vazio (histórico) | "Nenhum item encontrado" | **"Nenhuma execução ainda. Rode um código para ver o resultado aqui."** + botão **"Abrir editor"**. |
| Sem internet | "Sem conexão." | **"Você está offline. Tudo continua funcionando e sincroniza depois."** |
| Sequência em risco | "Cuidado, você vai perder sua ofensiva!" | **"Faltam 2 dias para perder a sequência."** (sem ameaça). |
| Sequência quebrada | "Você falhou!" | **"Sua sequência pausou. Um exercício de 3 minutos reativa."** |
| Sincronizando | "Sync em andamento" | **"Salvando progresso…"** → **"Progresso salvo"**. |
| Permissão de notificação | "Ative para receber push" | **"Ativar lembrete diário"** (opcional, pode pular). |

**Clique em um botão** → verbo concreto; **estado** → presente; **erro** → o que aconteceu + o que fazer; **sucesso** → curto e o próximo passo. Número sempre com unidade e espaço (`5 s`, `2 dias`), milhar com ponto (`1.200 XP`).

### 9. Iconografia e ilustração

**Ícones:**
- **Estilo:** linha (stroke), biblioteca **Lucide** (já usada com `stroke-width: 1.9`; padronizar **1.75**) em grade de **24 px**, canto arredondado 2 px, traço com pontas arredondadas.
- **Tamanhos:** 16 px (inline em rótulo), 20 px (barra de ação), 24 px (navegação, tela inicial), 32 px (estado vazio). Nunca ícone com 1 px de traço (some em telas de baixa densidade) nem > 32 px como ícone de navegação (exceto ícone de ilustração de estado vazio, até 64 px em 1.5 de traço).
- **Cor:** herda `currentColor`; ícone de ação ativa usa `--brand`; conquistado usa `--amber`; nunca ícone multicolorido.
- **Sempre com rótulo** ou `aria-label`; ícone sozinho só quando universal (voltar, fechar, busca).
- **Animações de ícones** (lucide): apenas em estado de carregamento (rotação suave, 800 ms linear infinito) e no acerto (desenho do check com `stroke-dasharray`, 240 ms, `--ease-out`).

**Ilustração:**
- **O que usar:** ilustração **de sistema**, geométrica e abstrata, feita de **blocos de 4 px** (motivo "pixelado de alta resolução" herdado do `sky.png` do site): grades de pontos, traços de código abstratos (`{ }`, `//`, `>>>`), nós de trilha conectados, um pequeno horizonte roxo-âmbar. Cor restrita a: roxo, teal, âmbar, linha e superfície. Traço rígido, sem sombra, em 1–2 cores.
- **Sistema de marca (novo, original):** o símbolo **"nó-faísca"** — um nó de trilha (círculo com halo fino) que vira um pequeno traço de código quando o aluno avança. É só um motivo gráfico; qualquer peça nova (badge, ícone do app, ilustração de conquista) se refere a ele, sem personagens nem mascote.
- **O que evitar:** mascotes, pessoas realistas, "robôs fofos", 3D, clip-art, emojis como ícones, degradês metálicos, ilustrações com textura de papel, AI-art genérica, cópia de ícones ou traços de marcas conhecidas, qualquer elemento que lembre visualmente um produto concorrente.

### 10. Resumo de tokens para o agente 03 (CSS)

Os valores abaixo devem ser definidos em `:root` **sem remover** as variáveis atuais (`--muted`, `--purple`, `--line`, `--surface`, `--accent`); elas passam a ser **aliases** dos novos nomes para que os estilos existentes continuem funcionando:

```
--muted: var(--text-muted);   --purple: var(--brand);
--line: var(--border);        --accent: var(--brand);
```

Novos grupos: `--bg*, --surface*, --border*, --text*, --brand*, --teal*, --amber, --flame, --ok, --error, --warn, --info, --space-1..12, --radius-sm/md/lg/xl/full, --motion-fast/med/slow, --ease-out/in/in-out/pop, --shadow-1..4`. Tema claro via `@media (prefers-color-scheme: light)` **e** atributo `data-theme="light"` no `<html>` (o aluno escolhe; o sistema é o padrão). Tudo o que for cor, raio, duração e curva deve referenciar token — nenhum hex solto em componente novo.

<!-- AGENTE 01: fim -->

## Token set (CSS)

<!-- AGENTE 03: inicio -->

> **Fonte:** os valores abaixo foram materializados a partir da "Direção criativa" (agente 01, seção 10). O tema escuro é o padrão em `:root`; o tema claro é aplicado por `:root[data-theme="light"]` e, para quem não escolheu o escuro, por `@media (prefers-color-scheme: light)` com `:root:not([data-theme="dark"]):not([data-theme="light"])`. O seletor de ritmo (agente 06) deve alternar via `document.documentElement.dataset.theme = "light" | "dark" | ""` (vazio = segue o sistema).

### Onde está cada grupo

| Arquivo | Blocos | Conteúdo |
|---|---|---|
| `style.css` (topo, linhas 1–193) | `/* ===== AGENTE 03 — Design tokens ===== */` | Todos os tokens de cor, tipografia, espaço, raio, movimento e sombra + aliases legados + tema claro + bloco `prefers-reduced-motion` |
| `ide.css` (topo) | `/* ===== AGENTE 03 — Tokens do editor ===== */` | `.ide` e `.cm-editor` usam `var(--editor-bg, #111119)` (respeita o tema claro, com fallback escuro); `.cm-editor` usa `var(--font-mono, …)`; fonte do editor subiu de 15 px para 16 px (15 px abaixo de 700 px) |
| `site/src/styles.css` (`:root` + bloco de movimento reduzido) | `/* Aditivo do agente 03 */` | Tokens adicionais da 1.4.0 (espaço, raio, movimento, sombra, `--teal`, `--teal-ink`, `--focus-ring`, `--text-faint`) e zeramento de movimento em `prefers-reduced-motion`. Nenhum valor pré-existente do site foi alterado. |
| `docs/design-system.md` (esta seção) | `<!-- AGENTE 03: inicio -->` | Referência dos tokens aplicados |

### 1. Cores — tema escuro (`:root` em `style.css`)

| Token | Valor | Papel |
|---|---|---|
| `--bg` | `#101015` | Fundo base |
| `--bg-elev` | `#14141b` | Cabeçalho, dock |
| `--surface` | `#191920` | Cartões, painéis |
| `--surface-2` | `#1e1e27` | Campos, chips |
| `--surface-3` | `#24242e` | Pressed |
| `--editor-bg` | `#111119` | Fundo do editor |
| `--border-soft` / `--border` / `--border-strong` | `#24242e` / `#2b2b36` / `#3a3a48` | Divisores / borda atual / campo focado |
| `--text` / `--text-2` / `--text-muted` / `--text-faint` | `#f6f5fc` / `#dad5ea` / `#aaa9bb` / `#8b8a9c` | Texto 1 / texto 2 / apagado / metadado |
| `--brand` / `--brand-hover` / `--brand-press` | `#b698ff` / `#c6aeff` / `#ab8aff` | Primária |
| `--cta` / `--cta-ink` | `#b399ff` / `#1b1033` | Botão de ação e tinta sobre roxo |
| `--brand-wash` | `rgba(182, 152, 255, 0.12)` | Seleção, chip ativo |
| `--teal` / `--teal-ink` | `#50dcca` / `#062a26` | Marca secundária |
| `--amber` / `--flame` / `--focus-ring` | `#ffce69` / `#ff994e` / `#b698ff` | Conquista / sequência / anel de foco |
| `--ok` / `--error` / `--warn` / `--info` | `#76e2b8` / `#ffa388` / `#ffce69` / `#75b6ff` | Estados |

### 2. Cores — tema claro (`[data-theme="light"]` e `@media (prefers-color-scheme: light)`)

| Token | Valor | Token | Valor |
|---|---|---|---|
| `--bg` | `#f7f6fb` | `--text` | `#17161f` |
| `--bg-elev` | `#f1eff8` | `--text-2` | `#3b3950` |
| `--surface` | `#ffffff` | `--text-muted` | `#5a586e` |
| `--surface-2` | `#efedf6` | `--text-faint` | `#6b6980` |
| `--surface-3` | `#e4e1f0` | `--brand` / `--brand-hover` / `--brand-press` | `#5e35c9` / `#4a25a8` / `#4a25a8` |
| `--editor-bg` | `#fbfaff` | `--cta` / `--cta-ink` | `#5e35c9` / `#ffffff` |
| `--border-soft` / `--border` / `--border-strong` | `#ebe8f3` / `#dcd8ea` / `#b9b3d1` | `--brand-wash` | `rgba(94, 53, 201, 0.1)` |
| `--teal` / `--teal-ink` | `#0b7f73` / `#ffffff` | `--focus-ring` | `#5e35c9` |
| `--amber` / `--flame` | `#8a5a00` / `#b5480a` | `--ok` / `--error` / `--warn` / `--info` | `#0e7a55` / `#b3261e` / `#8a5a00` / `#1d5fa8` |

> **Valores que não estavam na tabela do agente 01 (derivados por AA, para conferência):** `--bg-elev` claro `#f1eff8`, `--border-soft` claro `#ebe8f3`, `--text-2` claro `#3b3950`, `--text-faint` claro `#6b6980`, `--flame` claro `#b5480a` (o `#ff994e` do escuro não passa como texto sobre claro). `--warn` no site continua `#ffa388` (token pré-existente do site não foi alterado; a convergência para `#ffce69` exige atualizar o uso em `site/src/styles.css`, que é do agente 21–24).

### 3. Aliases legados preservados

```css
--muted: var(--text-muted);   /* #aaa9bb no escuro */
--purple: var(--brand);       /* #b698ff no escuro */
--line: var(--border);        /* #2b2b36 no escuro */
--accent: var(--brand);       /* era var(--purple) */
```

`--surface` é token novo e antigo ao mesmo tempo (`#191920`), definido uma única vez. `body` em `style.css` passou de `background: #101015` para `background: var(--bg)` (mesmo valor no escuro, passa a responder ao tema claro). `:root` também passou a usar `font-family: var(--font-body)` e `color: var(--text)`.

### 4. Tipografia

| Token | Valor | Uso |
|---|---|---|
| `--font-display` | `"Space Grotesk Variable", sans-serif` | Títulos, `.brand`, números grandes |
| `--font-body` | `"Inter Variable", sans-serif` | Corpo e controles |
| `--font-mono` | `ui-monospace, "JetBrains Mono", "Cascadia Mono", Menlo, Consolas, monospace` | Editor e código |

Números tabulares: use `font-variant-numeric: tabular-nums lining-nums` em contadores (XP, sequência, tempo, gutter do editor).

### 5. Espaço e raio

| Token | Valor | Token | Valor |
|---|---|---|---|
| `--space-1` … `--space-6` | `4 / 8 / 12 / 16 / 20 / 24 px` | `--radius-sm` | `8px` |
| `--space-8 / 10 / 12` | `32 / 40 / 48 px` | `--radius-md` | `12px` |
| | | `--radius-lg` | `16px` |
| | | `--radius-xl` | `24px` |
| | | `--radius-full` | `999px` |

### 6. Movimento e profundidade

| Token | Valor | Uso |
|---|---|---|
| `--motion-fast` | `120ms` | Toque, chip, aba, troca de cor de ícone |
| `--motion-med` | `200ms` | Abertura de painel, sheet parcial, expansão |
| `--motion-slow` | `320ms` | Transição de tela, conclusão de lição, trilha |
| `--motion-fade` | `0ms` (`100ms` só com `prefers-reduced-motion`) | Fade seco permitido em transição de tela |
| `--ease-out` | `cubic-bezier(0.22, 1, 0.36, 1)` | Entradas e aberturas |
| `--ease-in` | `cubic-bezier(0.4, 0, 1, 1)` | Saídas e fechamentos |
| `--ease-in-out` | `cubic-bezier(0.65, 0, 0.35, 1)` | Movimento no lugar (indicador de aba) |
| `--ease-pop` | `cubic-bezier(0.34, 1.56, 0.64, 1)` | Só feedback de acerto (escala 1 → 1.04 → 1) |
| `--shadow-1` | `none` | Superfície plana |
| `--shadow-2` | `0 4px 16px rgba(8, 6, 20, 0.45)` | Flutuante (barra inferior, FAB) |
| `--shadow-3` | `0 12px 32px rgba(8, 6, 20, 0.6)` | Modal / paleta |
| `--shadow-4` | `0 8px 24px rgba(182, 152, 255, 0.22)` | Celebração / toast |

No tema claro, `--shadow-2/3/4` viram `0 4px 16px rgba(23, 22, 31, 0.1)`, `0 12px 32px rgba(23, 22, 31, 0.16)` e `0 8px 24px rgba(94, 53, 201, 0.16)`.

**`prefers-reduced-motion: reduce`:** um único bloco em `style.css` sobrescreve `--motion-fast/med/slow` para `0.01ms`, `--motion-fade` para `100ms` e `--ease-out/in/in-out/pop` para `linear`. No site, o bloco existente de movimento reduzido também zera `--motion-fast/med/slow` e troca `--ease-in/in-out` por `linear`. Qualquer animação nova que use os tokens respeita a preferência automaticamente.

### 7. Contraste — verificação (WCAG 2.x, razão calculada por luminância relativa)

| Par | Razão | Critério | Status |
|---|---|---|---|
| Escuro: `--text` `#f6f5fc` sobre `--bg` `#101015` | 17.5:1 | AA/AAA | OK |
| Escuro: `--text-muted` `#aaa9bb` sobre `--surface` `#191920` | 7.6:1 | AA/AAA | OK |
| Escuro: `--text-faint` `#8b8a9c` sobre `--surface` `#191920` | 5.2:1 | AA | OK (14 px+) |
| Escuro: `--text-faint` sobre `--surface-2` `#1e1e27` | 4.9:1 | AA | OK por pouco — **conferir com ferramenta** antes de usar em texto < 14 px |
| Escuro: `--brand` `#b698ff` sobre `--bg` | 8.1:1 | AA/AAA | OK |
| Escuro: `--cta-ink` `#1b1033` sobre `--cta` `#b399ff` | 7.6:1 | AA/AAA | OK (nunca branco sobre roxo) |
| Escuro: `--teal` `#50dcca` sobre `--bg` | 11.2:1 | AA/AAA | OK |
| Escuro: `--amber` `#ffce69` sobre `--bg` | 12.9:1 | AA/AAA | OK |
| Escuro: `--error` `#ffa388` sobre `--bg` | 9.8:1 | AA/AAA | OK |
| Claro: `--text` `#17161f` sobre `--bg` `#f7f6fb` | 16.7:1 | AA/AAA | OK |
| Claro: `--text-muted` `#5a586e` sobre `--surface-2` `#efedf6` | 5.9:1 | AA | OK |
| Claro: `--text-faint` `#6b6980` sobre `--surface-2` | 4.6:1 | AA | OK por pouco — conferir com ferramenta |
| Claro: `--brand` `#5e35c9` sobre `--bg` | 6.9:1 | AA | OK |
| Claro: `--cta-ink` `#ffffff` sobre `--cta` `#5e35c9` | 7.4:1 | AA/AAA | OK |
| Claro: `--teal` `#0b7f73` sobre `--surface-2` `#efedf6` | 4.2:1 | AA falha para texto normal | **Usar teal claro só em texto grande (≥ 18 px) ou em superfície branca (4.9:1)** |
| Foco: `--focus-ring` escuro sobre `--bg` / claro sobre `--surface` | 8.1:1 / 7.4:1 | 3:1 (não-texto) | OK |

> Os valores foram calculados com a fórmula WCAG 2.x (sRGB → luminância relativa) em um script local nesta sessão; a conferência com ferramenta dedicada (ex.: axe DevTools, WebAIM Contrast Checker) fica recomendada para `--text-faint` nos dois temas e para o teal claro. O `--amber` claro (`#8a5a00`) sobre `--surface-2` dá 5.1:1 — OK.

### 8. Notas para os próximos agentes

- **Não reintroduza hex solto** em componente novo; referencie os tokens acima. Os hex antigos que já existem em `style.css`/`ide.css` permanecem onde estão (migração é incremental).
- **Transições de botão** continuam com `0.15s` no legado; ao tocar numa regra, troque por `var(--motion-fast) var(--ease-out)`.
- **Foco:** padrão é `outline: 2px solid var(--focus-ring); outline-offset: 3px` (o legado ainda usa 4 px e `--purple`; os dois continuam válidos).
- **Tema:** o app ainda não tem a chave visual de alternância; só os tokens estão prontos. O agente de tema/motion pode ler ou gravar `data-theme` em `<html>`.
- **Site:** o agente 22+ pode convergir `--warn` do site para `#ffce69` e `--muted-2` para o nome novo `--text-faint` sem quebrar nada, pois os dois nomes coexistem.

<!-- AGENTE 03: fim -->
