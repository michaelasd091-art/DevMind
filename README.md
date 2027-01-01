# DevMind

A plataforma funciona no navegador. Para usar a versão pronta, extraia o ZIP, abra o terminal na pasta devmind e execute com Python 3

    python3 -m http.server 3000 --bind 127.0.0.1 --directory dist

No Windows você também pode usar `py` no lugar de `python3`. Abra http://127.0.0.1:3000/ no navegador. Mantenha o terminal aberto durante o uso.

## Personalização

Clique no avatar para mudar o nome, ajustar a meta e importar o conversations.json já extraído do histórico do ChatGPT. A importação usa correspondência simples de palavras e lê o arquivo inteiro na memória. Arquivos muito grandes podem demorar. Nenhuma mensagem é salva pelo DevMind. O navegador guarda as contagens, o perfil, os rascunhos e os resultados em localStorage. Navegadores e endereços diferentes mantêm progressos separados. Limpar os dados do site apaga o progresso.

O Modo Sócrates usa pistas escritas para cada questão. Os projetos executam JavaScript no QuickJS com limites de tempo e memória. Os testes verificam exemplos e não garantem a complexidade do algoritmo. As revisões alternam duas questões por conceito. Há 100 XP por lição e 200 por projeto na primeira conclusão. Uma resposta correta ou projeto aprovado conta para a meta diária.

## Desenvolvimento

Com Node 24, execute `npm ci` e `npm run dev`. Use `npm run build` para gerar dist. Para rodar `npm test`, sirva o build localmente na porta 3000 com o comando acima e instale Chromium em /usr/bin/chromium.

- src.jsx contém as telas, o estado e a lógica de revisão.
- data.js contém as trilhas, questões, projetos e casos de teste.
- runner.js configura o QuickJS.
- Pixel.jsx e style.css definem os ícones e a apresentação.
- landscape.py gera as ilustrações com Python e Pillow. As imagens prontas já estão em public.
