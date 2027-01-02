# Contas opcionais do DevMind

A compilação padrão abre o visitante. As lições, a IDE, os três projetos, os arquivos pessoais, a análise de conversas e as revisões funcionam localmente. Conta, envio de e-mail, exclusão e sincronização dependem do Supabase.

## Ambiente isolado de desenvolvimento

Use Node 24, Docker e Supabase CLI 3 compatível com `config.jsonc`. Execute a partir da raiz do repositório, em uma cópia de desenvolvimento sem vínculo com produção.

```sh
npm ci
supabase start
supabase migration list --local
```

O primeiro início aplica `supabase/migrations/202701010001_devmind.sql`. Em uma base de desenvolvimento existente, confira as migrations pendentes e use `supabase migration up --local`. Para repetir do zero **somente em uma instância descartável**, `supabase db reset --local` apaga os dados de teste e reaplica o esquema. Não use esses testes com contas reais.

Na saída local do CLI, identifique a URL da API e a chave pública do projeto. Não cole a saída inteira em arquivos ou logs. Exporte no terminal apenas o endereço local e a chave pública. Alternativamente use `.env.development.local`, ignorado pelo Git.

```sh
export VITE_SUPABASE_URL=http://127.0.0.1:54321
export VITE_SUPABASE_PUBLISHABLE_KEY='SUBSTITUA_PELA_CHAVE_PUBLICA_LOCAL'
npm run dev -- --host 127.0.0.1 --port 5173 --strictPort
```

Abra `http://127.0.0.1:5173/#perfil`. Só o servidor Vite de desenvolvimento em 127.0.0.1 aceita a API HTTP de loopback. Confira o código recebido no capturador de e-mails local em `http://127.0.0.1:54324`. A função de exclusão pode ser servida em outro terminal com `supabase functions serve delete-account`. O ambiente da função precisa fornecer `SUPABASE_URL`, `SUPABASE_ANON_KEY` e `SUPABASE_SERVICE_ROLE_KEY`. A credencial privilegiada pertence exclusivamente ao servidor. O handler valida o bearer token com Auth, exige e-mail confirmado, confirmação explícita e senha atual, compara os UUIDs, solicita encerramento global e exclui o próprio usuário. A configuração `verify_jwt: false` no gateway deixa a validação para esse handler, inclusive em projetos com chaves novas. Não remova a verificação do handler.

## Aplicação web e Android com conta

Para um ambiente de homologação autorizado, use um projeto isolado com a migration e a função instaladas. Configure SMTP e copie `templates/otp.html` nos modelos de confirmação de cadastro e recuperação de senha. Habilite confirmação de e-mail, senha mínima de oito caracteres, rotação de refresh tokens e limites contra abusos. A configuração local permite 30 cadastros ou logins e 30 verificações por IP em cinco minutos, 150 renovações por IP em cinco minutos e 30 e-mails por hora. O intervalo local de envio é de cinco segundos. Em serviço público aumente o intervalo, ajuste a cota ao provedor e monitore rejeições. O CLI local não configura automaticamente os limites de um projeto hospedado.

Defina a Site URL como a origem HTTPS exata da aplicação web. Deixe os redirecionamentos adicionais vazios neste fluxo. Tanto Android quanto web usam códigos digitados, sem links de login, callbacks, esquemas personalizados ou tokens em fragmentos de URL. O cliente desativa a detecção de sessões por URL. Assim, rotas como `#editor` permanecem independentes. O Android carrega os recursos locais em `https://appassets.androidplatform.net/index.html`. Não registre essa origem como destino de redirecionamento de credenciais.

Copie o formato de [.env.example](../.env.example) para o ambiente de compilação. Use `https://<referência>.supabase.co` sem barra final e uma chave `sb_publishable_…`. Exporte ambas as variáveis no mesmo terminal de `npm run build` e `python3 android/build.py`, pois o código Java usa o host do processo de compilação. Todo valor `VITE_` é público. Nunca coloque ali senha de banco, chave secreta, JWT de usuário ou chave administrativa. Use uma origem web exclusiva para o app. No APK, apenas a origem HTTPS configurada pode atender `/auth/v1/`, `/rest/v1/rpc/study_sync` e `/functions/v1/delete-account`. O modo padrão sem configuração bloqueia as cargas externas.

## Modelo, autorização e retomada

- O Auth é o único responsável por identidade, senhas e sessões. O cliente mantém tokens só em memória. O app volta ao visitante ao recarregar. Entrar de novo requer internet e reabre a fila do mesmo UUID. A sessão não é gravada em arquivo, Web Storage, Keystore ou backups.
- Nove tabelas públicas mantêm perfil, preferências, projetos, arquivos, versões, conclusões de lições e projetos, revisões e tentativas. O esquema privado contém o documento atual e recibos. As tabelas têm RLS, referências a `auth.users` com exclusão em cascata e política por UUID para leitura e escrita. As chaves estrangeiras compostas incluem o dono. `anon` não recebe acesso. `authenticated` tem leitura das próprias linhas e executa a RPC. A escrita direta é revogada. Não exponha os esquemas `auth` ou `devmind_private` via PostgREST.
- `study_sync` roda em uma transação com caminho de busca vazio. Compara `auth.uid()` com o dono, verifica a confirmação, cria o perfil idempotentemente e bloqueia a linha durante a comparação de revisão. Para escrita exige um UUID de operação, a revisão esperada e o documento de estudo. Cada conclusão única vale 100 ou 200 XP no servidor. O cliente não envia saldo de pontos.
- O IndexedDB guarda o estado local, a última base confirmada, as alterações pendentes e conflitos. A fila agrupa digitação ainda não enviada e preserva o ID de uma operação transmitida até receber confirmação. A sincronização ocorre no login, na retomada, na reconexão ou depois de uma pausa de 900 ms. Em caso de falha, o intervalo de repetição cresce de dois até 60 segundos. Ao sair, o aplicativo cancela a requisição e separa os caches por UUID.
- A revisão é por conta. Se outra sessão gravou primeiro, o cliente compara base, edição local e versão do servidor. Une conclusões e tentativas, mantém a variante mais avançada e usa a revisão mais próxima em empate. Código divergente exige escolha. Marcadores impedem que arquivos removidos reapareçam. Versões anteriores ficam no banco até a exclusão da conta. O relógio da IDE recupera a última versão bem-sucedida. A sincronização envia o documento completo, limitada a 12 MB no banco e 1 MiB por arquivo. O cache do dispositivo pode ser inspecionado por quem tem acesso ao armazenamento do navegador. Ele não substitui o bloqueio de tela.
- Conversas, análise, respostas do orientador e console ficam fora do documento portátil. O executor recebe apenas programas e testes. O Python usa worker em iframe de origem opaca com política de rede restritiva e runtime local. O limite da memória linear do Pyodide é 128 MiB e o temporizador de execução é de três segundos após carregar. O JavaScript usa a VM QuickJS com 8 MB e 300 ms por caso. O console limita a saída a 4.000 caracteres. Esses limites não representam uma cota global do processo do navegador.

## Validação

`npm run test:db` cria um banco PGlite temporário com papéis de Auth simulados e exercita a fila em memória. Para testar os serviços reais localmente, deixe o Vite acima aberto, exporte a chave pública local no novo terminal e execute

```sh
export SUPABASE_TEST_URL=http://127.0.0.1:54321
export SUPABASE_TEST_MAIL=http://127.0.0.1:54324
export SUPABASE_TEST_KEY="$VITE_SUPABASE_PUBLISHABLE_KEY"
export SUPABASE_TEST_WAIT=6000
node supabase/tests/auth.mjs
node supabase/tests/devices.mjs
```

Os testes usam endereços aleatórios em example.org e a API de mensagens do Mailpit. `devices.mjs` exige Chromium em `/usr/bin/chromium`. Os usuários fictícios permanecem na instância descartável. Para testar expiração e exclusão isoladamente, ajuste temporariamente `auth.jwt_expiry` para 60 segundos no ambiente de teste, reinicie a pilha e forneça `SUPABASE_TEST_ADMIN_KEY` apenas ao processo de teste via gerenciador de segredos local. Rode `node supabase/tests/lifecycle.mjs`, remova a variável e restaure a expiração. Esse teste chama diretamente o handler com clientes reais. Teste separadamente o gateway e o serviço de e-mail antes de qualquer implantação.

Veja [o que foi executado](../docs/VALIDACAO.md) nesta versão.
