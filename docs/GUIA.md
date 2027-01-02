# DevMind para Android

O APK é universal e foi compilado para Android 9 ou superior (API 28 a partir da versão 1.0), com Android System WebView atualizado. A partir da 1.4, o script remove INTERNET do manifesto dos pacotes sem Supabase. O modo visitante funciona desde a primeira abertura sem rede. O aplicativo usa uma tela Android em Java, interface React, lógica de orientação e análise em Python no Pyodide e execução de JavaScript em QuickJS.

## Novidades da 1.4

Confira o número de versão no Início e em Perfil. Toque em Python ou JavaScript para abrir os vinte módulos da linguagem. Use **Mapa** para ver a sequência ou a lupa para localizar uma lição. Em uma lição, escolha **Tentar responder** e depois **Verificar resposta**. O botão **Praticar no editor** abre o rascunho da lição. **Abrir desafio do módulo** tem a própria área de trabalho.

Além dos testes abaixo, rode `python3 -B -m unittest test_python test_backend` e `node test_js.mjs`. Para testar a interface do pacote assinado, extraia a pasta assets, exporte `APK_ASSETS` com o caminho dela e rode `node android/smoke.mjs` e `npm run test:mobile`. Verifique o certificado e o versionCode antes de instalar por cima de um APK antigo. Faça uma cópia do progresso em **Perfil → Exportar meus dados** antes da atualização.

## Para estudar

Em **Trilhas**, escolha uma linguagem e um módulo ou abra **Fundamentos** para continuar a sequência antiga. Pesquise por título ou UID. A lista mostra o percentual por módulo e permite retomar a última atividade. A sequência sugerida não bloqueia o acesso.

O catálogo combina as 18 lições originais e as 400 de `DevMind_400.json`. Em `data.js`, os IDs originais 0 a 17 correspondem a `base-0` a `base-17`. Os IDs 18 a 417 correspondem a `DM-001` a `DM-400`. As trilhas 0 a 5 mantêm os mesmos grupos. Os módulos 6 a 25 são de Python e os 26 a 45 são de JavaScript. A aplicação lê o JSON local uma vez por carregamento, verifica colisões e não grava o catálogo no perfil.

1. Leia o exemplo e a saída antes de responder. A ordem das alternativas fica salva para a mesma tentativa. Confira a explicação e os dois casos depois de responder.
2. Use **Abrir no editor** para praticar. Só o botão de execução ou o atalho inicia o programa. O rascunho fica separado por pessoa, lição e linguagem. Use o relógio da IDE para restaurar a última execução bem-sucedida.
3. Cada acerto alterna a pergunta. Cada lição rende 100 XP uma vez. As revisões voltam em 1, 3, 7, 14 e 30 dias de acordo com os acertos consecutivos. Um erro reinicia o intervalo.
4. No fim de cada módulo há um desafio independente. Toque em **Conferir resposta** para abrir a solução. Os 40 desafios não entram na contagem de lições nem nos três projetos originais.


- Abra **Perfil → Importar histórico** e selecione o arquivo JSON extraído do ZIP de exportação. A importação é opcional. Selecione um arquivo de cada vez. Cada análise substitui a anterior.
- **Orientador** apresenta em ordem de prioridade os temas para reforço. Toque em um deles para iniciar uma lição. Dentro da lição, peça uma pista, outro exemplo, o conceito ou a solução. O orientador usa o exemplo da lição atual e considera os erros das 418 lições.
- **Editor** permite trocar entre Python e JavaScript. A primeira execução de Python pode demorar. Para exibir o resultado, use print ou console.log. A barra acima do botão de execução facilita a digitação de símbolos. Use apenas código que você conhece. O editor roda trechos curtos e síncronos, sem entrada interativa, pacotes externos ou DOM.
- No menu superior, abra **Projetos** para resolver três desafios com testes nas duas linguagens. Cada projeto concede 200 XP uma vez. O teste confere exemplos de saída e não prova a correção geral da solução ou sua complexidade.
- O mesmo menu dá acesso às **Revisões** e ao **Laboratório**. Toque no indicador de sequência para ver o resumo semanal.

## Conta, sincronização e backup

Em **Perfil**, continue como visitante ou, em uma instalação configurada, crie uma conta com e-mail e senha e digite o código recebido. A recuperação de senha usa outro código. Entrar, confirmar o e-mail, recuperar a senha, sincronizar e excluir a conta exigem internet. A sessão fica em memória. Depois de fechar ou recarregar, entre de novo para acessar o cache privado.

- Na primeira entrada, compare os resumos. Você pode mesclar os dados do visitante, mantê-los separados ou decidir depois. As chaves antigas e a cópia do visitante permanecem no aparelho.
- Crie um projeto pessoal em **Projetos**, adicione arquivos e edite-os no celular. Antes de mudar de aparelho, confira **Salvo na nuvem** em Perfil e a última confirmação. **Salvo neste aparelho** indica apenas a gravação local. A fila tenta novamente quando a conexão volta. Para atualizar manualmente, toque em **Tentar novamente**.
- Em caso de conflito, compare as duas versões em Perfil. **Manter as duas** cria uma cópia recuperada. Se outro aparelho removeu o arquivo, a recuperação cria um novo arquivo. Sair com pendências mantém a fila local vinculada à mesma conta.
- **Exportar meus dados** gera um JSON de estudo `devmind.backup.1`. Guarde o arquivo com cuidado, pois ele contém código e dados pessoais em texto legível. **Importar backup** valida o formato e o tamanho (até 12 MB) antes de mesclar. O backup é um retrato do estudo atual e da última versão bem-sucedida de cada arquivo. Resolva conflitos antes de exportar. O histórico completo de versões do servidor não faz parte do arquivo.
- **Excluir conta** exige confirmação e senha atual. A exclusão remove os dados da conta no servidor e o cache desta conta neste aparelho. Cópias exportadas, dados de visitante e caches em outros aparelhos precisam ser tratados separadamente.

## Dados e limites

As mensagens são analisadas localmente, por conversa, considerando os primeiros 12.000 caracteres de texto de cada mensagem sua. O formato principal é um array de conversas com mapping. Também são aceitas listas com messages ou mensagens com role e content. O nome pode ser conversations.json ou conversas.json. O arquivo precisa estar disponível no aparelho. O app não mantém acesso contínuo ao arquivo. Importe de novo para atualizar. Arquivos com conversas individuais muito grandes podem exceder a memória disponível.

O orientador é baseado em regras e exemplos. Uma menção isolada indica interesse. Expressões de dificuldade somadas ao tema indicam possível dúvida. São priorizados indícios dos 90 dias anteriores à importação, se houver data. A análise de recência é descartada 90 dias após importar. O plano também usa até seis tentativas por tema nos últimos 30 dias, dentre as últimas 200 atividades. Acertos reduzem a prioridade. A classificação de mensagens e trechos de código é aproximada.

O app mantém o progresso, as preferências, os rascunhos, respostas e a fila no IndexedDB por usuário. O visitante mantém também a chave `devmind-v1`. As conversas não são salvas. As contagens da análise e as saídas do console ficam no dispositivo e não vão para a sincronização ou o backup. O app avisa se a gravação falhar. Exporte antes de limpar os dados ou desinstalar. Uma execução ou importação pode ser interrompida ao fechar.

No navegador, abra a compilação de produção uma vez online em HTTPS ou localhost, servida na raiz. O service worker prepara os recursos estáticos para reabrir offline se houver espaço e o navegador permitir. O servidor de desenvolvimento não usa esse cache. No Android, os recursos já estão no APK. O WebView mantém a origem `https://appassets.androidplatform.net`, bloqueia HTTP e só libera o host HTTPS configurado para Auth, a RPC de sincronização e a função de exclusão. Consulte [Supabase e testes locais](../supabase/README.md).

## Executar e testar o código

Use Node 24 e Python 3.12. Execute npm ci e npm run dev. Para gerar a versão web, execute npm run build. Para rodar os testes com Chromium instalado em /usr/bin/chromium, sirva dist na porta 3000.

    python3 -m http.server 3000 --bind 127.0.0.1 --directory dist

Em outro terminal, execute npm test, node ide-test.mjs, node mobile.mjs e python3 -B test_python.py. Para testar os arquivos internos de um APK, extraia a pasta assets e defina APK_ASSETS como seu caminho para node mobile.mjs. Esses testes simulam um navegador móvel e não substituem um dispositivo Android.

## Compilar o APK em Linux

Instale o SDK Android com a plataforma 35 e build-tools 35.0.0, Java 21 e o compilador Eclipse ECJ 3.39.0. Configure ANDROID_HOME e coloque o ECJ em $ANDROID_HOME/ecj.jar. Após npm ci, execute

    export BUILD_TOOLS="$ANDROID_HOME/build-tools/35.0.0"
    export ANDROID_JAR="$ANDROID_HOME/platforms/android-35/android.jar"
    python3 android/build.py

O APK sai na pasta acima da raiz do projeto. O script cria uma chave de assinatura local em ~/.devmind na primeira execução. Proteja essa pasta e reutilize-a para atualizar as suas próprias compilações. O ZIP não inclui chaves. Uma compilação com outra assinatura não pode atualizar uma instalação anterior no mesmo aparelho.

## Testes adicionais da 1.3

- `npm run test:catalog` confere IDs, módulos, alternativas, respostas e variantes. `npm run test:db` usa PostgreSQL em WebAssembly e uma fila simulada.
- Com `dist` na porta 3000, execute `npm run test:curriculum`. O teste cobre dados antigos, as duas variantes em cinco lições, larguras de 360, 390 e 820 px e recarga offline.
- Com `npm run dev -- --host 127.0.0.1 --port 5173 --strictPort`, execute `npm run test:workers`. São 600 programas em cada linguagem, com testes de função vazios e saídas exatas. Há também sete casos extras.
- Veja o [registro dos testes e limitações](VALIDACAO.md). Para gerar o APK com conta opcional, exporte as duas variáveis públicas no terminal **antes** de executar `android/build.py`. A lista de destinos Android usa o endereço desse ambiente. Sem essas variáveis a compilação padrão é para visitante.

## Publicar uma versão

As versões são publicadas no GitHub Releases pelo script `scripts/publish-release.sh`, que compila, valida o APK, cria a tag e a release, anexa o APK e atualiza o branch `downloads` com o `SHA256SUMS`. Sem `--apply`, o script só mostra o plano. O passo a passo está em [docs/PUBLICAR.md](PUBLICAR.md).

## Capturas e apresentação

O teste ide-test.mjs recria as capturas em docs usando uma sessão de teste. O teste mobile.mjs salva imagens de diagnóstico em ../scratch. Com ReportLab e fontes DejaVu no Linux, execute python3 docs/apresentar.py na raiz para gerar o PDF.
