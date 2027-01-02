# Verificações das prévias Android

A 1.4 foi criada a partir de `feat/devmind-1.4-motion` em `6982889`. Os testes Python e QuickJS vieram de `feat/devmind-2.0` em `50a98a9`. O teste de saída do Python foi adaptado ao contrato do catálogo, que retira apenas a última quebra de linha. O aplicativo da branch original da 2.0 ainda era o da versão 1.2.

A prévia 2.0 desta revisão estende a 1.4 com treino guiado. O orientador considera o tema das dificuldades, a linguagem, os rascunhos em andamento e as soluções que já passaram. Os exercícios verificam o valor retornado por `resolver(x)`. O botão de trocar linguagem abre uma cópia de trabalho independente. Há 12 exercícios disponíveis em cada linguagem.

## Instalação

Use Android 9 ou superior com WebView atualizado. Guarde um backup em **Perfil → Exportar meus dados**. Instale uma das versões por cima do APK 1.3.0 de teste. Para experimentar ambas, instale primeiro a 1.4.0. O Android trata os dois pacotes como atualizações do mesmo app. Não desinstale para contornar erro de assinatura, pois a desinstalação apaga os dados locais.

| Versão | versionCode | SHA-256 do APK testado |
| --- | --- | --- |
| 1.4.0 | 5 | `985ff05ffff7b6b47331204bdcca38dad6329270f914fd882ef2bf86a2f0a1f1` |
| 2.0.0-preview.1 | 6 | `fa303421504d75d8c3f9eda4f8f2ebb71f4accc4c29be640ae1abcadec61987e` |

Pacote `br.dev.mind.estudos`. O certificado SHA-256 das duas prévias e do arquivo 1.3.0 de teste é `e1e12f7d6f09deb0e2356cafbcaf91c8e98240677eef39e524035e58c2cd4c66`.

## O que foi conferido

- O script identifica o modo offline e remove a permissão INTERNET do manifesto compilado. A configuração da nuvem exige URL e chave pública válidas em conjunto. O WebView limita as rotas de autenticação. O pedido de backup se restringe à página local e verifica o limite em bytes. A importação aplica validações adicionais a datas numéricas, eventos e revisões.
- Corrigidos o contraste do painel, os olhos e o enquadramento do mascote, a separação entre pistas e solução, a retomada da tentativa e a distinção entre o exercício da lição e o desafio do módulo.
- Nos dois pacotes, a assinatura v3 e o alinhamento foram verificados. O manifesto compilado não declara permissões. Os 37 recursos de cada pacote foram comparados com a compilação correspondente. A verificação estática de padrões de credenciais não apontou segredos nos arquivos analisados.
- Chromium usou os recursos extraídos com requisições externas bloqueadas. Foram conferidos os atalhos de linguagem, a visualização de mapa, o perfil, os projetos e DM-400. A simulação de atualização preservou o armazenamento da mesma origem nas três versões. Um rascunho criado na 1.3 permaneceu disponível. Na 2.0 foram exercitadas a falha e a aprovação em Python, a aprovação em JavaScript e a recuperação dos dois códigos após recarga.
- 34 testes Python, testes dos três projetos em QuickJS, verificação do catálogo e testes de banco PGlite e fila local passaram. As 24 combinações de treino e linguagem foram verificadas com quatro casos cada. O teste de recomendação conferiu o mapeamento das 400 lições novas.

## Reprodução

Execute `npm run test:catalog`, `npm run test:db`, `python3 -B -m unittest test_python test_backend`, `node test_js.mjs` e, na prévia 2.0, `npm run test:training`. Compile conforme o [guia](GUIA.md). Para cada versão, confira o respectivo pacote com `python3 android/verify.py CAMINHO_DO_APK` antes de mudar a pasta dist. Com o diretório de recursos extraídos da versão atual em `APK_ASSETS`, rode `node android/smoke.mjs` e `npm run test:mobile`. Na branch 2.0, use `node android/upgrade.mjs pasta13/assets pasta14/assets pasta20/assets` para simular a atualização.

As verificações de interface foram feitas em Chromium. Não houve instalação em Android físico ou emulador, validação de teclado e seletor de arquivos nativos, auditoria completa de segurança ou configuração de produção. O serviço de contas não está ativo nestes pacotes. As branches de origem, a main e as releases foram preservadas.
