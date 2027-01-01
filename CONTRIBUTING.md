# Como contribuir

Para sugerir uma melhoria, [abra uma issue](https://github.com/michaelasd091-art/DevMind/issues/new). Para mudar o código, crie um fork, abra um branch a partir de main e envie um pull request. O branch downloads contém apenas os APKs publicados e as somas de verificação.

## Onde começar

| Quero melhorar | Arquivos |
| --- | --- |
| Recuo, sugestões, teclado e diagnósticos | IDE.jsx, ide.css, ide-test.mjs |
| Orientador e análise local | public/mentor.py, Coach.jsx, test_python.py |
| Lições e testes dos projetos | data.js, src.jsx |
| Execução de programas | services.js, public/student.py, runner.js |
| Integração com Android | android/MainActivity.java, android/build.py |

Consulte o [guia de desenvolvimento](docs/GUIA.md) e as [decisões da IDE](docs/REFERENCIAS.md).

## O que incluir

- Em um relato de erro, descreva os passos, o resultado esperado e o observado. No Android, inclua a versão do sistema e do WebView.
- Use exemplos inventados. Não envie conversas reais, arquivos de exportação, nomes pessoais ou chaves de assinatura.
- Em um pull request, explique o efeito para o estudante e adicione um teste que demonstre a mudança. Para alterações visuais, inclua uma captura sem dados pessoais.
- Preserve o uso offline. Se adicionar uma dependência distribuída no app, verifique a licença e atualize os avisos de terceiros.
- Mudanças no Android devem ser testadas em um aparelho ou emulador quando disponível. Diga quais cenários você conseguiu verificar.

As contribuições seguem a [licença ISC](LICENSE).
