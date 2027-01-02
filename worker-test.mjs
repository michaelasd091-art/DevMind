import { chromium } from "playwright-core";
import catalog from "./DevMind_400.json" with { type: "json" };
import assert from "node:assert/strict";
const b = await chromium.launch({
  executablePath: "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
try {
  const p = await b.newPage();
  p.on("console", (e) => console.log(e.text().slice(0, 180)));
  p.on("pageerror", (e) => console.log(e.message));
  await p.goto("http://127.0.0.1:5173/");
  const rows = await p.evaluate(async (lessons) => {
    const { sandboxWorker } = await import("/sandbox.js");
    const { execute } = await import("/services.js");
    localStorage.setItem("isolation-check", "fake-secret");
    const errors = [];
    for (const lang of ["py", "js"]) {
      const extra =
        lang === "py"
          ? [
              ["print()", ""],
              ['print(None)\nprint("á")\nprint()', "None\ná\n"],
              [
                'import js\ntry:\n    js.indexedDB.open("test")\n    print("opened")\nexcept Exception:\n    print("isolated")',
                "isolated",
              ],
            ]
          : [
              ['console.log("")', ""],
              [
                "console.log(typeof localStorage, typeof indexedDB, typeof fetch)",
                "undefined undefined undefined",
              ],
              ["console.log(undefined)", "undefined"],
              ['console.log("é")\nconsole.log("")', "é\n"],
            ];
      const all = lessons
        .filter((l) => l.lang === lang)
        .flatMap((l) =>
          [l.example, ...l.cases].map((p) => [p.code, p.answer, l.uid]),
        )
        .concat(extra);
      for (let i = 0; i < all.length; i += 100) {
        const w = lang === "py" ? sandboxWorker() : null;
        try {
          for (const [code, expected, id] of all.slice(i, i + 100)) {
            const items = w
              ? await new Promise((resolve, reject) => {
                  let timer = setTimeout(
                    () => reject(Error("timeout " + id)),
                    60000,
                  );
                  w.onmessage = (e) => {
                    if (!e.data.ready) {
                      clearTimeout(timer);
                      resolve(e.data.value);
                    }
                  };
                  w.onerror = (e) => reject(Error(e.message));
                  w.postMessage({ payload: { code, tests: [] } });
                })
              : await execute(code, lang, []);
            const item = items[0];
            if (item.actual !== expected)
              errors.push([id, expected, item.actual, item.error]);
          }
        } finally {
          w?.terminate();
        }
        console.log(lang, Math.min(i + 100, all.length), errors.length);
      }
    }
    return errors;
  }, catalog.lessons);
  console.log(rows.slice(0, 12));
  assert.equal(rows.length, 0);
} finally {
  await b.close();
}
