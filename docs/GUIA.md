# DevMind para Android

O APK é universal e foi compilado para Android 9 ou superior (API 28 a partir da versão 1.0), com Android System WebView atualizado. Não solicita acesso à internet. O aplicativo usa uma tela Android em Java, interface React, lógica de orientação e análise em Python no Pyodide e execução de JavaScript em QuickJS.

## Para estudar

- Abra **Perfil → Importar histórico** e selecione o arquivo JSON extraído do ZIP de exportação. A importação é opcional. Selecione um arquivo de cada vez. Cada análise substitui a anterior.
- **Orientador** apresenta em ordem de prioridade os temas para reforço. Toque em um deles para iniciar uma lição. Dentro da lição, peça uma pista, outro exemplo, o conceito ou a solução. Há 18 lições com duas perguntas alternadas por lição e revisão espaçada.
- **Editor** permite trocar entre Python e JavaScript. A primeira execução de Python pode demorar. Para exibir o resultado, use print ou console.log. A barra acima do botão de execução facilita a digitação de símbolos. Use apenas código que você conhece. O editor roda trechos curtos e síncronos, sem entrada interativa, pacotes externos ou DOM.
- No menu superior, abra **Projetos** para resolver três desafios com testes nas duas linguagens. Cada projeto concede 200 XP uma vez. O teste confere exemplos de saída e não prova a correção geral da solução ou sua complexidade.
- O mesmo menu dá acesso às **Revisões** e ao **Laboratório**. Toque no indicador de sequência para ver o resumo semanal.

## Dados e limites

As mensagens são analisadas localmente, por conversa, considerando os primeiros 12.000 caracteres de texto de cada mensagem sua. O formato principal é um array de conversas com mapping. Também são aceitas listas com messages ou mensagens com role e content. O nome pode ser conversations.json ou conversas.json. O arquivo precisa estar disponível no aparelho. O app não mantém acesso contínuo ao arquivo. Importe de novo para atualizar. Arquivos com conversas individuais muito grandes podem exceder a memória disponível.

O orientador é baseado em regras e exemplos. Uma menção isolada indica interesse. Expressões de dificuldade somadas ao tema indicam possível dúvida. São priorizados indícios dos 90 dias anteriores à importação, se houver data. A análise de recência é descartada 90 dias após importar. O plano também usa até seis tentativas por tema nos últimos 30 dias, dentre as últimas 200 atividades. Acertos reduzem a prioridade. A classificação de mensagens e trechos de código é aproximada.

O app guarda no armazenamento local do WebView o perfil, a tela, as respostas em andamento, as pistas, os códigos, as últimas saídas, o progresso, as tentativas e as contagens da análise. O texto das conversas importadas não é guardado. Uma execução ou importação em andamento pode ser interrompida ao fechar. Os dados ficam separados da versão web. Desinstalar ou limpar dados apaga o progresso. A capacidade depende da cota de armazenamento do WebView. Evite códigos muito grandes.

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

## Publicar uma versão

As versões são publicadas no GitHub Releases pelo script `scripts/publish-release.sh`, que compila, valida o APK, cria a tag e a release, anexa o APK e atualiza o branch `downloads` com o `SHA256SUMS`. Sem `--apply`, o script só mostra o plano. O passo a passo está em [docs/PUBLICAR.md](PUBLICAR.md).

## Capturas e apresentação

O teste ide-test.mjs recria as capturas em docs usando uma sessão de teste. O teste mobile.mjs salva imagens de diagnóstico em ../scratch. Com ReportLab e fontes DejaVu no Linux, execute python3 docs/apresentar.py na raiz para gerar o PDF.
