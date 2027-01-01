export async function enter(p, code) {
  await p.locator(".cm-content").focus();
  await p.keyboard.press("Control+a");
  await p.keyboard.insertText(code);
}
export const contents = (p) =>
  p
    .locator(".cm-line")
    .allTextContents()
    .then((x) => x.join("\n"));
