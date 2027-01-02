# Auditoria de segurança — DevMind 1.4.0

Documento de referência das medidas de endurecimento aditivo da 1.4.0.
Nenhuma alteração aqui quebra o cliente atual (1.3.x): as mudanças são
aditivas, mantêm o contrato retornado ao cliente e só **restringem** o que
antes era aceito sem validação.

Aplicam-se em três camadas:

1. **Executor local** (`sandbox.js`, `runner.js`, `public/student.py`) — o
   código do aluno roda em ambiente isolado dentro do WebView/APK.
2. **Android** (`android/MainActivity.java`) — endurecimento do WebView que
   hospeda o app.
3. **Servidor** (`supabase/migrations/202701030001_security_1_4_0.sql`,
   `supabase/functions/delete-account/`) — cotas, validação de contrato e
   exclusão de conta.

---

## 1. Executor local

### Python (`sandbox.js` + `public/student.py`)

O código do aluno em Python roda dentro de um **worker dedicado**, criado por
um iframe opaco (`sandbox="allow-scripts"`) que só executa o runtime
empacotado. O host nunca expõe URL de proxy nem acesso à rede real.

| Medida | Detalhe |
|---|---|
| **Rede fechada** | `self.fetch` responde apenas a `https://runtime.invalid/<asset>` e só para recursos pré-carregados no `files` (pyodide.js, pyodide.asm.js, pyodide.asm.wasm, python_stdlib.zip, pyodide-lock.json, student.py). Qualquer outro `origin` ou nome lança `Recurso bloqueado`. |
| **Memória WASM limitada** | `WebAssembly.Memory` é subclasseado para forçar `maximum ≤ 2048` páginas = **128 MiB** de memória linear (o Pyodide já pede máximo ≥ 2048; o teto impede que um programa peça mais). |
| **CSP do srcdoc** | O iframe do sandbox carrega com `default-src 'none'; script-src 'unsafe-inline' 'unsafe-eval' blob:; worker-src blob:; connect-src 'none'; base-uri 'none'; form-action 'none'`. |
| **Boot único** | O `host()` só cria o worker se a primeira mensagem for `{boot:true, files, script}`; depois disso não aceita trocar o script do runtime. |
| **Encerramento limpo** | `terminate()` envia `{close:true}` ao iframe, que chama `worker.terminate()` e zera a referência — o worker do Pyodide não fica vivo após o descarte. |
| **Limite de tempo em Python puro** | `sys.settrace` no `student.py` interrompe laços de Python puro aos **3 s**, devolvendo `TempoExcedido · O programa demorou mais de 3 segundos.` no lugar da interrupção bruta. O host também encerra o worker aos 3 s (fallback para laços em C). O trace é restaurado em `finally`. |
| **Isolamento do DOM/IndexedDB** | O worker não tem `document`, `window`, `localStorage` nem `indexedDB`; o teste de `import js; js.indexedDB.open(...)` devolve `isolated`. |

### JavaScript (`runner.js`)

O código do aluno em JS roda no QuickJS (`quickjs-emscripten`) dentro de um
worker `type:"module"` sem DOM, IndexedDB nem localStorage.

| Medida | Limite |
|---|---|
| `MAX_CODE` | 200.000 caracteres de código por execução (`RangeError Código grande demais`) |
| `MAX_TESTS` | 50 casos de teste processados por execução (corta o restante) |
| `MAX_ROWS` | 50 linhas retornadas ao host |
| `MAX_OUTPUT` | 4.000 caracteres por linha de saída |
| `MEMORY_BYTES` | 8 MiB de heap QuickJS |
| `STACK_BYTES` | 256 KiB de pilha |
| `DEADLINE_MS` | 300 ms por caso (`InternalError interrupted`), igual à 1.3 |

O `console` do aluno é substituído por um coletor local (`__out`) que trunca
cada linha em 500 caracteres e o total em 100 linhas, evitando que um `print`
gigante esgote memória. A saída é convertida com `text()` (que preserva
formato, erros e dicas da versão 1.3).

---

## 2. Android (`android/MainActivity.java`)

Reforço do WebView que hospeda o app dentro do APK. A página roda em
`https://appassets.androidplatform.net/index.html` (origem local do APK).

| Medida | Efeito |
|---|---|
| **CSP do documento** | `default-src 'none'; script-src 'self' 'unsafe-inline' 'unsafe-eval' 'wasm-unsafe-eval' blob:; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self'; worker-src 'self' blob:; connect-src 'self' <cloud>; frame-src 'self' blob:; base-uri 'none'; form-action 'none'; object-src 'none'; frame-ancestors 'none'` — injetada como header `Content-Security-Policy` apenas nos `.html` servidos do APK. `connect-src` só libera o Supabase configurado (ou `'none'`). |
| **Sem acesso a arquivos** | `setAllowFileAccess(false)`, `setAllowContentAccess(false)`, `setAllowUniversalAccessFromFileURLs(false)`, `setAllowFileAccessFromFileURLs(false)`. |
| **Sem janelas novas** | `setJavaScriptCanOpenWindowsAutomatically(false)`, `setSupportMultipleWindows(false)`. |
| **TLS sempre verificado** | `onReceivedSslError` chama `handler.cancel()` — nunca "prosseguir" com certificado inválido. |
| **Sem rede quando offline** | `setBlockNetworkLoads(CLOUD.isEmpty())`, `setMixedContentMode(MIXED_CONTENT_NEVER_ALLOW)`. |
| **nosniff** | Todo recurso do APK responde com `X-Content-Type-Options: nosniff`. |
| **Sem cache** | Recursos servidos com `Cache-Control: no-store`. |

---

## 3. Servidor

### Cotas e validação (`202701030001_security_1_4_0.sql`)

A migration é **aditiva e não destrutiva**: cria a tabela privada
`devmind_private.quotas` (sem grants, com RLS), a função `study_limits()`, a
função de retenção `prune_versions()` e **substitui `study_sync`** por uma
versão validada com a mesma assinatura e os mesmos retornos
(`{revision, document, status, xp}`). A assinatura antiga continua existindo
por compatibilidade de migração, mas perde o `grant` (bloco 4 revoga por
defensividade).

| Limite | Valor | Quando rejeita |
|---|---|---|
| **Escritas/dia** (`writes_day`) | 240 | `q.writes >= 240` → `Limite excedido` |
| **Bytes/dia** (`bytes_day`) | 64 MiB | `q.bytes + doc_bytes > 64 MiB` → `Limite excedido` |
| **Doc único** (`doc_bytes`) | 12 MiB | `octet_length(payload) > 12 MiB` → `Dados inválidos` |
| **Intervalo mínimo** (`min_interval_ms`) | 0 = desativado | Parâmetro operacional: se > 0, `now() - last_write < intervalo` → `Limite excedido`. Off por padrão porque a sincronização automática do cliente grava várias vezes em sequência e o intervalo fixo de 750 ms rejeitava escritas legítimas (e quebrava `supabase/tests/database.mjs`). |
| **Versões/arquivo** | 40 | `prune_versions` mantém as 40 mais recentes |
| **Arquivos ativos** | 400 | `n_files > 400` → `Limite excedido` |
| **Projetos** | 100 | `n_projects > 100` → `Limite excedido` |
| **Tentativas** | 5.000 | `attempts > 5000` → `Limite excedido`; retenção de `attempts` em 5.000 |

Validações de contrato no `study_sync` (todas → `Dados inválidos`, sem efeito
parcial):

- **Tipos escalares**: `name` string 1–64; `goal` número 1–7; `language` ∈
  {`js`,`py`,`null`}; `last` ∈ {`editor`, `missao|pratica|trilha|desafio|projeto|arquivo/<slug>`}; `current` 0–417.
- **Listas**: `done` 0–417; `solved` 0–2; `removed` slug 1–150; `imports` strings ≤ 200.
- **Reviews**: chave 0–417; valor com `variant` 0–9999, `times` 0–9999 e `next` numérico.
- **Attempts**: `id` 0–417, `event` UUID, `ok` booleano; `project` booleano/nulo (e `id ≤ 2` se `project:true`); `at` timestamp não no futuro (> 1 dia).
- **Practice**: `topic` 0–417, `ok` booleano.
- **Projetos/arquivos**: nome 1–100; chave de projeto ≠ `catalog`; todo arquivo em `files` precisa de projeto existente **e** chave em `code`; chaves de `code`/`working` seguem `[a-zA-Z0-9-]{1,150}` e não podem sombrear `Object.prototype` (`__proto__`, `constructor`, `toString`, …). `code` sem `files` é permitido (arquivos de catálogo como `DM-400-js`), igual ao contrato do cliente em `study.js`.
- **Sem regressão**: `done`/`solved`/`removed` novos contêm os anteriores (`Dados anteriores ausentes` se não).

Segurança do RPC: `security definer`, `search_path=''`, exige
`auth.uid() = owner_id` e `email_confirmed_at`; sem `execute` para
`public`/`anon`; `authenticated` só executa `study_sync` e faz `select` das
próprias linhas (RLS `owner_only`).

### Exclusão de conta (`delete-account/`)

- **CORS restrito**: `DEVMIND_ALLOWED_ORIGINS` (separada por vírgula) define a
  lista de origens; vazio = sem header CORS (só mesma origem, como o app no
  APK). Requisição com `Origin` fora da lista → `403`.
- **CSRF**: se o `Origin` vier, precisa estar na lista; caso contrário `403`.
- **Validação forte**: bearer token válido + e-mail confirmado + `confirm ===
  true` + senha atual (`signInWithPassword` e comparação de UUID).
- **Revogação global**: `admin.auth.admin.signOut(token, "global")` revoga
  todas as sessões do usuário antes de `admin.auth.admin.deleteUser(user.id)`.
- `service_role` nunca sai do servidor; `verify_jwt: false` no gateway só
  porque o handler faz a validação própria.

---

## Fora de escopo / pendências

- **Testes em aparelho físico / APK assinado**: o APK não foi montado neste
  ambiente (build-tools x86_64 em aarch64; `@supabase/supabase-js` ausente).
  Validado por compilação Java (`ecj` 0 erros) e análise estática.
- **Serviços Supabase reais**: `study_sync` e o handler foram validados em
  PGlite com Auth simulado; os serviços reais (Auth/PostgREST) não foram
  repetidos. `node supabase/tests/database.mjs` e `node supabase/tests/queue.mjs`
  passam com a migration 1.4.0 aplicada (migração, RLS, idempotência, XP,
  cascata e fila). Corrigido durante essa validação: `jsonb_typeof(text)` em
  `imports`, alias `k` ambíguo em `files`, `d := payload` ausente na nova
  `study_sync`, regra incorreta de "código sem files", e intervalo mínimo de
  750 ms (agora `min_interval_ms = 0`, off por padrão).
- **Navegadores**: o app não pôde ser aberto em navegador neste ambiente por
  causa do import nu de `@supabase/supabase-js` no bundle (dependência ausente
  no momento do build).

**Validação manual pendente** (nada de executar testes do app em runtime):
confirmar em aparelho o teclado/rotação/offline, o comportamento do
`study_sync` contra um Supabase real e a exclusão de conta ponta a ponta.
