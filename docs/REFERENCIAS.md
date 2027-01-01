# Decisões de projeto

A IDE usa CodeMirror 6 com os analisadores de Python e JavaScript. As implementações de VS Code, Thonny, JupyterLab e Exercism serviram como referências de comportamento. Os exercícios e a interface foram escritos para o DevMind.

| Código consultado no GitHub | O que foi observado | Decisão no DevMind |
| --- | --- | --- |
| [VS Code · configuração de Python](https://github.com/microsoft/vscode/blob/main/extensions/python/language-configuration.json) | As regras para Enter verificam o cabeçalho de bloco. | O editor diferencia dois-pontos em cabeçalhos e em strings. A sugestão de correção depende de erro de sintaxe. |
| [CodeMirror · comandos](https://github.com/codemirror/commands/blob/main/src/commands.ts) e [Python](https://github.com/codemirror/lang-python/blob/main/src/python.ts) | O comando de quebra de linha simula a edição e consulta o nível de indentação da árvore. | Teclado físico e botão de nova linha usam o mesmo comando. A unidade de Python é de quatro espaços. |
| [CodeMirror · JavaScript](https://github.com/codemirror/lang-javascript/blob/main/src/javascript.ts) e [pares](https://github.com/codemirror/autocomplete/blob/main/src/closebrackets.ts) | O fechamento de delimitadores depende do contexto. A quebra entre chaves pode criar uma linha interna. | A barra de símbolos usa a operação de pares do próprio editor. JavaScript usa dois espaços. |
| [Thonny · CodeView](https://github.com/thonny/thonny/blob/master/thonny/codeview.py) | A margem numérica dá uma referência estável durante a depuração. | A IDE mostra linha, coluna e recuo. Tocar no diagnóstico seleciona a linha indicada. |
| [JupyterLab · sugestões](https://github.com/jupyterlab/jupyterlab/blob/main/packages/completer/src/handler.ts) | Sugestões automáticas e chamadas explícitas são tratadas separadamente. | Além das sugestões durante a digitação, o botão Sugerir abre a lista no celular. |
| [VS Code · histórico local](https://github.com/microsoft/vscode/blob/main/src/vs/workbench/services/workingCopy/common/workingCopyHistoryService.ts) | É possível recuperar o estado anterior de uma cópia em edição. | O DevMind guarda a última execução bem-sucedida por linguagem e projeto. A restauração pode ser desfeita. |
| [Exercism · busca binária](https://github.com/exercism/python/blob/main/exercises/practice/binary-search/binary_search_test.py) | Há casos separados para extremos e valores fora do intervalo. | A atividade tem nove casos, incluindo lista vazia, alvo nas pontas e alvo ausente. O teste valida resultados, sem verificar a complexidade. |

## Limites do editor

A verificação durante a digitação usa a árvore do Lezer para Python e Acorn para JavaScript. É uma orientação inicial. A execução com Pyodide e QuickJS pode detectar outros problemas. A análise prévia é desligada em trechos com mais de 60 mil unidades UTF-16. O editor sugere modelos e nomes locais sem enviar texto para um serviço externo.

Os componentes distribuídos conservam as próprias licenças. Consulte [avisos de terceiros](../public/NOTICE.txt).
