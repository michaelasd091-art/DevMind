import { mkdirSync, copyFileSync } from "node:fs";
mkdirSync("public/python", { recursive: true });
for (const f of [
  "pyodide.js",
  "pyodide.asm.js",
  "pyodide.asm.wasm",
  "pyodide-lock.json",
  "python_stdlib.zip",
])
  copyFileSync("node_modules/pyodide/" + f, "public/python/" + f);
