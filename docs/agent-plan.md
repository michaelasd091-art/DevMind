# Plano de orquestração — DevMind 1.4.0 "Motion Experience"

Base: `feat/catalogo-contas-offline` (65430a1, versão 1.3.0).
Branch de trabalho: `feat/devmind-1.4-motion`.

## Realidade da ferramenta

Os agentes são executados com a ferramenta de subagentes deste ambiente
(`subagent_type: general-purpose`). Cada agente roda com seu próprio contexto
e devolve apenas um relatório.

- **Concorrência real:** os agentes são disparados em ondas. O limite efetivo
  de rajada é o que a plataforma aceita por mensagem; quando existe fila, os
  agentes ficam "na fila" e executam em sequência.
- **Sem simulação:** só consta como executado o agente cujo relatório foi
  recebido e conferido. O que falhou ou foi bloqueado fica registrado como
  bloqueado.
- **Isolamento:** agentes em modo `isolation: worktree` (worktrees git) não
  compartilham o diretório. Agentes que escrevem o mesmo arquivo NÃO rodam
  na mesma onda. Quando um agente precisa persistir alterações, ele trabalha
  no diretório principal e o coordenador confere `git diff` antes de commit.

## Regras para todos os agentes

1. Ler antes de editar. Preservar 400 lições (base 1.3.0), 40 desafios,
   projetos, rascunhos, histórico e offline.
2. Não apagar dados, não renomear export antigos.
3. Não expor segredos; não usar force push; não mexer em `main`.
4. Não declarar teste aprovado sem executá-lo. Se o Chromium local falhar
   (SIGTRAP conhecido), registrar como bloqueio, não como aprovação.
5. Respeitar `prefers-reduced-motion`.
6. Escrever em português (texto, comentários, docs).

## Ondas

| Onda | Agentes | Tema |
|---|---|---|
| 0 | (coordenador) | baseline, diagnóstico, docs base |
| 1 | 02, 25 | pesquisa de referências e identidade gráfica (só leitura + docs) |
| 2 | 01, 03 | direção de arte e design system (docs + tokens) |
| 3 | 04, 05, 06 | animação, microinterações, mascote |
| 4 | 07, 08, 09, 10 | dashboard, navegação, trilhas, lições |
| 5 | 11, 12, 13, 14, 15 | IDE, terminal, laboratório, gamificação, estatísticas |
| 6 | 16, 17, 18 | orientador, projetos, perfil |
| 7 | 19, 20 | backend/Supabase e Android |
| 8 | 21, 22, 23, 24 | site: direção, hero, scroll, playground |
| 9 | 26, 27, 29, 30 | performance, acessibilidade, browsers, release |
| 10 | 28 | QA e testes (último, com tudo integrado) |

## Distribuição dos 30 agentes

### AGENTE 01 — DIRETOR CRIATIVO
- **Objetivo:** definir a identidade visual da 1.4.0 (cores, tipografia, luz, profundidade, espaçamento, personalidade).
- **Arquivos:** `docs/design-system.md` (criação), `style.css` (tokens no topo).
- **Critérios:** linguagem única e reconhecível como DevMind; documenta paleta, escala, princípios.
- **Depende de:** 02 (pesquisa).
- **Testes:** build do site e `npm run test:catalog` continuam passando.

### AGENTE 02 — PESQUISA DE UI/UX
- **Objetivo:** levantar referências atuais (Linear, Vercel, Stripe, Raycast, GitHub, VS Code, JetBrains, Duolingo, Brilliant, Codecademy, Mimo, Frontend Mentor, Awwwards, Dribbble, Behance) e extrair ideias aplicáveis.
- **Arquivos:** `docs/design-system.md` (seção de referências).
- **Critérios:** pelo menos 10 referências com link e 1 ideia aplicável cada; nada copiado.
- **Depende de:** nada. **Testes:** nenhum (só leitura/doc).

### AGENTE 03 — DESIGN SYSTEM
- **Objetivo:** tokens (cores, tipografia, espaço, bordas, sombras, movimento), temas claro/escuro, componentes reutilizáveis.
- **Arquivos:** `style.css`, `ide.css`, `docs/design-system.md`.
- **Critérios:** variáveis CSS documentadas; contraste AA; `prefers-reduced-motion` respeitado.
- **Depende de:** 01. **Testes:** build do site; `test:catalog`.

### AGENTE 04 — ENGENHEIRO DE ANIMAÇÕES
- **Objetivo:** sistema central de animação (transições, entrada/saída, página, feedback) sem biblioteca redundante; avaliar WAAPI/View Transitions/CSS vs Motion for React.
- **Arquivos:** `docs/animation-system.md`, `site/src/styles.css`, `style.css`, novo `motion.js`/`motion.css` se couber.
- **Critérios:** motion tokens, `prefers-reduced-motion`; nenhum pacote novo sem justificativa medida.
- **Depende de:** 03. **Testes:** build; smoke do site.

### AGENTE 05 — MICROINTERAÇÕES
- **Objetivo:** feedback em botões, cards, menus, campos, seletores, checkboxes, switches, abas, ícones, progresso, copiar, executar, salvar, favoritar, alertas (hover desktop; toque Android).
- **Arquivos:** `style.css`, `ide.css`, `site/src/styles.css`.
- **Critérios:** toda interação importante responde visualmente; não depende só de hover.
- **Depende de:** 03. **Testes:** build; auditoria de foco.

### AGENTE 06 — MASCOTE DEVMIND
- **Objetivo:** evoluir `Pixel.jsx` com animações: piscar, respirar, flutuar, pensar, observar, celebrar, reagir a erro, apontar, cumprimentar, repouso, fim de trilha; sem atrapalhar leitura.
- **Arquivos:** `Pixel.jsx`, `style.css` (bloco do mascote).
- **Critérios:** sprites/SVG originais; estados acessíveis; animação pausa com reduced-motion.
- **Depende de:** 04. **Testes:** `node check.mjs` (ou registro de bloqueio do Chromium).

### AGENTE 07 — DASHBOARD PRINCIPAL
- **Objetivo:** redesenhar a tela inicial em Bento Grid: saudação dinâmica, continuar estudando, progresso diário/semanal, anéis, estatísticas animadas, últimos projetos, recomendações, objetivo, calendário, missão diária, mascote contextual — com dados reais.
- **Arquivos:** `src.jsx` (componente Início), `style.css`.
- **Critérios:** dados reais; layout acessível; não quebrar navegação nem offline.
- **Depende de:** 03, 06. **Testes:** `node check.mjs` (ou bloqueio).

### AGENTE 08 — NAVEGAÇÃO E TRANSIÇÕES
- **Objetivo:** barra inferior animada no celular, sidebar expansível em tablet/desktop, indicador ativo deslizante, transições entre seções, teclado, voltar consistente, preservar rolagem, Command Palette.
- **Arquivos:** `src.jsx` (nav), `style.css`.
- **Critérios:** sem recarregar página; teclado e foco acessíveis; reduced-motion.
- **Depende de:** 03. **Testes:** `node check.mjs` (ou bloqueio).

### AGENTE 09 — TRILHAS INTERATIVAS
- **Objetivo:** mapa de aprendizado visual das trilhas: conexões animadas, nós, conclusão, filtros, busca instantânea, UID, vista lista; renderização eficiente para 400 lições.
- **Arquivos:** novo componente (ex. `Paths.jsx`/`Map.jsx`), `src.jsx`, `style.css`, `data.js` só se necessário.
- **Critérios:** as 400 lições e a organização pedagógica preservadas; lista virtualizada.
- **Depende de:** 03, 04. **Testes:** `test:catalog`.

### AGENTE 10 — EXPERIÊNCIA DAS LIÇÕES
- **Objetivo:** página de estudo com transições entre etapas, explicações progressivas, exemplos interativos, destaque de código, feedback imediato, comparação de respostas, explicação de erros, progresso, abrir no editor, revisão.
- **Arquivos:** `src.jsx` (missão/lição), `style.css`.
- **Critérios:** animação ajuda a compreender; lição e quiz continuam funcionando.
- **Depende de:** 04. **Testes:** `node check.mjs` (ou bloqueio).

### AGENTE 11 — IDE PROFISSIONAL
- **Objetivo:** IDE CodeMirror 6: abas, explorador de projetos, terminal, painéis redimensionáveis, status bar, linha ativa, autocompletar, erros, indentação, busca/substituição, modo foco, atalhos, tema, arquivo modificado, feedback de salvar.
- **Arquivos:** `IDE.jsx`, `ide.css`, `study.js`.
- **Critérios:** não aplicar animação que prejudique digitação/seleção/cursor/IME/teclado virtual.
- **Depende de:** 03. **Testes:** `node ide-test.mjs` (ou bloqueio).

### AGENTE 12 — TERMINAL E EXECUÇÃO
- **Objetivo:** estados visuais de execução (preparando, carregando Python, executando, concluída, interrompida, erro, testes aprovados/reprovados), tempo real, terminal expansível, histórico, copiar, limpar, cores semânticas, erros em português.
- **Arquivos:** `Coach.jsx`, `ide.css`, `services.js`.
- **Critérios:** sem atraso artificial; interrupção funciona.
- **Depende de:** 11. **Testes:** `node test-backend.py`/`test_js.mjs` (se presentes), `node check.mjs`.

### AGENTE 13 — LABORATÓRIO DE ALGORITMOS
- **Objetivo:** laboratório educacional visual: busca binária, busca linear, pilhas + Bubble, Selection, Insertion, filas, listas, recursão, árvores binárias, BFS, DFS; executar/pausar/reiniciar/avançar/voltar/velocidade, destacar linha, mostrar comparações/trocas, explicar cada passo.
- **Arquivos:** `src.jsx` (laboratório), `style.css`, novo módulo de algoritmos se couber.
- **Critérios:** animações representam operações reais; passos determinísticos testáveis.
- **Depende de:** 03. **Testes:** `node check.mjs` (ou bloqueio).

### AGENTE 14 — GAMIFICAÇÃO
- **Objetivo:** XP, níveis, medalhas, conquistas, metas semanais, marcos, histórico, celebrações, personalização; baseado em aprendizado e consistência.
- **Arquivos:** `study.js`, `src.jsx`, `style.css`.
- **Critérios:** sem apostas/recompensas pagas/punições; dados reais.
- **Depende de:** 07. **Testes:** `node check.mjs` (ou bloqueio).

### AGENTE 15 — ESTATÍSTICAS
- **Objetivo:** área avançada: gráficos animados, mapa de calor, evolução semanal/mensal, linguagens, acertos, dificuldades, tempo (quando medido), progresso por habilidade, histórico de módulos.
- **Arquivos:** `src.jsx` (estatísticas), `style.css`, `study.js`.
- **Critérios:** tudo calculado de dados reais.
- **Depende de:** 14. **Testes:** `node check.mjs` (ou bloqueio).

### AGENTE 16 — ORIENTADOR INTELIGENTE
- **Objetivo:** orientador local moderno: conversa, sugestões contextuais, cards de recomendação, explicações progressivas, reação do mascote, exemplos de correção, revisões, histórico de dificuldades; offline.
- **Arquivos:** `Coach.jsx`, `src.jsx` (orientador), `style.css`.
- **Critérios:** não apresentar regras locais como IA remota; offline funciona.
- **Depende de:** 06, 09. **Testes:** `node check.mjs` (ou bloqueio).

### AGENTE 17 — PROJETOS E ARQUIVOS
- **Objetivo:** área de projetos: cards, pastas, arquivos, recentes, favoritos, renomear, duplicar, exportar, importar, busca, ordenação, pré-visualização, vazios ilustrados, confirmação de exclusão.
- **Arquivos:** `IDE.jsx`/`study.js` (projetos), `src.jsx`, `style.css`.
- **Critérios:** projetos existentes preservados; exclusão exige confirmação.
- **Depende de:** 11. **Testes:** `node check.mjs` (ou bloqueio).

### AGENTE 18 — PERFIL E PERSONALIZAÇÃO
- **Objetivo:** perfil: avatar, conquistas, estatísticas, preferências, temas, cores, intensidade de animação, tamanho de fonte, preferências da IDE, backup, estado de sincronização, gestão de conta; salvo local.
- **Arquivos:** `Account.jsx`, `src.jsx`, `style.css`.
- **Critérios:** preferências persistem; backup/import continuam válidos.
- **Depende de:** 14. **Testes:** `node check.mjs` (ou bloqueio).

### AGENTE 19 — BACKEND E SUPABASE
- **Objetivo:** revisar contas/sincronização: autenticação, persistência, falhas, fila offline, conflitos, isolamento, políticas, migrações compatíveis, novas preferências. Sem expor chaves.
- **Arquivos:** `supabase/`, `services.js`, `Account.jsx` (só o necessário).
- **Critérios:** app segue utilizável sem conta; nenhuma alteração destrutiva; RLS verificada.
- **Depende de:** 18. **Testes:** `npm run test:db` (lint/unitários locais, se não exigirem rede).

### AGENTE 20 — ENGENHEIRO ANDROID
- **Objetivo:** experiência Android 9+, WebView, teclado virtual, rotação, tablets, celulares de entrada, teclado físico, gestos, áreas seguras, memória, offline; alvos tipo Poco Pad M1 e Redmi 10C (por emulação; nunca declarar teste físico sem aparelho).
- **Arquivos:** `android/`, `index.html`, `style.css` (safe-area).
- **Critérios:** manifesto/validação preservados; sem quebra de build.
- **Depende de:** 03. **Testes:** `android/verify.py` se executável; senão registrar.

### AGENTE 21 — DIRETOR DO SITE
- **Objetivo:** redesenhar `site/`: header, hero, demo da IDE, recursos, trilhas, laboratório, orientador, estatísticas, offline, download, FAQ, código aberto, rodapé; GitHub Pages base `/DevMind/`.
- **Arquivos:** `site/src/App.jsx`, `site/src/components/*` (estrutura), `site/src/styles.css`, `site/src/content.js`.
- **Critérios:** build `site/` passa; navegação por teclado; base `/DevMind/` respeitada.
- **Depende de:** 22, 23, 24 (ou coordena com eles). **Testes:** `cd site && npm run build`.

### AGENTE 22 — HERO CINEMATOGRÁFICO
- **Objetivo:** `Hero.jsx` memorável: fundo escuro, luz ambiente, gradientes em movimento, grade discreta, profundidade, janela de código, digitação animada, alternância Python/JavaScript, execução demo, terminal, mockup do app, microinterações, parallax moderado; demo identificada como demonstração.
- **Arquivos:** `site/src/components/Hero.jsx`, `site/src/styles.css` (bloco hero).
- **Critérios:** não exagerar em partículas; reduced-motion; build passa.
- **Depende de:** 04. **Testes:** `cd site && npm run build`.

### AGENTE 23 — SCROLL E NARRATIVA VISUAL
- **Objetivo:** rolagem como apresentação: reveal, entrada em sequência, sticky quando fizer sentido, mockups que mudam, indicador de progresso, transições, números animados, demonstração progressiva da IDE, conexões.
- **Arquivos:** `site/src/components/*` (Facts, Steps, Ide…), `site/src/styles.css`.
- **Critérios:** não bloquear rolagem nativa (sem hijacking); reduced-motion.
- **Depende de:** 22. **Testes:** `cd site && npm run build`.

### AGENTE 24 — PLAYGROUND INTERATIVO DO SITE
- **Objetivo:** experimentar o DevMind antes do download: mini editor, exemplos, Python e JS quando viável, terminal, executar, restaurar, exercícios, algoritmos; carregar Pyodide sob demanda em Worker com limite de tempo e interrupção.
- **Arquivos:** `site/src/components/Lab.jsx` (ou novo), `site/src/workers/` se couber, `site/src/App.jsx`.
- **Critérios:** Pyodide não é carregado no primeiro acesso sem necessidade; timeout e interrupção.
- **Depende de:** 23. **Testes:** `cd site && npm run build`.

### AGENTE 25 — IDENTIDADE GRÁFICA E ILUSTRAÇÕES
- **Objetivo:** ícones complementares, ilustrações, estados vazios, badges, medalhas, pixel art, padrões, SVGs decorativos, ilustrações de tecnologias, mockups baseados no app real; SVG/WebP compactos.
- **Arquivos:** `site/src/sprites.jsx`, `site/public/`, `public/`, `docs/design-system.md` (seção de assets).
- **Critérios:** nada genérico; original; peso controlado.
- **Depende de:** 01. **Testes:** `cd site && npm run build`.

### AGENTE 26 — PERFORMANCE
- **Objetivo:** auditoria e otimização: re-renders, carregamento inicial, lazy, code splitting, animações, imagens, fontes, workers, memória, bateria, listas grandes, bundles. Metas: Lighthouse Perf ≥ 90, A11y ≥ 95, LCP ≤ 2,5 s, CLS ≤ 0,1, INP ≤ 200 ms, 60 FPS.
- **Arquivos:** `site/src/*`, `vite.config.js`, `site/vite.config.js`, `docs/quality-report.md`.
- **Critérios:** medições reais antes/depois registradas (ou bloqueio se o navegador local não rodar).
- **Depende de:** 21–24. **Testes:** build + Lighthouse se disponível; senão registrar bloqueio.

### AGENTE 27 — ACESSIBILIDADE E RESPONSIVIDADE
- **Objetivo:** validar telas: contraste, teclado, foco, leitores de tela, reduced-motion, toque, zoom, fontes, orientação, larguras 320/360/390/412/768/820/1024/1280/1440/1920.
- **Arquivos:** `style.css`, `ide.css`, `site/src/styles.css`, `docs/quality-report.md`.
- **Critérios:** nada depende só de animação/hover.
- **Depende de:** 04, 05. **Testes:** auditoria estática + build; registro de bloqueio do browser.

### AGENTE 28 — QA E TESTES AUTOMATIZADOS
- **Objetivo:** executar e ampliar testes; verificar scripts reais; adicionar regressão visual/funcional.
- **Arquivos:** `check.mjs`, `mobile.mjs`, `ide-test.mjs`, `catalog-ui.mjs`, `verify-catalog.mjs`, `worker-test.mjs`, `site/tests/e2e/`, `docs/quality-report.md`.
- **Critérios:** lista exata de testes executados vs bloqueados; nada declarado aprovado sem rodar.
- **Depende de:** todos. **Testes:** os próprios.

### AGENTE 29 — COMPATIBILIDADE DE BROWSERS
- **Objetivo:** ambiente Debian ARM64/Termux: diagnosticar Chromium (SIGTRAP), avaliar Firefox ESR, Playwright Firefox, WebKit, `tools/browser-smoke.py`, GitHub Actions. Não repetir comandos que já falharam; não desativar segurança.
- **Arquivos:** `docs/quality-report.md` (seção de browsers), `tools/browser-smoke.py` se existir.
- **Critérios:** diagnóstico com evidências; caminho de execução em CI documentado.
- **Depende de:** nada. **Testes:** os que conseguir.

### AGENTE 30 — RELEASE, GITHUB E DOCUMENTAÇÃO
- **Objetivo:** README, CHANGELOG, docs, capturas reais, guia de instalação, dev, versão, workflows, docs de acessibilidade/animação; build, APK se SDK disponível, relatório, checksums, commits, PR (se autorizado).
- **Arquivos:** `README.md`, `CHANGELOG.md`, `docs/`, `.github/workflows/`.
- **Critérios:** sem segredos; sem force push; download da estável mantido até publicar.
- **Depende de:** todos. **Testes:** builds e verificação de artefatos.

## Registro

Os relatórios de execução ficam em `docs/agent-progress.md`, com uma linha por
agente: id, onda, estado (feito/bloqueado), arquivos tocados, resumo.
