# Fila de tarefas — DevMind Next Generation (2.0)

Prioridades: P0 = bloqueia entrega; P1 = essencial; P2 = importante; P3 = desejável; P4 = ideia.

Estados: `[ ]` pendente · `[~]` em andamento · `[x]` concluída · `[!]` bloqueada

## Fase 1 — Diagnóstico

- [x] T-000 Ler estado do projeto, git, branches e scripts de teste
- [x] T-001 Rodar testes Python unitários (`test_python.py`) — 5/5 ✅
- [!] T-002 Rodar suíte de navegador (`npm test`, `check.mjs`) — bloqueada por SIGTRAP do Chromium no ambiente
- [!] T-003 Capturar telas atuais para o baseline visual — bloqueada pelo mesmo motivo

## Fase 2 — Backend/orientador (sem navegador)

- [ ] T-010 Revisar `public/mentor.py`: classificação de mensagens, prioridades, plano semanal
- [ ] T-020 Revisar `public/student.py`: motor de execução de testes, linha de erro, isolamento
- [x] T-030 Revisar `public/engine.js` e `runner.js`: timeouts, mapeamento de chamadas, worker — validado em Node com QuickJS (`test_js.mjs`) ✅
- [x] T-040 Adicionar casos de teste para `mentor.py` (classify, priorities, guide, dispatch) — 28 testes em `test_backend.py` ✅
- [x] T-050 Adicionar casos de teste para `student.py` (entradas vazias, tipos, limites) — coberto em `test_backend.py` ✅
- [ ] T-060 Revisar `conversations()` (divisão de JSON exportado de conversas)

## Fase 3 — Conteúdo e dados

- [ ] T-070 Revisar `data.js`: trilhas, missões, projetos, recompensas
- [ ] T-080 Propor novos exercícios de Python e JavaScript alinhados ao que o aluno errar

## Fase 4 — Interface (depende do navegador para validar)

- [ ] T-090 Auditar `src.jsx`, `IDE.jsx`, `Coach.jsx`, `Pixel.jsx` por contraste e acessibilidade
- [ ] T-100 Revisar `style.css`/`ide.css`: alvos de toque ≥ 44 px no mobile
- [ ] T-110 Melhorar estados de foco de teclado e `aria-live` nas saídas

## Fase 5 — Entrega

- [ ] T-120 Atualizar `SESTATE` e `FINAL_REPORT` ao fim de cada etapa
- [ ] T-130 Preparar build `npm run build` (sem publicar)
- [ ] T-140 Preparar PR para `main` (aguardando revisão; não fazer merge sem autorização)
