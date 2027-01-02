# DevMind

**Aprenda Python e JavaScript no Android, mesmo sem internet.** Escreva código, execute testes e revise seus erros em português. O aplicativo inclui 18 lições, três projetos e um laboratório visual. Não exige conta.

[**Baixar APK 1.2.0**](https://github.com/michaelasd091-art/DevMind/releases/download/v1.2.0/DevMind-1.2.0.apk) · [Apresentação em PDF](docs/DevMind.pdf) · [Versões](https://github.com/michaelasd091-art/DevMind/releases) · [Como contribuir](CONTRIBUTING.md)

<p align="center">
  <img src="docs/inicio.png" width="30%" alt="Página inicial com a missão de busca binária" />
  <img src="docs/editor.png" width="30%" alt="Editor de Python com uma função para gerar quadrados" />
  <img src="docs/laboratorio.png" width="30%" alt="Busca binária explicada passo a passo no laboratório" />
</p>

## Instalação

Use Android 9 ou superior e mantenha o Android System WebView atualizado. Baixe o APK pelo link acima e abra o arquivo no aparelho. Se já usa o APK 1.0 deste projeto, instale a atualização por cima para preservar o progresso.

O APK é assinado e não solicita acesso à internet. Os testes automatizados usam Chromium, inclusive com arquivos extraídos do APK. A instalação em um aparelho físico ainda precisa ser validada.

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

O progresso e os rascunhos ficam no aparelho. Desinstalar ou limpar os dados do aplicativo apaga esses registros. Não publique seu histórico em issues ou pull requests.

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
