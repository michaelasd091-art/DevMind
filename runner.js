import { getQuickJS, shouldInterruptAfterDeadline } from "quickjs-emscripten";
export async function run(code, tests, multi) {
  const vm = await getQuickJS();
  return tests.map(([input, expected]) => {
    const args = multi ? input : [input];
    const call =
      "resolver(" + args.map((a) => JSON.stringify(a)).join(", ") + ")";
    try {
      const actual = vm.evalCode(code + "\n;JSON.stringify(" + call + ")", {
        memoryLimitBytes: 8000000,
        maxStackSizeBytes: 256000,
        shouldInterrupt: shouldInterruptAfterDeadline(Date.now() + 150),
      });
      return {
        call,
        expected: JSON.stringify(expected),
        actual: String(actual).slice(0, 150),
        ok: actual === JSON.stringify(expected),
      };
    } catch (e) {
      return { call, error: e.message || String(e) };
    }
  });
}
