"""Testes sem navegador para o mentor (orientação) e o executor de Python."""
import json
import unittest

from public.mentor import classify, priorities, guide, dispatch, EXAMPLES
from public.student import execute


def run(code, tests=None):
    return json.loads(execute(json.dumps({"code": code, "tests": tests or []})))


class StudentTests(unittest.TestCase):
    def test_empty_code_succeeds_without_output(self):
        rows = run("")
        self.assertEqual(len(rows), 1)
        self.assertTrue(rows[0]["ok"])
        self.assertEqual(rows[0]["call"], "Console")

    def test_missing_resolver_is_named(self):
        rows = run("x = 1", [([1], 1)])
        self.assertTrue(rows[0].get("error", "").startswith("NameError"))
        self.assertIn("resolver", rows[0]["error"])

    def test_print_is_captured(self):
        row = run('print("ola")')[0]
        self.assertEqual(row["actual"], "ola")
        self.assertEqual(run('print("ola"); print()')[0]["actual"], "ola\n")

    def test_output_is_capped(self):
        row = run('print("x" * 5000)')[0]
        self.assertLessEqual(len(row["actual"]), 4000)

    def test_first_failure_stops_the_run(self):
        rows = run("def resolver(x):\n    raise ValueError('x não é número')",
                   [([1], 1), ([2], 2)])
        self.assertEqual(len(rows), 1)
        self.assertIn("ValueError", rows[0]["error"])
        self.assertEqual(rows[0]["line"], 2)
        self.assertTrue(rows[0]["tip"])

    def test_error_inside_resolver_points_at_correct_line(self):
        code = "def resolver(n):\n    return 10 / n\n"
        rows = run(code, [([0], 0)])
        self.assertEqual(rows[0]["line"], 2)
        self.assertIn("ZeroDivisionError", rows[0]["error"])

    def test_value_mismatch_is_not_ok(self):
        rows = run("def resolver(x):\n    return x + 1", [([1], 3)])
        self.assertFalse(rows[0]["ok"])
        self.assertEqual(rows[0]["actual"], "2")

    def test_float_and_int_are_different(self):
        rows = run("def resolver(x):\n    return 1.0", [([1], 1)])
        self.assertFalse(rows[0]["ok"])

    def test_syntax_error_reports_line(self):
        rows = run("def resolver(x):\n    return (x")
        self.assertIn("SyntaxError", rows[0]["error"])
        self.assertEqual(rows[0]["line"], 2)

    def test_import_is_isolated_per_test(self):
        code = "contador = []\ndef resolver(x):\n    contador.append(x)\n    return len(contador)"
        rows = run(code, [([1], 1), ([2], 1)])
        self.assertEqual([r["ok"] for r in rows], [True, True])

    def test_stdout_aside_does_not_break_result(self):
        code = "def resolver(x):\n    print('depurando')\n    return x * 2"
        rows = run(code, [([4], 8)])
        self.assertTrue(rows[0]["ok"])

    def test_call_description_shows_arguments(self):
        rows = run("def resolver(lista, n):\n    return len(lista) + n", [([[1, 2], 3], 5)])
        self.assertEqual(rows[0]["call"], "resolver([1, 2], 3)")
        self.assertTrue(rows[0]["ok"])

    def test_recursion_error_has_hint(self):
        rows = run("def resolver(n):\n    return resolver(n + 1)", [([1], 0)])
        self.assertIn("RecursionError", rows[0]["error"])
        self.assertEqual(rows[0]["line"], 2)
        self.assertIn("parada", rows[0]["tip"])


class MentorTests(unittest.TestCase):
    def test_classify_ignores_empty(self):
        s = classify([("", 1), ("   ", 1)], 100)
        self.assertEqual(s["count"], 0)

    def test_classify_strips_accents(self):
        now = 20000000
        s = classify([("Não entendi recursão", now)], now)
        self.assertEqual(s["signals"][2], 1)
        self.assertEqual(s["recent"][2], 1)

    def test_classify_signal_not_counted_when_resolved(self):
        now = 20000000
        s = classify([("Agora entendi recursão", now)], now)
        self.assertEqual(s["topics"][2], 1)
        self.assertEqual(s["signals"][2], 0)

    def test_classify_generic_programming_maps_to_basics(self):
        now = 20000000
        s = classify([("Quero estudar Python", now)], now)
        self.assertEqual(s["topics"][6], 1)

    def test_classify_old_message_not_recent(self):
        now = 20000000
        s = classify([("Não entendi recursão", now - 200 * 86400)], now)
        self.assertEqual(s["signals"][2], 1)
        self.assertEqual(s["recent"][2], 0)

    def test_classify_handles_missing_timestamp(self):
        s = classify([("Não entendi SQL", None)], 20000000)
        self.assertEqual(s["signals"][9], 1)
        self.assertEqual(s["recent"][9], 0)

    def test_priorities_empty(self):
        self.assertEqual(priorities(None, [], 20000000), [])

    def test_priorities_ignores_stale_profile(self):
        now = 20000000
        profile = {"count": 1, "at": now - 100 * 86400,
                   "topics": [0] * 18, "signals": [0] * 18, "recent": [0] * 18}
        profile["recent"][9] = 3
        self.assertEqual(priorities(profile, [], now), [])

    def test_priorities_ignores_old_attempts(self):
        now = 20000000
        old = dict(at=now - 40 * 86400, topic=9, ok=False)
        self.assertEqual(priorities(None, [old], now), [])

    def test_priorities_repeated_success_clears(self):
        now = 20000000
        profile = {"count": 1, "at": now,
                   "topics": [0] * 18, "signals": [0] * 18, "recent": [0] * 18}
        profile["recent"][9] = 2
        attempts = [dict(at=now - 10, topic=9, ok=True),
                    dict(at=now - 5, topic=9, ok=True)]
        self.assertEqual(priorities(profile, attempts, now), [])

    def test_guide_example_matches_lessons(self):
        for i, example in enumerate(EXAMPLES):
            out = guide({"lesson": {"id": i, "info": "info"}, "action": "example"})
            self.assertEqual(out, example)

    def test_guide_solve_gives_first_option_and_why(self):
        lesson = {"id": 0, "info": "info", "options": ["a", "b"], "why": "porque sim", "hint": "h"}
        self.assertEqual(guide({"lesson": lesson, "action": "solve"}), "a. porque sim")

    def test_guide_wrong_quotes_option(self):
        lesson = {"id": 0, "info": "info", "options": ["a", "b"], "why": "x", "hint": "repare"}
        out = guide({"lesson": lesson, "action": "hint", "wrong": "b"})
        self.assertIn("b", out)
        self.assertIn("repare", out)

    def test_guide_default_is_hint(self):
        lesson = {"id": 0, "info": "info", "options": ["a"], "why": "x", "hint": "só dica"}
        self.assertEqual(guide({"lesson": lesson, "action": "hint"}), "só dica")

    def test_dispatch_accepts_json(self):
        out = dispatch(json.dumps({"op": "classify", "messages": [], "now": 100}))
        self.assertEqual(json.loads(out)["count"], 0)


if __name__ == "__main__":
    unittest.main()
