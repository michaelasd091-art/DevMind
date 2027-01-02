# Relatório de qualidade — DevMind 1.4.0

<!-- AGENTE 20: inicio -->
## Android

Agente 20 — Engenheiro Android. Branch `feat/devmind-1.4-motion`. Alvos citados: Android 9+ (minSdk 28, targetSdk 35), Android System WebView atualizado, aparelhos do porte de Poco Pad M1 (tablet) e Redmi 10C (celular de entrada, ~360px).

### O que foi ajustado

**`android/MainActivity.java`**
- **Área segura e edge-to-edge**: Android 15+ (API 35) continua com `setDecorFitsSystemWindows(false)`; do Android 11 ao 14 (API 30-34) agora também usamos um listener de insets no container, com padding de barras do sistema + recorte (notch). Antes, o listener só existia na API 35 — no Android 11-14 o app ficava por baixo das barras.
- **Teclado virtual**: no Android 11+ o WebView recebe `bottomMargin = altura do teclado − altura da barra de navegação`, então o editor/textarea encolhe até a borda do teclado e o campo em edição não fica coberto. No Android 9-10 o SO redimensiona pelo `adjustResize` do manifest.
- **Botão voltar**: primeiro fecha o teclado (se aberto); depois avisa a página com um evento `devmind-back` cancelável (menu aberto, modo foco do editor, campo focado) e só então navega para trás ou minimiza o app. Antes, o voltar só navegava/saía.
- **Modalidade offline / memória**: `setCacheMode(LOAD_NO_CACHE)` (os recursos vêm do próprio APK, sem cache desnecessário de disco), `setSupportZoom(false)` / controles de zoom desligados, `setTextZoom(100)`, `setSupportMultipleWindows(false)`, `setSafeBrowsingEnabled(true)`. Em `onPause` os timers do WebView são pausados (`pauseTimers`, evita animações em segundo plano); em `onResume`, retomados. `onSaveInstanceState`/`onRestoreInstanceState` guardam o estado do WebView (recuperação mais barata que recarregar tudo).
- **Viewport no Android 9**: ao terminar a carga (`onPageFinished`), o MainActivity injeta `viewport-fit=cover` caso o WebView antigo ignore a meta, e assina a classe `android-native` no `<html>` para ativar o bloco CSS abaixo.
- **Rotação**: `onConfigurationChanged` registrado (a Activity não é recriada; o layout é decidido pelo CSS).
- **Limpeza**: `onDestroy` encapsula o pick de arquivos e o WebView com verificação de nulo, `stopLoading`, limpa o `WebChromeClient` antes de destruir.

**`android/AndroidManifest.xml`**
- `configChanges` ampliado com `smallestScreenSize|screenLayout|keyboard|navigation|uiMode|density|fontScale` (evita recriação na rotação, redimensionamento em multi-janela e mudança de densidade/idioma em tablet).
- `resizeableActivity="true"`, `supportsPictureInPicture="false"`.
- Preservados: package, versão, minSdk 28, targetSdk 35, `adjustResize`, `usesCleartextTraffic=false`, `allowBackup=false`, `exported=true`.

**`index.html`**
- `meta viewport` ganhou `viewport-fit=cover`; adicionados `color-scheme: dark`, `format-detection: telephone=no` (evita telefone virar link), `mobile-web-app-capable`.
- Script inline (só ativo em Android, por user-agent) carregado antes do app: escuta `visualViewport` e o resize para descobrir a altura do teclado, publica a variável `--kb` e a classe `kb-open` no `<html>`, e trata `devmind-back` fechando menu (`nav.open`), saindo do modo foco (`Sair do foco`) ou tirando o foco do editor. Também rola o campo focado para cima do teclado quando o editor não gerencia o cursor sozinho.

**`style.css`** (aditivo ao final do arquivo; nada anterior foi reescrito)
- Bloco `html.android-native`: `100dvh`, `overscroll-behavior-y: none` (sem "puxar para atualizar"), `-webkit-tap-highlight-color`, `text-size-adjust: 100%`, `touch-action: manipulation` em botões.
- `overscroll-behavior: contain` em editor/listas; `scroll-margin-bottom: var(--kb)` nos campos; `font-size: max(16px, 1em)` nos campos do painel/editor para evitar zoom automático do Android.
- Dentro de `(hover: none) and (pointer: coarse)`: estados `:active` em vez de hover obrigatório; alvos de toque `min-height: 44px`, botões do editor `44px`, dock `48px`.
- Teclado aberto (`.kb-open`): dock sobe acima do teclado, o conteúdo ganha folga inferior; editor reduz `max-height` em modo foco para o cursor ficar visível.
- `env(safe-area-inset-*)` com `@supports` para header/dock/conteúdo.
- Telas estreitas (`max-width: 375px`, alvo Redmi 10C 360px): largura útil 92%, título do editor com ellipsis, fileira de teclas com rolagem horizontal e alvos 44px.
- Tablet: retrato 800-1100px com duas colunas no painel interno, editor com 300px mínimos; paisagem ≥1100px com largura de leitura contida em 1152px e duas colunas.

### Verificações executadas (resultado real)

| Verificação | Resultado |
|---|---|
| Compilação Java (`ecj.jar`, bootclasspath android-35) | OK — 0 erros, só o aviso de depreciação de `setDecorFitsSystemWindows` |
| Compilação Java contra `android.jar` android-33 | OK |
| XML do manifest (`xml.dom.minidom`) | Válido |
| Chaves do bloco CSS (contagem `{}` com Node) | Balanceadas (0 diferença) |
| `node_modules/@supabase` | Ausente no ambiente → `npm run build` falha em `Account.jsx` (erro pré-existente, não causado por este agente; nada foi editado em JS/imports) |
| `android/build.py` (aapt2/d8/apksigner) | **Não executado**: os binários do build-tools 35.0.0 são x86_64 e a máquina é aarch64 (`cannot execute: required file not found`, exit 127). Registrado como bloqueio de ambiente |
| `python3 android/verify.py` | **Não executado com sucesso**: precisa de um APK recém-gerado; o APK em `/root/DevMind.apk` é de compilação anterior e não tem os assets do novo `dist` (assert de assets falhou) |
| Teste em aparelho físico | **Não realizado — não há aparelho físico nem emulador disponível neste ambiente**. Nenhuma funcionalidade foi validada em hardware real ou emulado |

### Limitações e pendências

- O APK não pôde ser montado neste ambiente (build-tools x86_64 em aarch64; dependência `@supabase/supabase-js` ausente). Um build em máquina x86_64 com SDK configurado e a dependência instalada precisa ser feito para gerar e assinar o APK; depois rodar `python3 android/verify.py <apk>`.
- O Manifest mantém `windowSoftInputMode="adjustResize"`; no Android 11+ o redimensionamento é feito pelo código (margem inferior do WebView), e em Android 11+ o `adjustResize` também age, então a combinação precisa ser confirmada em aparelho real.
- `android.versionName` continua `1.3.0` no manifest (não alterado; a atualização de versão deve ser feita pelo processo de release).
- Testes manuais recomendados em aparelho: teclado em Editor e no modo foco, rotação em tablet e celular, modo avião (offline), voltar dentro de menu/perfil, barras de gesto na parte inferior.
- Não foram executados testes com WebView desatualizado (Android 9 com versão antiga do System WebView) — só análise de compatibilidade da API.
<!-- AGENTE 20: fim -->

<!-- AGENTE 19: inicio -->
## Backend e Supabase

Agente 19 — Backend e Supabase. Revisão de contas/sincronização (autenticação, persistência, filas offline, conflitos, isolamento, políticas, migrações e novas preferências do 1.4.0). Escopo alterado: só `supabase/` + este relatório. Sem commit/push; sem tocar em `study.js`/`Account.jsx`.

### O que foi revisado (estado encontrado: correto, sem correção necessária)

- **Conta opcional / modo local**: `Account.jsx` só orquestra; `available` depende de `VITE_SUPABASE_URL`/`VITE_SUPABASE_PUBLISHABLE_KEY` válidos. Sem configuração, o app segue como visitante (`id = "guest"` em `loadLocal`), com IndexedDB/localStorage. Nenhuma chave secreta no cliente (`VITE_` é só URL + chave `sb_publishable_`; o `service_role` fica apenas na Edge Function).
- **RLS e isolamento**: 11 tabelas (`profiles`, `preferences`, `projects`, `project_files`, `code_versions`, `attempts`, `lesson_progress`, `project_progress`, `reviews` em `public`; `snapshots`, `receipts` em `devmind_private`) — todas com RLS habilitada, política `owner_only` (`auth.uid() = user_id`) e `revoke all` de `public, anon, authenticated`; `anon` não recebe acesso; `authenticated` só `select` das próprias linhas e executa `study_sync`. Esquema `devmind_private` com acesso revogado. FK compostas incluem o dono; `on delete cascade` a partir de `auth.users`.
- **RPC `study_sync`**: `security definer`, `search_path=''`, exige `auth.uid() = owner_id` e `email_confirmed_at`; idempotência por UUID de operação (`receipts`), CAS por `revision` (`applied`/`replayed`/`stale`); XP calculado no servidor (100/200 por conclusão única), cliente não envia saldo; allowlist de campos do documento igual, campo a campo, ao `portable()` do cliente (18 chaves). Não há `grant execute` para `anon`/`public`.
- **Fila offline e conflitos** (`study.js`/`queue.mjs`): outbox agrupa digitação não enviada, preserva o ID de operação já transmitida até confirmação, reenvia após perda de resposta; `merge` une conclusões/tentativas, mantém a variante mais avançada em empate de revisão, exige escolha em código divergente e mantém marcadores de remoção. Testado.
- **Exclusão de conta**: handler valida bearer token, exige e-mail confirmado, `confirm === true` e senha atual (`signInWithPassword` + comparação de UUID), encerra sessão global e usa `admin.auth.admin.deleteUser`; `verify_jwt: false` no gateway só porque o handler faz a validação própria. `service_role` nunca sai do servidor.
- **Vazamento de chaves**: varredura em arquivos versionados, histórico, `dist`/`site`/`public`, `android/` e `.env*` em disco — só placeholders (`.env.example`) e referências a nomes de variáveis; nenhum valor real de `sb_secret_`, `service_role`, JWT ou `postgres://user:pass@`. `android/verify.py` já procura esses padrões no pacote.

### Correções aplicadas (aditivas, compatíveis com o cliente atual)

**`supabase/migrations/202701020001_backend_hardening.sql`** (nova migração; a `202701010001` não foi editada para não quebrar o histórico de migrações aplicadas):

1. **Validação de faixa/estrutura no `study_sync`** (mesma assinatura, mesmos retornos). Um payload com ID fora do intervalo — `done` fora de 0–417, `solved` fora de 0–2, chave de `reviews` fora de 0–417 ou `attempts` com `id` fora de faixa/`event` não-UUID/`ok` não booleano, ou `reviews` sem `variant`/`times`/`next` numéricos — agora retorna o erro do contrato `Dados inválidos`. Antes o servidor passava do check para dentro das escritas e abortava com `NOT NULL`/check críptico (`null value in column "lesson_uid" ...` para review/done fora de faixa, `null value in column "activity"` para attempt fora de faixa, `invalid input syntax for type boolean` para `ok`), desfazendo a transação. O cliente nunca envia esses valores (`validate()` valida todos antes), então um cliente legítimo não muda de comportamento; um payload malformado falha de forma clara em vez de derrubar a sincronização.
2. **`reviews_lesson_uid_check`** em `public.reviews`: mesma regra de `lesson_progress` (`base-0..17` ou `DM-001..DM-400`), adicionada com `NOT VALID` + `VALIDATE` (não falha em bases existentes; as linhas atuais já são válidas porque só entram via `devmind_private.lesson()`).

Não houve alteração destrutiva: nenhuma coluna removida/renomeada, nenhum dado apagado, nenhum grant ampliado; `study_sync` continua `security definer` com `search_path=''`, sem `execute` para `anon`.

**`supabase/tests/database.mjs`**: passou a aplicar todas as migrações de `supabase/migrations/` em ordem (como o CLI) em vez de carregar só a primeira, e ganhou casos que conferem os rejeitados por `Dados inválidos` sem efeito parcial, a revisão preservada e o `applied` seguinte.

### Novas preferências do 1.4.0 — ponto de atenção (não alterado)

- O plano do agente 18 prevê preferências **locais** (tema, cores, intensidade de animação, tamanho de fonte, preferências da IDE) salvas no aparelho. Enquanto forem locais, ficam fora do documento sincronizado (`portable()` não as envia) — não exigem migração. Se alguma delas for promovida a sincronizada, é preciso: (a) acrescentá-la a `fields`/`portable()` em `study.js` e (b) acrescentar a mesma chave à allowlist `payload - array[...]` do `study_sync` (na `202701020001` a lista está idêntica à da `202701010001`), senão o servidor rejeita o documento com `Dados inválidos`. Não fiz essa ampliação agora porque não há campos novos definidos no cliente.

### Verificações executadas

| Verificação | Resultado |
|---|---|
| `npm run test:db` (`database.mjs` + `queue.mjs`) | **OK** — "PostgreSQL isolado com Auth simulado • migração, RLS, FK, idempotência, XP e cascata OK" (com as duas migrações aplicadas em ordem) e "Fila simulada, perda de confirmação, reinício, importação, backup, mesclagem e exclusão OK" |
| Sondas no PGlite com a migração nova | OK — payloads com IDs fora de faixa retornam `Dados inválidos`; `attempts` com `project:true` e `reviews` com `next` inteiro grande (ms) aplicam normalmente; `reviews_lesson_uid_check` criada e validada (`convalidated=true`), rejeita `DM-999` e aceita `DM-400`; `study_sync` segue `prosecdef=true`, `proconfig=[search_path=""]`, sem `execute` para `anon`, com `execute` para `authenticated` |
| `node --check` em `supabase/tests/database.mjs`, `queue.mjs` | OK |
| `supabase/config.jsonc` (parse JSONC) | Válido |
| `npm test` (`check.mjs`) | **Não executado com sucesso neste ambiente** — Chromium `/usr/bin/chromium` morre com SIGTRAP (code 133) ao abrir a primeira página (problema de ambiente já registrado em `docs/agent-progress.md`, não relacionado a esta revisão) |
| `supabase/tests/auth.mjs`, `devices.mjs`, `lifecycle.mjs` | **Não executados** — exigem pilha Supabase local (CLI/Docker) e Chromium, ausentes neste ambiente; dependem também de `@supabase/supabase-js`, que não está instalado em `node_modules` |

### Limitações

- As dependências `@electric-sql/pglite` e `idb` estavam **ausentes** de `node_modules` neste ambiente (embora em `package.json`/lockfile); para rodar `npm run test:db` foram instaladas em diretório temporário e apontadas por link simbólico em `node_modules` (ignorado pelo Git). `@supabase/supabase-js` continua ausente, o que impede `npm run build`/testes que o importam neste ambiente. Um `npm ci` em máquina com rede restaura o esperado.
- Os testes `auth.mjs`/`devices.mjs`/`lifecycle.mjs` contra os serviços reais (Auth/PostgREST/Mailpit) não foram repetidos aqui; a lógica do handler de exclusão e do RPC não foi alterada nesta rodada.
<!-- AGENTE 19: fim -->

<!-- AGENTE 29: inicio -->
## Compatibilidade de browsers

Agente 29 — Compatibilidade de browsers. Branch `feat/devmind-1.4-motion`. Nada foi alterado em código; só diagnóstico e documentação. Não foram repetidos os testes já falhados (Chromium SIGTRAP, playwright-core com Firefox do sistema, Playwright WebKit).

### Ambiente

- aarch64, Debian 13 (trixie), Node v20.19.2, npm 9.2.0.
- `/usr/bin/chromium` (SIGTRAP, code 133 ao abrir a primeira página — diagnóstico anterior), `/usr/bin/firefox` = Firefox ESR 153.9.0esr, `/usr/local/bin/geckodriver` 0.37.1, `/tmp/selenv` com Selenium 4.55.0 (WebDriver BiDi).
- `~/.cache/ms-playwright`: só `chromium_headless_shell-1260` e `ffmpeg-1013`. Sem Firefox/WebKit do Playwright (revisões exigidas pelo playwright-core 1.66.1: firefox-1589, webkit-2413).
- Outros navegadores/motores procurados e **ausentes**: epiphany/epiphany-browser, WebKitWebDriver, MiniBrowser, webkit2gtk, lynx, w3m, links/logs/elinks, midori, netsurf, surf, qutebrowser, google-chrome*.
- `gnome-www-browser` e `x-www-browser` são links para `/usr/bin/firefox-esr` (não é outro navegador).
- `tools/browser-smoke.py` **não existe nesta branch** (existe só em `origin/main`/`feature/devmind-website`, commit `e6df8fe`). Não foi criado aqui.
- `docs/quality-report.md` não existia quando este agente começou; foi criado/ocupado por outros agentes em paralelo. Esta seção foi acrescentada no fim.

### O que funcionou localmente (testes executados de fato)

Novo caminho testado: **Firefox ESR 153.9.0esr em headless via geckodriver 0.37.1 + Selenium 4.55** (`/tmp/selenv/bin/python`, scripts em `/tmp/agent29/`). Ao contrário do Playwright/Firefox, esse caminho inicia e conecta.

- Abertura de `about:blank`: OK (9,4 s para subir), `browserVersion` 153.9.0, `CSS.supports` para `:has()`, `color-mix()`, `dvh`, `backdrop-filter` e `text-wrap: balance` todos `true`.
- Site oficial (`site/`, build `npm ci` + `npm run build`, vite 8.4.6): **renderiza completo** no Firefox quando servido no caminho `/DevMind/` como o GitHub Pages faz (`python3 -m http.server` sobre uma cópia do `dist/`): `#root` com 5 filhos, 12.514 px de altura, 9.517 caracteres de texto, 12 seções, 11 `<details>` do FAQ, 17 âncoras de menu, nenhuma imagem quebrada, nenhum recurso com HTTP ≥ 400. Captura: `/tmp/agent29/site_pages.png`. O mesmo site em `vite preview` **não renderiza** (ver achado abaixo).
- CSS moderno encontrado no site `site/src/styles.css`: `color-mix(in srgb, ...)` (3 usos no CSS compilado), `text-wrap: balance`, `backdrop-filter` (7 usos). Todos suportados pelo Firefox ESR testado.

### O que ficou bloqueado (com evidência)

| Verificação | Resultado |
|---|---|
| Aplicativo DevMind (`dist/`) em Firefox | **Bloqueado no estado atual do ambiente** — o bundle servido (`dist/index.html` → `/assets/index-C15trWtr.js`) contém um import nu `import{createClient as s}from"@supabase/supabase-js";`. O Firefox lança `TypeError: The specifier "@supabase/supabase-js" was a bare specifier, but was not remapped to anything` (linha 1 do bundle) e o `#root` fica vazio. O mesmo vale para qualquer navegador. A causa é o `@supabase/supabase-js` ausente de `node_modules` no momento do build (o `node_modules/@supabase` apareceu e sumiu durante a sessão, com outros agentes mexendo em installs); um build limpo em `/tmp/agent29/appdist2` também deixou o import nu nesses instantes. Não é regressão de compatibilidade do Firefox |
| App com `vite preview` | Ver achado de `base` do preview abaixo (afeta site e app igualmente) |
| E2E do site (`site/tests/e2e/`, 5 projetos) | **Não executado** nesta branch: os arquivos existem só em `origin/main`/`feature/devmind-website` (`e6df8fe`), não em `feat/devmind-1.4-motion`. E o `@playwright/test` e os browsers do Playwright (firefox-1589, webkit-2413) não estão instalados; o Chromium morre com SIGTRAP |
| WebKit/Safari, mobile-chrome, mobile-safari | **Não executado** — sem WebKit instalado e Chromium quebrado neste ARM64 |
| `tools/browser-smoke.py` (Firefox + Selenium) | **Não executado** — arquivo ausente nesta branch. O mesmo mecanismo (geckodriver + Selenium + Firefox ESR) foi comprovado à mão, ver acima |

### Achado: `vite preview` serve fora do `base`

O `site/vite.config.js` usa `base: command === "serve" ? "/" : "/DevMind/"`. O `vite preview` resolve a config com `command: "serve"`, então em vite 8.4.6 o preview monta `base "/"`, enquanto o HTML compilado aponta para `/DevMind/assets/...`. Resultado executado: `http://127.0.0.1:4173/DevMind/` devolve o `index.html` cu (fallback SPA), o JS/CSS em `/DevMind/assets/...` devolve **também o HTML do SPA** (`text/html`, 9.621 B) em vez do bundle → o React nunca monta e a página fica preta (captura `/tmp/agent29/site.png`; nenhum recurso com status ≥ 400 — o JS pedido em `/DevMind/assets/index-*.js` volta com `200` e `content-type: text/html`, tamanho 9.621 B, que é o próprio `index.html` do fallback SPA, não o bundle). Confirmado com `vite.resolveConfig({isPreview:true})`: `base="/"`, `rawBase="/"`. Os assets reais só respondem em `http://127.0.0.1:4173/assets/...`.

O `site/playwright.config.ts` de `origin/main` define o webServer como `npm run preview ... --port 4173` e `baseURL = http://127.0.0.1:4173/DevMind/` (comentário: "Como o base do build é /DevMind/, o preview serve a página em http://127.0.0.1:4173/DevMind/"). Pela evidência, no CI isso também cairia no mesmo erro a menos que o `base` do preview seja corrigido (por exemplo, condicionar `base` a `isPreview` em vez de `command`, ou servir com um servidor estático sob `/DevMind/` como o Pages). **Ao vivo neste ambiente, o jeito que renderizou foi servir o `dist/` sob `/DevMind/` com um servidor estático, que é como o GitHub Pages serve.** Não alterei `site/vite.config.js` (fora do escopo deste agente).

### Caminho de CI (GitHub Actions, ubuntu-latest / x86_64)

Os workflows que existem nesta branch só fazem: `Pages` (`site/**` → `npm ci` + `npm run build` → deploy) e `Release` (tag `v*` → `npm ci` + `python3 android/build.py` + APK). Nenhum dos dois roda testes de navegador.

Em `origin/main`/`feature/devmind-website` (commit `e6df8fe`) existe o caminho pronto para os testes que não rodam neste ARM64:

- `.github/workflows/site-tests.yml` — `runs-on: ubuntu-latest`, Node 24, `npm ci`, `npx playwright install --with-deps chromium firefox webkit`, `npm run build`, `npx playwright test`. Roda em PR/push que mexam em `site/**`.
- `site/playwright.config.ts` — 5 projetos contra `vite preview`: `chromium` (Desktop Chrome), `firefox` (Desktop Firefox), `webkit` (Desktop Safari), `mobile-chrome` (Pixel 7) e `mobile-safari` (iPhone 14), mais o projeto `live` (smoke contra o Pages). `retries: 1` em CI.
- `.github/workflows/pages.yml` (versão de `origin/main`) — job `test` como portão antes de `build`/`deploy`, usando os mesmos 3 navegadores.
- `.github/workflows/site-smoke-live.yml` — smoke pós-publicação contra `https://michaelasd091-art.github.io/DevMind/`, só Chromium (`@live`).
- `tools/browser-smoke.py` — alternativa headless com Firefox + Selenium/geckodriver para rodar aqui; é basicamente o mesmo mecanismo que funcionou neste diagnóstico.

Recomendação para a próxima rodada / merge: trazer esses arquivos de `origin/main` para a `feat/devmind-1.4-motion` (eles não estão nesta branch) e, antes de confiar no portão, corrigir o `base` do `vite preview` (achado acima) — senão o `npx playwright test` cai no HTML de fallback no lugar do JS em qualquer navegador.

### Limitações

- Nenhum navegador da matriz além do Firefox ESR foi executado neste ARM64 (Chromium com SIGTRAP; sem WebKit; Firefox/WebKit do Playwright não instalados). Não há resultado de WebKit/Safari nem de Chrome/Chromium neste ambiente.
- O app (IDE/lições) não pôde ser aberto em nenhum navegador nesta rodada por causa do `@supabase/supabase-js` ausente no `node_modules` durante o build — bundle atual com import nu. O site (buildado e servido como Pages) renderizou integralmente no Firefox ESR.
- O E2E do site e os workflows de CI não foram executados (dependem do GitHub Actions; não houve push/commit, conforme instrução).
- `site/node_modules` foi instalado só para este teste (diretório ignorado pelo Git); `site/dist` foi gerado e não é versionado (`.gitignore`); scripts e capturas ficaram em `/tmp/agent29/`.
<!-- AGENTE 29: fim -->
