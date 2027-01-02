/* Conteúdo factual do site — todos os números foram verificados no repositório do app. */

export const SITE = {
  name: "DevMind",
  url: "https://michaelasd091-art.github.io/DevMind/",
  repo: "https://github.com/michaelasd091-art/DevMind",
  version: "1.2.0",
  apk: "https://github.com/michaelasd091-art/DevMind/raw/downloads/DevMind-1.2.0.apk",
  apkSize: "8,1 MB",
  sha256: "b333dc02afab0963733156265f19d7ffd687812325fc7d279cd9a13a5d4c5302",
  sha256File: "https://github.com/michaelasd091-art/DevMind/blob/downloads/SHA256SUMS",
  license: "ISC",
  minAndroid: "Android 9 ou superior (API 28)",
  webview: "Android System WebView atualizado",
  downloadsBranch: "https://github.com/michaelasd091-art/DevMind/tree/downloads",
};

export const tracks = [
  {
    id: 0,
    name: "Algoritmos",
    color: "#ac8bff",
    lessons: 3,
    desc: "Busca binária, complexidade de tempo e recursão.",
    topics: ["Busca binária", "Complexidade de tempo", "Recursão"],
  },
  {
    id: 1,
    name: "Estruturas de dados",
    color: "#50dcca",
    lessons: 3,
    desc: "Pilhas, filas, árvores, vetores e listas ligadas.",
    topics: ["Pilha", "Fila", "Árvore", "Vetor"],
  },
  {
    id: 2,
    name: "Lógica de programação",
    color: "#ffac64",
    lessons: 3,
    desc: "Variáveis, condições e repetições na prática.",
    topics: ["Variáveis", "Condições", "Repetições"],
  },
  {
    id: 3,
    name: "Banco de dados",
    color: "#75b6ff",
    lessons: 3,
    desc: "Tabelas, chaves e consultas SQL.",
    topics: ["Tabelas", "Chaves", "Consultas"],
  },
  {
    id: 4,
    name: "Sistemas operacionais",
    color: "#ef87bc",
    lessons: 3,
    desc: "Processos, memória e arquivos.",
    topics: ["Processos", "Memória", "Arquivos"],
  },
  {
    id: 5,
    name: "Redes de computadores",
    color: "#dbcf61",
    lessons: 3,
    desc: "Camadas, protocolos e endereços IP.",
    topics: ["Camadas", "Protocolos", "IP"],
  },
];

export const projects = [
  {
    name: "Somador de vetores",
    tests: 3,
    lang: "Python e JavaScript",
    desc: "Some os valores de um vetor e devolva o total.",
  },
  {
    name: "Histórico de ações",
    tests: 3,
    lang: "Python e JavaScript",
    desc: "Use uma pilha para desfazer a última ação.",
  },
  {
    name: "Busca binária",
    tests: 9,
    lang: "Python e JavaScript",
    desc: "Encontre um valor em uma lista ordenada dividindo o intervalo.",
  },
];

export const facts = [
  { num: "18", label: "lições em 6 trilhas de estudo" },
  { num: "3", label: "projetos com testes automáticos" },
  { num: "2", label: "linguagens: Python 3 e JavaScript" },
  { num: "0", label: "servidores, contas ou internet" },
];

export const faq = [
  {
    q: "Funciona mesmo sem internet?",
    a: "Sim. O APK não pede permissão de internet e o app bloqueia carregamento de rede na própria WebView. Python (Pyodide) e JavaScript (QuickJS) rodam dentro do aparelho, e todo o progresso fica guardado localmente.",
  },
  {
    q: "Quais são os requisitos?",
    a: "Android 9 ou superior (API 28), com o Android System WebView atualizado. O app é distribuído como APK para instalação manual, então o Android pode pedir que você permita a instalação de fontes desconhecidas.",
  },
  {
    q: "Qual versão do Python e do JavaScript posso usar?",
    a: "O Python 3 é executado pelo Pyodide 0.27.7 e o JavaScript pelo QuickJS. São trechos curtos e síncronos: sem pacotes externos, entrada interativa (stdin), DOM ou acesso à rede. A primeira execução do Python pode demorar um pouco.",
  },
  {
    q: "Preciso criar uma conta?",
    a: "Não. O DevMind não tem login, não coleta dados e não sincroniza nada. Seu progresso fica no aparelho e é apagado se você desinstalar o app ou limpar os dados.",
  },
  {
    q: "O que é o orientador local?",
    a: "É um guia por regras, que roda no próprio aparelho com base nas suas tentativas: ele pode dar pistas, exemplos, explicações ou a solução, e monta um plano de estudo priorizando as lições e dúvidas que você errou. É uma aproximação — não é inteligência artificial generativa.",
  },
  {
    q: "O que é a importação do histórico do ChatGPT?",
    a: "Opcionalmente, você pode importar um arquivo conversations.json (ou conversas.json) exportado pelo ChatGPT. O app lê apenas as suas mensagens (até 12.000 caracteres do texto de cada mensagem), usa isso para sugerir o que revisar e não grava o texto das conversas. A classificação é aproximada e a análise de recência é descartada após 90 dias.",
  },
  {
    q: "Os testes dos projetos provam que minha solução está correta?",
    a: "Não. Os testes conferem exemplos de saída e servem como orientação. Eles não provam a correção geral nem a complexidade da solução.",
  },
  {
    q: "O app é grátis e de código aberto?",
    a: "Sim. É software livre sob a licença ISC e o código está no GitHub. Você pode baixar, estudar, modificar e distribuir, mantendo o aviso de licença.",
  },
  {
    q: "Como faço para verificar o APK?",
    a: "Nesta página você encontra o SHA-256 do arquivo. No Android, compare com o comando sha256sum no terminal (ou no computador) depois de baixar. Os checksums também ficam no branch downloads do repositório.",
  },
  {
    q: "Como atualizo o app?",
    a: "Baixe o APK da versão mais recente e instale por cima da anterior. O progresso fica no armazenamento do aparelho. As versões antigas continuam disponíveis no branch downloads.",
  },
  {
    q: "A instalação em aparelho físico já foi validada?",
    a: "O app é testado no código e no build, mas a instalação em aparelho físico ainda precisa ser validada por quem o instala. Se encontrar algum problema, abra uma issue no GitHub com o modelo do aparelho e a versão do Android.",
  },
];
