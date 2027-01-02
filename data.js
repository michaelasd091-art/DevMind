import catalog from "./DevMind_400.json" with { type: "json" };
export const tracks = [
  [
    "Algoritmos",
    "#ac8bff",
    "algoritmo|busca binária|recursão|complexidade|ordenação",
    [
      [
        "Busca binária",
        "Encontre um elemento em uma lista ordenada dividindo o espaço de busca pela metade.",
        "Compare o alvo com o elemento central. Em ordem crescente, se o alvo for maior, descarte o meio e tudo à esquerda. Se for menor, faça o inverso. Repita até encontrar o valor ou esgotar o intervalo.",
        "Na lista [2, 5, 8, 12, 16, 23, 38], você procura 16. Após comparar com 12, qual intervalo resta?",
        ["[16, 23, 38]", "[2, 5, 8]", "[12, 16, 23, 38]"],
        "Qual lado pode conter valores maiores que 12?",
        "12 já foi verificado. Só os três elementos à direita podem conter 16.",
      ],
      [
        "Complexidade de tempo",
        "Compare o custo dos algoritmos à medida que a entrada cresce.",
        "A notação O descreve um limite de crescimento. Um acesso direto a um índice custa O(1). Visitar todos os itens custa O(n). Cortar o intervalo pela metade repetidamente custa O(log n).",
        "Qual é o limite mais justo para o pior caso da busca binária em um vetor ordenado?",
        ["O(log n)", "O(1)", "O(n²)"],
        "O que acontece com o intervalo a cada comparação?",
        "Dobrar o tamanho exige no máximo uma comparação adicional. Esse crescimento é logarítmico.",
      ],
      [
        "Recursão",
        "Descubra como uma função reduz um problema a versões menores.",
        "Uma função recursiva chama a si mesma com um problema menor. O caso base devolve o resultado sem fazer outra chamada.",
        "Se f(0) = 1 e f(n) = n × f(n − 1) para n positivo, quanto vale f(4)?",
        ["24", "16", "10"],
        "Expanda as chamadas até f(0).",
        "4 × 3 × 2 × 1 × 1 = 24.",
      ],
    ],
  ],
  [
    "Estruturas de dados",
    "#50dcca",
    "pilha|fila|estrutura de dados|árvore|vetor|array|lista ligada",
    [
      [
        "Pilhas",
        "Entenda como o último item a entrar é o primeiro a sair.",
        "Uma pilha mantém o item mais recente no topo. push adiciona no topo e pop remove do topo. Um histórico de desfazer pode usar essa estrutura.",
        "Após push(3), push(8), pop() e push(5), qual é a pilha da base ao topo?",
        ["[3, 5]", "[8, 5]", "[3, 8, 5]"],
        "O que estava no topo quando pop foi chamado?",
        "O 8 foi removido e o 5 entrou sobre o 3.",
      ],
      [
        "Filas",
        "Organize elementos pela ordem de chegada.",
        "A fila comum atende primeiro quem chegou primeiro. A entrada ocorre no fim e a saída no início.",
        "A, B e C chegam nessa ordem. Após duas saídas, quem fica?",
        ["C", "A", "B"],
        "Pense em uma fila de atendimento.",
        "A sai primeiro, depois B. Resta C.",
      ],
      [
        "Vetores",
        "Localize itens pela posição na memória.",
        "Em JavaScript, os índices de um array começam em zero. O último índice de um array não vazio com n itens é n − 1.",
        "Quanto vale [9, 6, 4, 8][2]?",
        ["4", "6", "8"],
        "Qual é o índice do primeiro item?",
        "Os índices 0, 1 e 2 apontam para 9, 6 e 4.",
      ],
    ],
  ],
  [
    "Lógica de programação",
    "#ffac64",
    "lógica|javascript|python|laço|variável|programação|condicional",
    [
      [
        "Variáveis",
        "Acompanhe como os valores mudam durante a execução.",
        "Uma atribuição avalia a expressão à direita antes de guardar o resultado na variável à esquerda. Em JavaScript, let permite reatribuição.",
        "Após let x = 3; x = x + 2; x = x * 2; quanto vale x?",
        ["10", "7", "6"],
        "Anote o valor após cada linha.",
        "Primeiro 3 + 2 = 5. Depois 5 × 2 = 10.",
      ],
      [
        "Condições",
        "Combine comparações para tomar decisões no código.",
        "O operador && exige duas condições verdadeiras. Já || exige pelo menos uma verdadeira. O operador ! inverte o valor lógico.",
        "Qual expressão é verdadeira para x = 4?",
        ["x > 2 && x < 5", "x === 3 || x > 5", "!(x === 4)"],
        "Substitua x por 4 e avalie cada comparação.",
        "4 é maior que 2 e menor que 5. Ambas as condições são verdadeiras.",
      ],
      [
        "Laços",
        "Repita uma operação controlando o início e a parada.",
        "Um laço for inicializa o contador, testa a condição antes de cada repetição e atualiza o contador após o corpo.",
        "Quantas vezes o corpo de for (let i = 0; i < 4; i++) é executado?",
        ["4", "3", "5"],
        "O valor 4 passa pelo teste?",
        "O laço executa para 0, 1, 2 e 3.",
      ],
    ],
  ],
  [
    "Banco de dados",
    "#75b6ff",
    "banco de dados|sql|postgres|mysql|database",
    [
      [
        "Consultas SQL",
        "Filtre registros de uma tabela com SELECT e WHERE.",
        "SELECT indica quais colunas retornar, FROM indica a tabela e WHERE filtra as linhas antes de exibir o resultado.",
        "Qual cláusula seleciona apenas produtos com preço de até 50, inclusive?",
        ["WHERE preco <= 50", "WHERE preco < 50", "ORDER BY preco"],
        "A igualdade está incluída?",
        "<= aceita valores menores ou iguais ao limite.",
      ],
      [
        "Chaves primárias",
        "Identifique uma linha de maneira única.",
        "Uma chave primária é uma coluna ou conjunto de colunas com valor único e não nulo para cada linha.",
        "Qual campo é mais adequado como chave primária de alunos?",
        ["Matrícula única obrigatória", "Primeiro nome", "Ano de entrada"],
        "Duas pessoas podem compartilhar o mesmo valor?",
        "A matrícula é garantidamente única e presente.",
      ],
      [
        "Agregações",
        "Resuma um conjunto de linhas em uma medida.",
        "COUNT(*) conta linhas. COUNT(coluna) ignora valores nulos. SUM soma valores e AVG calcula a média dos valores presentes.",
        "Para notas 8, NULL e 6, quanto retorna COUNT(nota)?",
        ["2", "3", "14"],
        "O valor ausente entra na contagem da coluna?",
        "Apenas 8 e 6 estão presentes.",
      ],
    ],
  ],
  [
    "Sistemas operacionais",
    "#ef87bc",
    "linux|sistema operacional|processo|memória|cpu",
    [
      [
        "Processos",
        "Entenda o que acontece ao executar um programa.",
        "Um processo é uma instância em execução de um programa, com estado e recursos próprios. O mesmo arquivo pode originar vários processos.",
        "Duas instâncias independentes de um programa podem ter quantos processos principais, um por instância?",
        ["2", "0", "Sempre 1"],
        "Arquivo e instância são a mesma coisa?",
        "Cada instância independente pode ter seu próprio processo principal.",
      ],
      [
        "Escalonamento",
        "Entenda como tarefas compartilham um processador.",
        "No escalonamento circular, cada processo pronto recebe uma fatia de tempo e volta ao fim da fila se ainda tiver trabalho.",
        "Com a fila A, B, C e todos ainda prontos, quem recebe a segunda fatia?",
        ["B", "A", "C"],
        "Mova A para o fim após sua fatia.",
        "A fila passa a ser B, C, A.",
      ],
      [
        "Memória virtual",
        "Explore a relação entre endereços virtuais e físicos.",
        "O sistema mapeia páginas virtuais em quadros de memória física. Cada processo pode ter uma tabela de páginas própria.",
        "O mesmo endereço virtual em dois processos pode apontar para locais físicos diferentes?",
        ["Sim", "Nunca", "Só com duas CPUs"],
        "Quem mantém o mapeamento de cada processo?",
        "Tabelas distintas permitem mapeamentos distintos.",
      ],
    ],
  ],
  [
    "Redes de computadores",
    "#dbcf61",
    "rede|tcp|http|dns|internet",
    [
      [
        "DNS",
        "Descubra como um nome de domínio leva a um endereço de rede.",
        "O DNS permite consultar registros de um domínio. Registros A e AAAA fornecem endereços IPv4 e IPv6, respectivamente.",
        "Qual serviço pode encontrar o IP de um domínio?",
        ["DNS", "HTML", "CSS"],
        "A pergunta envolve resolver um nome.",
        "O DNS associa nomes a registros, incluindo endereços IP.",
      ],
      [
        "HTTP",
        "Interprete o resultado de uma requisição web.",
        "O HTTP usa códigos de resposta. A classe 2xx indica sucesso, 4xx indica erro associado à requisição e 5xx indica erro do servidor.",
        "Qual código indica sucesso?",
        ["200", "404", "500"],
        "Observe o primeiro dígito.",
        "200 OK indica que a requisição teve sucesso.",
      ],
      [
        "TCP",
        "Entenda como os dados chegam em ordem.",
        "O TCP usa números de sequência e confirmações para entregar um fluxo ordenado de bytes, retransmitindo dados perdidos quando necessário.",
        "Qual recurso permite reorganizar dados que chegaram fora de ordem?",
        ["Números de sequência", "Nome do domínio", "Código HTTP"],
        "Que informação representa a posição no fluxo?",
        "Os números de sequência identificam a posição dos bytes.",
      ],
    ],
  ],
];
const originalIds = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [9, 10, 11],
  [12, 13, 14],
  [15, 16, 17],
];
export const lessons = tracks.flatMap(([track, color, , list], t) =>
  list.map(([title, desc, info, question, options, hint, why], i) => ({
    id: originalIds[t][i],
    uid: "base-" + originalIds[t][i],
    track,
    color,
    t,
    title,
    desc,
    info,
    question,
    options,
    hint,
    why,
  })),
);
export const modules = {};
export const groups = originalIds.map((ids) => ids.map((id) => lessons[id]));
const uids = new Set(lessons.map((l) => l.uid));
for (const l of catalog.lessons) {
  if (l.id !== lessons.length || uids.has(l.uid))
    throw Error("Colisão de lição " + l.uid);
  lessons.push(l);
  uids.add(l.uid);
}
for (const m of catalog.modules) {
  if (m.trackIndex !== tracks.length) throw Error("Índice de módulo inválido");
  modules[m.trackIndex] = m;
  groups.push(m.lessonIds.map((id) => lessons[id]));
  tracks.push([m.title, m.color]);
}
export const projects = [
  [
    "Somador de vetores",
    "Some os números de um vetor. Para o vetor vazio, retorne zero.",
    "numeros",
    [
      [[1, 2, 3], 6],
      [[], 0],
      [[-1, 4], 3],
    ],
    "Comece com let total = 0. Use for (const n of numeros) para acumular cada valor.",
    2,
  ],
  [
    "Histórico de ações",
    'Receba uma lista de ações. Cada "desfazer" remove a última ação, se houver. Retorne a lista de ações restantes.',
    "acoes",
    [
      [["a", "b", "desfazer"], ["a"]],
      [["desfazer"], []],
      [["a", "desfazer", "c"], ["c"]],
    ],
    "Crie um array e use push para guardar ações e pop para desfazer.",
    1,
  ],
  [
    "Busca binária",
    "Implemente a busca binária em uma lista crescente sem repetições. Retorne o índice do alvo ou -1 se ele estiver ausente. Os testes verificam a saída.",
    "lista, alvo",
    [
      [[[2, 5, 9], 5], 1],
      [[[], 2], -1],
      [[[-4, 1, 2, 7], -4], 0],
      [[[1, 4, 9], 10], -1],
      [[[1, 4, 9], 0], -1],
      [[[1, 2, 4, 6, 8, 9], 8], 4],
      [[[4, 7, 8, 9], 9], 3],
      [[[1, 4], 2], -1],
      [[[2], 2], 0],
    ],
    "Mantenha dois índices. Enquanto inicio <= fim, use Math.floor((inicio + fim) / 2) e descarte o lado impossível.",
    0,
  ],
];
const practice = [
  [
    "Procure 4 em [1, 4, 7, 9, 11]. Depois de testar 7, onde continuar?",
    ["[1, 4]", "[9, 11]", "[4, 7, 9]"],
    "O alvo é maior ou menor que 7?",
    "Em ordem crescente, 4 só pode estar à esquerda de 7.",
  ],
  [
    "O algoritmo lê todos os n nomes uma vez, com custo constante por nome. Como o trabalho cresce?",
    ["Linearmente", "De forma constante", "Logaritmicamente"],
    "Dobre o número de nomes.",
    "Dobrar o número de nomes dobra o trabalho, que é linear.",
  ],
  [
    "Para s(0) = 0 e s(n) = n + s(n − 1), quanto vale s(3)?",
    ["6", "3", "9"],
    "Escreva s(2) e depois s(1).",
    "3 + 2 + 1 + 0 = 6.",
  ],
  [
    "Após empilhar azul, verde e amarelo, qual cor sai primeiro?",
    ["Amarelo", "Azul", "Verde"],
    "Qual cor entrou por último?",
    "Amarelo está no topo.",
  ],
  [
    "A fila começa com [8, 2]. Entra 5 e sai o primeiro. Quem será o próximo a sair?",
    ["2", "5", "8"],
    "A chegada de 5 muda a frente da fila?",
    "Ao remover 8, resta a fila [2, 5].",
  ],
  [
    "Qual é o índice do último elemento de um array JavaScript de tamanho 12?",
    ["11", "12", "13"],
    "Conte a partir do zero.",
    "O último índice é 12 − 1.",
  ],
  [
    "Após let a = 2; let b = a; a = 7; qual o valor de b?",
    ["2", "7", "9"],
    "Qual era o valor numérico de a na atribuição de b?",
    "b recebeu o número 2 e não houve nova atribuição a b.",
  ],
  [
    "Quanto vale !(false || true)?",
    ["false", "true", "undefined"],
    "Avalie os parênteses primeiro.",
    "O operador || resulta em true e ! inverte para false.",
  ],
  [
    "Quantos valores assume i no corpo de for (let i = 2; i <= 6; i += 2)?",
    ["3", "2", "6"],
    "O limite é inclusivo.",
    "A sequência é 2, 4 e 6.",
  ],
  [
    "Qual trecho informa de qual tabela ler os dados?",
    ["FROM alunos", "SELECT nome", "WHERE idade > 10"],
    "Pense na origem dos dados.",
    "FROM indica a tabela consultada.",
  ],
  [
    "Uma chave primária simples pode se repetir em outra linha da mesma tabela?",
    ["Não", "Sim", "Só em linhas consecutivas"],
    "A chave precisa identificar uma única linha.",
    "Uma repetição quebraria a unicidade.",
  ],
  [
    "Uma tabela tem notas 5, NULL e 9. Qual é o resultado de COUNT(*)?",
    ["3", "2", "14"],
    "Observe o asterisco.",
    "COUNT(*) conta todas as linhas, mesmo com valores nulos.",
  ],
  [
    "Qual opção representa um processo?",
    [
      "Um editor em execução",
      "Um instalador armazenado",
      "Um arquivo de texto",
    ],
    "Procure a opção que tem estado de execução.",
    "Um programa em execução tem estado e recursos próprios.",
  ],
  [
    "Em uma fila circular com A e B sempre prontos, quem recebe a terceira fatia se A começou?",
    ["A", "B", "Ninguém"],
    "Alterne entre os dois.",
    "A ordem será A, B, A.",
  ],
  [
    "O que relaciona páginas virtuais a quadros físicos?",
    ["Tabela de páginas", "Fila de execução", "Registro DNS"],
    "Procure a estrutura que guarda os mapeamentos.",
    "A tabela mantém as traduções de endereços.",
  ],
  [
    "Que registro DNS fornece um endereço IPv6?",
    ["AAAA", "A", "HTTP"],
    "IPv6 usa o nome de registro mais longo entre as opções.",
    "AAAA representa endereços IPv6.",
  ],
  [
    "O que indica a classe HTTP 5xx?",
    ["Erro do servidor", "Sucesso", "Redirecionamento"],
    "A classe é determinada pelo primeiro dígito.",
    "Erros do servidor usam a faixa 500 a 599.",
  ],
  [
    "Como o TCP pode recuperar dados perdidos?",
    ["Retransmitindo os dados", "Alterando o domínio", "Mudando o código HTTP"],
    "O receptor ainda precisa receber os bytes ausentes.",
    "O emissor pode reenviar dados cuja entrega não foi confirmada.",
  ],
];
export function lessonFor(id, times) {
  const lesson = lessons[id];
  if (!times || times % 2 === 0) return lesson;
  if (lesson.practice) return { ...lesson, ...lesson.practice };
  const [question, options, hint, why] = practice[id];
  return { ...lesson, question, options, hint, why };
}
