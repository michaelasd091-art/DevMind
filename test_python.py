import json
import unittest
from public.student import execute
from public.mentor import classify, priorities


class LocalTests(unittest.TestCase):
    def test_compilation(self):
        for source, expected in [
            ("if 1", "SyntaxError"),
            ("x = 2\nprint(y)", "NameError"),
            ("print([][1])", "IndexError"),
            ("print(1/0)", "ZeroDivisionError"),
        ]:
            item = json.loads(execute(json.dumps({"code":source,"tests":[]})))[0]
            self.assertIn(expected, item["error"])
            self.assertEqual(item["line"], source.count("\n")+1)

    def test_input(self):
        tests = [([[1,2]], 3), ([[]], 0)]
        data = {"code":"def resolver(lista): return sum(lista)", "tests":tests}
        self.assertTrue(all(row["ok"] for row in json.loads(execute(json.dumps(data)))))

    def test_boolean_is_not_an_index(self):
        data = {"code":"def resolver(x): return False", "tests":[([1],0)]}
        self.assertFalse(json.loads(execute(json.dumps(data)))[0]["ok"])

    def test_combined_plan(self):
        now = 20000000
        profile = classify([("Não entendi recursão",now)],now)
        profile["at"] = now
        attempts = [dict(at=now,topic=i,ok=False) for i in [6,7,8]]
        self.assertEqual([r["topic"] for r in priorities(profile,attempts,now)], [6,7,8,2])

    def test_recommendation(self):
        now = 20000000
        profile = classify([("Não entendo recursão", now-500),
                            ("Estou com erro no SQL",1),
                            ("Estou estudando pilhas",now),
                            ("Agora entendi recursão",now)],now)
        profile["at"] = now
        self.assertEqual([item["topic"] for item in priorities(profile,[],now)],[2])
        success = dict(at=now,ok=True,topic=2)
        self.assertEqual(priorities(profile,[success,success],now),[])
        self.assertNotIn("entendo",str(profile))

if __name__ == "__main__":
    unittest.main()
