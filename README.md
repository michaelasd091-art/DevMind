# DevMind

**Aprenda Python e JavaScript no Android, mesmo sem internet.** Escreva código, execute testes e revise seus erros em português. Esta versão de desenvolvimento inclui **418 lições em 46 trilhas**, 40 desafios de módulo, três projetos guiados e um laboratório visual. A conta é opcional.

[**Baixar APK 1.2.0**](https://github.com/michaelasd091-art/DevMind/releases/download/v1.2.0/DevMind-1.2.0.apk) · [Apresentação em PDF](docs/DevMind.pdf) · [Versões](https://github.com/michaelasd091-art/DevMind/releases) · [Como contribuir](CONTRIBUTING.md)

<p align="center">
  <img src="docs/inicio.png" width="30%" alt="Página inicial com a missão de busca binária" />
  <img src="docs/editor.png" width="30%" alt="Editor de Python com uma função para gerar quadrados" />
  <img src="docs/laboratorio.png" width="30%" alt="Busca binária explicada passo a passo no laboratório" />
</p>

## Prévia Android 2.0.0-preview.1

A branch original da 2.0 em `50a98a9` continha testes e documentação sobre a base 1.2. Para manter as 418 lições, esta prévia foi implementada sobre a 1.4 revisada em `19b7540`. O número de versão interno é 6.

No Início, toque em **Treinar agora** para abrir a sugestão do orientador ou em **Ver treinos** para escolher a linguagem. Há 12 exercícios por linguagem com quatro verificações cada. Os rascunhos dos treinos e do editor livre ficam separados. Os treinos não afetam o XP das lições e dos três projetos.

Os pacotes desta revisão são offline e não ativam contas. Faça backup em Perfil antes de instalar a atualização. O Android normalmente impede instalar um pacote de código de versão inferior sobre um superior. [Verificações dos APKs](docs/ANDROID-PREVIAS.md).

## Android 1.4.0 em teste

A tela inicial mostra a versão, 418 lições e atalhos para Python, JavaScript e projetos. Em **Trilhas**, escolha entre lista e mapa. As lições têm três etapas. O desafio do módulo abre um arquivo separado do rascunho da lição.

Esta compilação local usa o código da branch de interface `feat/devmind-1.4-motion` em `6982889` e incorpora os testes de `feat/devmind-2.0` em `50a98a9`. O código de versão Android é 5. A compilação sem credenciais públicas não pede permissão de internet. Os testes com arquivos extraídos do pacote rodam no Chromium. A instalação em hardware Android segue em aberto.

## Catálogo e projetos

O link de download acima continua apontando para a versão publicada 1.2.0. Para testar as novidades, use o código desta branch e o [guia de compilação](docs/GUIA.md).

Em **Trilhas**, escolha Python, JavaScript ou Fundamentos. Busque por título ou UID, por exemplo `DM-120`. Estude o código e a saída, tente a questão e confira os casos. Em **Abrir no editor**, edite seu próprio rascunho e toque em Executar. Volte para a segunda pergunta e para as revisões. O orientador considera os erros novos ao sugerir o que estudar.

Em **Projetos**, crie projetos pessoais com arquivos separados. Em **Perfil**, exporte um backup ou entre em uma conta para continuar em outro dispositivo. Para ativar contas, veja a [configuração do Supabase](supabase/README.md).

## Instalação

Use Android 9 ou superior e mantenha o Android System WebView atualizado. Baixe o APK pelo link acima e abra o arquivo no aparelho. Se já usa o APK 1.0 deste projeto, instale a atualização por cima para preservar o progresso.

A compilação 1.4 só mantém INTERNET quando o Supabase está configurado. Os testes automatizados usam Chromium, inclusive com arquivos extraídos do APK. A instalação em um aparelho físico ainda precisa ser validada.

[Verificar SHA-256 dos APKs](https://github.com/michaelasd091-art/DevMind/blob/downloads/SHA256SUMS)

## Primeiro exercício

Em **Editor → Python**, digite a primeira linha abaixo e pressione Enter. A IDE insere quatro espaços. Depois da segunda linha, use o botão de diminuir recuo para chamar a função fora do bloco.

```python
def dobro(n):
    return n * 2

print(dobro(21))
```

Toque em **Executar código**. A saída esperada é `42`. Agora experimente remover os dois-pontos da primeira linha e observe a sugestão de correção.

| Na IDE | Como usar |
| --- | --- |
| Sugestões e modelos | Comece a digitar ou toque em **Sugerir**. |
| Recuo e pares | Digite Enter dentro de um bloco. Parênteses, colchetes e chaves podem fechar automaticamente. |
| Diagnóstico | Toque no aviso para selecionar a linha. O editor também oferece correções para casos simples. |
| Histórico | O relógio recupera a última versão que executou sem erro ou passou nos testes. Desfazer volta ao rascunho. |
| Modo foco | Expanda a área de edição e use a barra de símbolos. |
| Execução | Use Ctrl + Enter ou o botão de executar. É possível interromper o programa. |

## Estudo e privacidade

O orientador oferece exemplos, pistas e explicações por regras locais. Ele prioriza erros de exercícios e, opcionalmente, dúvidas recentes das suas conversas. Em **Perfil → Importar histórico**, selecione o JSON extraído do ChatGPT. O app guarda as contagens, sem copiar o texto das conversas para o perfil. A análise é aproximada.

O app grava primeiro no aparelho. O visitante não envia dados. Quem entra em uma conta escolhe se quer mesclar o estudo local. Só é possível restaurar em outro aparelho o que foi confirmado na nuvem ou exportado em backup. A análise de conversas fica fora de ambos. Desinstalar ou limpar os dados apaga as cópias locais. Não publique seu histórico em issues ou pull requests.

## Desenvolvimento

Com Node 24 instalado, rode na raiz do projeto

```sh
npm ci
npm run dev
```

O aplicativo usa CodeMirror 6, React, Pyodide, QuickJS e uma camada Android em Java. O editor executa programas curtos e síncronos. Use código de sua confiança. Não há suporte a pacotes externos, entrada interativa ou DOM.

- [Compilar o APK e executar os testes](docs/GUIA.md)
- [Pesquisa no GitHub e decisões da IDE](docs/REFERENCIAS.md)
- [Relatar problema ou enviar uma melhoria](CONTRIBUTING.md)

## Licença

O código do DevMind é distribuído sob a [licença ISC](LICENSE). Você pode usar, modificar e redistribuir o projeto mantendo o aviso da licença. Os [componentes de terceiros](public/NOTICE.txt) têm licenças próprias.
