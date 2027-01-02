import { lessons } from "./data.js";

// Each exercise works in both languages. Stable keys isolate progress and drafts.
export const exercises = [
  [
    "dobro",
    "Dobro dos pontos",
    "Devolva o dobro de x, inclusive quando x for negativo.",
    "Multiplique x por 2 e use return.",
    [6, 7, 14, 26, 31],
    [6],
    [
      [4, 8],
      [0, 0],
      [-3, -6],
      [21, 42],
    ],
  ],
  [
    "faixa",
    "Limite de velocidade",
    "Devolva um booleano que indique se a velocidade x ultrapassou 60.",
    "Compare x com 60. O próprio resultado da comparação é um booleano.",
    [8, 19, 27, 42],
    [7],
    [
      [60, false],
      [61, true],
      [0, false],
      [89, true],
    ],
  ],
  [
    "nome",
    "Arrume o nome",
    "Remova os espaços das pontas de x e devolva o texto em letras minúsculas.",
    "Use strip e lower em Python ou trim e toLowerCase em JavaScript.",
    [9, 28, 38],
    [],
    [
      ["  LUA  ", "lua"],
      ["JoÃO ", "joão"],
      ["", ""],
      [" Sol Azul", "sol azul"],
    ],
  ],
  [
    "ultimo",
    "Topo da pilha",
    "Devolva o último item da lista x sem removê-lo. Se a lista estiver vazia, devolva -1.",
    "Confira o tamanho antes de acessar o último índice.",
    [10, 11, 29, 35],
    [3, 5],
    [
      [[7, 9], 9],
      [[], -1],
      [[0], 0],
      [[8, 4, 2], 2],
    ],
  ],
  [
    "positivos",
    "Somar positivos",
    "Some apenas os números maiores que zero da lista x.",
    "Comece com total zero. Ao percorrer x, só some quando o número for positivo.",
    [12, 15, 18, 30, 32, 33],
    [8, 11],
    [
      [[2, -4, 5], 7],
      [[], 0],
      [[-4, -2], 0],
      [[0, 4], 4],
    ],
  ],
  [
    "fila",
    "Próxima pessoa",
    "A primeira pessoa da fila x foi atendida. Retorne a lista das pessoas que continuam na fila, na ordem original.",
    "Experimente x[1:] em Python ou x.slice(1) em JavaScript.",
    [13, 43],
    [4],
    [
      [
        ["Ana", "Bia", "Gil"],
        ["Bia", "Gil"],
      ],
      [[], []],
      [["Leo"], []],
      [[1, 2], [2]],
    ],
  ],
  [
    "soma",
    "Contagem regressiva",
    "Dado um inteiro x de 0 a 30, devolva a soma dos números de x até 0. Experimente usar recursão.",
    "Quando x vale zero, devolva 0. Para os demais valores, some x ao resultado de resolver(x - 1).",
    [21],
    [2],
    [
      [0, 0],
      [1, 1],
      [4, 10],
      [10, 55],
    ],
  ],
  [
    "unicos",
    "Sem repetições",
    "Retorne a quantidade de valores distintos da lista x.",
    "Um conjunto mantém apenas valores únicos. Conte seus elementos.",
    [17, 36, 45],
    [1],
    [
      [[2, 2, 5], 2],
      [[], 0],
      [[0, 0], 1],
      [[1, 2, 3, 1], 3],
    ],
  ],
  [
    "busca",
    "Onde está o zero?",
    "Devolva o primeiro índice do valor 0 na lista x ou -1 se ele não aparecer.",
    "Percorra os índices em ordem e retorne assim que achar o primeiro zero.",
    [20, 40],
    [0],
    [
      [[4, 0, 0], 1],
      [[0], 0],
      [[5], -1],
      [[], -1],
    ],
  ],
  [
    "saldo",
    "Saldo do estoque",
    "O registro x tem os campos entrada e saida. Retorne a diferença entre a entrada e a saída.",
    "Acesse os campos com x['entrada'] e x['saida'].",
    [16, 22, 25, 34, 37, 39],
    [9, 10],
    [
      [{ entrada: 8, saida: 3 }, 5],
      [{ entrada: 1, saida: 2 }, -1],
      [{ entrada: 0, saida: 0 }, 0],
      [{ entrada: 12, saida: 12 }, 0],
    ],
  ],
  [
    "matriz",
    "Diagonal principal",
    "Some os valores da diagonal principal da matriz quadrada x. Para uma matriz vazia, devolva zero.",
    "Na diagonal principal, os índices de linha e coluna são iguais.",
    [23, 41],
    [],
    [
      [
        [
          [1, 3],
          [4, 6],
        ],
        7,
      ],
      [[], 0],
      [[[5]], 5],
      [
        [
          [2, 0, 0],
          [0, 4, 0],
          [0, 0, 3],
        ],
        9,
      ],
    ],
  ],
  [
    "aprovados",
    "Boletim",
    "Conte quantas notas da lista x são maiores ou iguais a 7.",
    "Crie um contador e aumente-o em 1 sempre que uma nota atingir a meta.",
    [24, 44],
    [],
    [
      [[7, 6, 9], 2],
      [[10], 1],
      [[], 0],
      [[4, 6], 0],
    ],
  ],
].map(([id, title, task, hint, tracks, topics, tests]) => ({
  id,
  title,
  task,
  hint,
  tracks,
  topics,
  tests,
}));

export const keyFor = (id, lang) => "treino-" + id + "-" + lang;
export function recommend(study, plan, lang) {
  const candidates = exercises.map((ex) => {
    const key = keyFor(ex.id, lang);
    const match = plan.find(({ topic }) => {
      const l = lessons[topic];
      return (
        l &&
        (l.example
          ? l.lang === lang && ex.tracks.includes(l.t)
          : ex.topics.includes(topic))
      );
    });
    const passed = study.working?.[key] != null;
    const draft =
      study.code[key] != null && study.working?.[key] !== study.code[key];
    const score = (draft ? 100 : 0) + (passed ? -50 : 0) + (match?.score || 0);
    return { ex, key, score, match, passed, draft };
  });
  return candidates.sort((a, b) => b.score - a.score);
}
export function practiceFile(ex, lang) {
  const related = lessons.find(
    (l) => l.example && l.lang === lang && ex.tracks.includes(l.t),
  );
  return {
    key: keyFor(ex.id, lang),
    lang,
    title: ex.title,
    task: ex.task,
    tests: ex.tests,
    hint: ex.hint,
    topic: related?.id ?? ex.topics[0] ?? 6,
    related,
    initial:
      lang === "py"
        ? "def resolver(x):\n    # Escreva sua solução\n    return None"
        : "function resolver(x) {\n  // Escreva sua solução\n  return undefined;\n}",
  };
}
