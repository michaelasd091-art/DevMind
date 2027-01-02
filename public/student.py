import contextlib
import io
import json
import sys
import time
import traceback


class Console(io.StringIO):
    def write(self, text):
        return super().write(text[:max(0, 4000 - self.tell())])


def diagnose(exc):
    line = getattr(exc, "lineno", None)
    for item in traceback.extract_tb(exc.__traceback__):
        if item.filename == "exercicio.py":
            line = item.lineno
    tips = {
        IndentationError: "Confira o recuo dos blocos. Use quatro espaços por nível.",
        SyntaxError: "Confira os parênteses, aspas e os dois-pontos no fim do bloco.",
        NameError: "Defina a variável ou função antes de usá-la. Confira maiúsculas e minúsculas.",
        TypeError: "Confira o tipo de cada valor e o número de argumentos da função.",
        IndexError: "O último índice válido é len(lista) - 1. Verifique também a lista vazia.",
        KeyError: "Verifique se a chave existe no dicionário.",
        ZeroDivisionError: "Teste se o divisor é zero antes de dividir.",
        ValueError: "Confira o formato do valor que você está convertendo.",
        AttributeError: "Confira se o objeto tem esse método ou atributo.",
        RecursionError: "Verifique a condição de parada e se a entrada diminui a cada chamada.",
        ModuleNotFoundError: "Este editor offline inclui apenas a biblioteca padrão disponível no Pyodide.",
    }
    hint = next((v for k,v in tips.items() if isinstance(exc,k)), "Confira a operação e os dados de entrada.")
    return {"error":type(exc).__name__ + " · " + str(exc)[:240], "line":line, "tip":hint}


class Tempo(Exception):
    pass


def _limite(segundos):
    """Interrompe Python puro após o limite via sys.settrace.

    O host também encerra o worker aos 3 s (services.js). Este limite atua
    antes, no interpretador, para devolver uma mensagem amigável no lugar da
    interrupção bruta. Chamadas em C (laços de biblioteca) só são paradas
    pelo encerramento do worker.
    """

    def trace(frame, event, arg):
        if event == "line" and time.monotonic() > inicio:
            raise Tempo()
        return trace

    inicio = time.monotonic() + segundos
    return trace


def execute(raw):
    data = json.loads(raw)
    rows = []
    for test in data["tests"] or [None]:
        stream = Console()
        row = {"call":"Console"}
        limite = _limite(3.0)
        anterior = sys.gettrace()
        sys.settrace(limite)
        try:
            env = {"__name__":"__main__"}
            with contextlib.redirect_stdout(stream), contextlib.redirect_stderr(stream):
                exec(compile(data["code"],"exercicio.py","exec"),env)
                if test:
                    args, expected = test
                    row["call"] = "resolver(" + ", ".join(map(repr,args)) + ")"
                    if "resolver" not in env:
                        raise NameError("Crie a função resolver")
                    actual = env["resolver"](*args)
                    row.update(actual=repr(actual)[:400],expected=repr(expected),ok=type(actual) is type(expected) and actual==expected)
                else:
                    row.update(actual=stream.getvalue().removesuffix("\n") if stream.tell() else "Executado sem saída. Use print() para exibir valores.",ok=True)
        except Tempo:
            row.update(error="TempoExcedido · O programa demorou mais de 3 segundos.",line=None,tip="Revise laços e condições de parada.")
        except BaseException as exc:
            row.update(diagnose(exc))
        finally:
            sys.settrace(anterior)
        rows.append(row)
        if row.get("error"):
            break
    return json.dumps(rows,ensure_ascii=False)
