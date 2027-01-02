importScripts("/python/pyodide.js");
let engine;
async function load() {
  const runtime = await loadPyodide({
    indexURL: location.origin + "/python/",
    stdin: () => undefined,
  });
  const source = await (await fetch("/mentor.py")).text();
  runtime.runPython(source);
  return runtime.globals.get("dispatch");
}
onmessage = async ({ data: { id, payload } }) => {
  try {
    if (!["classify", "priorities", "guide"].includes(payload.op))
      throw Error("Operação inválida");
    const call = await (engine ??= load());

    postMessage({ id, value: JSON.parse(call(JSON.stringify(payload))) });
  } catch (e) {
    postMessage({ id, error: String(e) });
  }
};
