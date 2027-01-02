"""Orientação local. Nenhum texto importado é executado ou gravado."""
import json
import re
import unicodedata

TOPICS = [
    r"busca binaria|binary search|algoritmos?",
    r"complexidade|big o|logaritmo",
    r"recurs\w*|caso base|recursionerror",
    r"pilhas?|stack|desfazer|estrutura de dados",
    r"filas?|queue|fifo",
    r"arrays?|listas?|vetor\w*|indice\w*|indexerror",
    r"variave\w*|variavel|atribuicao|nameerror|referenceerror|typeerror|syntaxerror|indentationerror",
    r"logica|condic\w*|if|elif|else|boolean\w*",
    r"lacos?|while|loop\w*|for|iteracao",
    r"sql|select|postgres\w*|mysql|banco de dados|where",
    r"chave primaria|primary key",
    r"count|group by|agregacao",
    r"linux|processos?|sistema\w* operacion\w*",
    r"cpu|escalonamento|round robin",
    r"memoria|paginacao",
    r"dns|redes? de computadores|internet",
    r"http\w?|status code",
    r"tcp|pacotes? de rede",
]
MATCHERS = [re.compile(r"\b(?:" + p + r")\b") for p in TOPICS]
STRUGGLE = re.compile(r"nao (?:consigo|entend\w*|sei|funciona|roda|compila|deu certo)|"
                      r"dificuldade\w*|duvida\w*|trav\w*|confus\w*|\berros?\b|"
                      r"\w+error\b|traceback|me ajuda|como corrigi\w*|bug\b|falhou")
RESOLVED = re.compile(r"agora (?:entendi|funciona|deu certo)|ja (?:entendi|resolvi)|sem erros?\b")


def classify(messages, now):
    summary = {"count": 0, "topics": [0]*18, "signals": [0]*18, "recent": [0]*18}
    for raw, stamp in messages:
        text = unicodedata.normalize("NFKD", raw.lower()).encode("ascii", "ignore").decode()
        if not text.strip():
            continue
        summary["count"] += 1
        ids = [i for i, match in enumerate(MATCHERS) if match.search(text)]
        if not ids and re.search(r"\b(python|javascript|programacao|js)\b", text):
            ids = [6]
        is_recent = isinstance(stamp, (int, float)) and 0 <= now - stamp <= 90*86400
        issue = STRUGGLE.search(text) and not RESOLVED.search(text)
        for i in ids:
            summary["topics"][i] += 1
            if issue:
                summary["signals"][i] += 1
                if is_recent:
                    summary["recent"][i] += 1
    return summary


def priorities(profile, attempts, now):
    recommendations = []
    for i in sorted(set(range(len(TOPICS))) | {a["topic"] for a in attempts if isinstance(a.get("topic"),int) and 0<=a["topic"]<418}):
        recent = profile["recent"][i] if profile and i<len(profile.get("recent",[])) and now-profile.get("at",0)<90*86400 else 0
        history = [a for a in attempts if a["topic"] == i and 0 <= now-a["at"] < 30*86400][-6:]
        errors = sum(not a["ok"] for a in history)
        streak = 0
        for a in reversed(history):
            if not a["ok"]:
                break
            streak += 1
        score = min(6, recent * 2) + 4*errors - 5*streak
        if score > 0 and streak < 2:
            recommendations.append(dict(topic=i, recent=recent, errors=errors, score=score))
    return sorted(recommendations, key=lambda a: -a["score"])


def guide(data):
    lesson = data["lesson"]
    action = data["action"]
    example = (lesson["example"]["code"] + "\nSaída: " + lesson["example"]["answer"]) if lesson.get("example") else EXAMPLES[lesson["id"]]
    if action == "example":
        return example
    if action == "explain":
        return lesson["info"] + " " + example
    if action == "solve":
        return lesson["options"][0] + ". " + lesson["why"]
    if data.get("wrong"):
        return "Vamos rever a alternativa “" + data["wrong"] + "”. " + lesson["hint"] + " " + example
    return lesson["hint"]


EXAMPLES = [
    "Em [3, 6, 9], procure 3. Como 3 é menor que 6, só resta a esquerda.",
    "Com 8 itens, dividir por 2 dá 4, 2 e 1. Com 16 itens, há uma etapa a mais.",
    "Conte de 3 até 0. A cada chamada reduza 1 e pare ao chegar a 0.",
    "Empilhe um livro azul e depois um verde. Retire o de cima. Ficou o azul.",
    "Se Ana chegou antes de Rui, a primeira saída é a de Ana.",
    "Em ['a', 'b'], o índice de 'b' é 1. O de 'a' é 0.",
    "Se x vale 8, executar x = x - 3 substitui 8 por 5.",
    "Com x igual a 7, x > 3 é verdadeiro e x < 4 é falso. Juntos com && dão falso.",
    "Em Python, list(range(1, 4)) produz [1, 2, 3]. O limite final é exclusivo.",
    "SELECT nome FROM alunos WHERE nota >= 7 inclui quem tirou exatamente 7.",
    "Uma placa identifica um veículo. A cor pode se repetir e não serve como chave.",
    "Para 2 e NULL, COUNT(*) conta duas linhas e COUNT(valor) conta uma.",
    "O arquivo de um editor fica no disco. Ao abri-lo, o sistema cria um processo.",
    "Com três tarefas sempre prontas, a sequência pode ser A, B, C, A, B, C.",
    "Como em prédios diferentes com apartamento 12, o contexto muda o local mapeado.",
    "Antes de acessar um site, o navegador pode consultar o endereço IP pelo nome.",
    "404 significa recurso não encontrado. 200 indica sucesso e 500 indica erro interno.",
    "Imagine páginas numeradas recebidas na ordem 2, 1, 3. A numeração permite reordenar.",
]


def dispatch(raw):
    data = json.loads(raw)
    op = data["op"]
    if op == "classify":
        result = classify(data["messages"], data["now"])
    elif op == "priorities":
        result = priorities(data["profile"], data["attempts"], data["now"])
    else:
        result = guide(data)
    return json.dumps(result, ensure_ascii=False)
