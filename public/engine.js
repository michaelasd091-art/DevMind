importScripts("/python/pyodide.js");
let engine;
async function load(student) {
  const runtime = await loadPyodide({
    indexURL: location.origin + "/python/",
    stdin: () => undefined,
  });
  const source = await (
    await fetch(student ? "/student.py" : "/mentor.py")
  ).text();
  runtime.runPython(source);
  return runtime.globals.get(student ? "execute" : "dispatch");
}
onmessage = async ({ data: { id, payload } }) => {
  try {
    const student = payload.op === "run";
    const call = await (engine ??= load(student));
    if (student) postMessage({ ready: true });
    postMessage({ id, value: JSON.parse(call(JSON.stringify(payload))) });
  } catch (e) {
    postMessage({ id, error: String(e) });
  }
};
