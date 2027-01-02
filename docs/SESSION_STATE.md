# Estado da sessão — DevMind Next Generation (2.0)

Atualizado: 2027-01-02 03:10 UTC

## Onde estamos

| Item | Estado |
|---|---|
| Branch de trabalho | `feat/devmind-2.0` (a partir de `ab0eb25`, `main` = 1.2.0) |
| Código da 2.0 | Ainda não iniciado — nenhum arquivo alterado |
| Versão estável | `main` intocada (1.2.0); `downloads` intocado |
| Testes Python (`python3 -m unittest test_python test_backend`) | ✅ 33/33 (5 + 28) |
| Testes de navegador (`npm test`, `npm run test:ide`, `mobile.mjs`) | ⛔ BLOQUEADOS pelo ambiente (ver abaixo) |
| Testes JS (`node test_js.mjs`, QuickJS em Node) | ✅ 3 projetos + erro/console/interrupção |
| Servidor local | ✅ `npx vite --port 3000 --host 127.0.0.1` responde 200 |

## Bloqueio atual: Chromium sem renderização

O Chromium (`/usr/bin/chromium`, e também o `chrome-headless-shell` do Playwright) recebe
SIGTRAP auto-enviado (`rt_tgsigqueueinfo`) logo após criar a primeira janela/página,
antes de renderizar qualquer URL. Saída 133 ("Trace/breakpoint trap") em toda execução.

O que já foi descartado (todos falharam):
- flags: `--headless=old|new`, `--disable-gpu`, `--single-process`, `--no-zygote`,
  `--no-sandbox`, `--disable-dev-shm-usage`, `--password-store=basic`, `--use-mock-keychain`,
  `--disable-features=...` (NetworkServiceSandbox, HttpsUpgrades, Translate, etc.)
- perfis novos (`--user-data-dir`), `XDG_CONFIG_HOME`, `TMPDIR`, `env -i`
- tamanho de pilha (ulimit -s 1000 e 16000)
- lançamento via Playwright com logger e `executablePath` alternativo
- `--dump-dom` em `data:text/html` (nem data URL renderiza)

O que se sabe:
- Sob `strace -f` o crash muda de lugar (demora e às vezes não ocorre) — então é sensível a
  timing, mas sempre volta ao SIGTRAP no processo principal.
- Áreas disponíveis: ~2,2 GB de RAM livre, /dev/shm com 98 GB livres, `/dev/shm` aceita escrita.
- `/etc/chromium.d` contém flags padrão do Debian (nada suspeito).
- Máquina é Termux/proot (aarch64) com 4 sessões `claude` concorrentes; `/proc/sys/vm/overcommit_memory` ilegível.

## Progresso (2027-01-02)

- Implementados `test_backend.py` (33 testes: executor Python e orientador) e `test_js.mjs`
  (motor JavaScript em Node com QuickJS, replica o `runner.js` e o mapeamento do `services.js`).
- Validados com soluções de referência os 3 projetos em Python e em JavaScript (incluindo a
  regra especial do índice 2 em `services.js`: busca binária recebe `input` direto).
- Commits locais em `feat/devmind-2.0`: `fbd933c`, `e4b4e0b`, `d4c7896` (sem push).
- Aprendizado técnico: `shouldInterrupt` do QuickJS só é aplicado quando passado ao
  `evalCode` do módulo (`Q.evalCode(body, options)`), não ao `ctx.evalCode` do contexto.
  O `runner.js` já usa a forma correta.

## Como retomar

1. Rodar `node check.mjs` após qualquer mudança de ambiente (ele falha se o Chromium não abrir).
2. Se o navegador voltar: seguir a fila em `docs/TASK_QUEUE.md` a partir de `T-001`.
3. Se continuar bloqueado: avançar nas tarefas sem navegador (mentor.py, student.py, engine,
   runner, dados, documentação) e deixar o visual/capturas para quando o Chromium voltar.

## Observações de segurança

- `/root/.bash_history` contém comandos com token do GitHub digitados em texto puro (não
  reproduzido aqui). Recomendo rotacionar o token e limpar o histórico. Nenhum token foi
  copiado para arquivos do repositório.
