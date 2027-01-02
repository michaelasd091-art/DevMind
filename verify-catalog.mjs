import assert from "node:assert/strict";
import catalog from "./DevMind_400.json" with { type: "json" };
import { lessons as all, tracks, groups, projects, lessonFor } from "./data.js";
assert.equal(all.length, 418);
assert.equal(tracks.length, 46);
assert.equal(projects.length, 3);
assert.deepEqual(
  groups.flat().map((l) => l.id),
  Array.from({ length: 418 }, (_, i) => i),
);
for (const l of all) {
  assert.equal(lessonFor(l.id, 0), lessonFor(l.id, 2));
  assert.notEqual(lessonFor(l.id, 1).question, l.question);
}
const { modules, lessons } = catalog;
assert.equal(catalog.schema, "devmind.curriculum.v1");
assert.equal(catalog.answerIndex, 0);
assert.equal(modules.length, 40);
assert.equal(lessons.length, 400);
assert.equal(new Set(modules.map((m) => m.id)).size, 40);
assert.equal(new Set(modules.flatMap((m) => m.lessonIds)).size, 400);
for (const [i, m] of modules.entries()) {
  assert.equal(m.trackIndex, i + 6);
  assert.equal(m.lessonIds.length, 10);
  assert.equal(m.lang, i < 20 ? "py" : "js");
  assert.ok(
    m.lab.task.trim() && m.lab.expected.trim() && m.level && m.title && m.color,
  );
}
for (const [i, l] of lessons.entries()) {
  const label = l.uid;
  assert.equal(label, "DM-" + String(i + 1).padStart(3, "0"));
  assert.equal(l.id, i + 18);
  const m = modules[l.t - 6];
  assert.ok(
    m.lessonIds.includes(l.id) &&
      m.id === l.moduleId &&
      l.lang === m.lang &&
      l.track === m.title,
    label,
  );
  assert.ok(
    !l.prerequisiteUid ||
      lessons.some((x) => x.uid === l.prerequisiteUid && x.id < l.id),
  );
  assert.ok(l.title && l.editorTask && l.info);
  const examples = [l.example, ...l.cases];
  assert.equal(examples.length, 3);
  for (const p of examples)
    assert.ok(
      typeof p.value === "string" &&
        p.code.trim() &&
        typeof p.answer === "string",
    );
  for (const q of [l, l.practice]) {
    assert.equal(q.options.length, 3);
    assert.equal(new Set(q.options).size, 3, label);
    assert.ok(q.question && q.hint && q.why);
  }
  const p = l.practice;
  assert.ok(l.question.includes(l.cases[0].value));
  assert.equal(l.options[0], l.cases[0].answer, label);
  if (p.kind === "infer-input") {
    const correct = examples.filter((e) => e.answer === l.cases[1].answer);
    assert.equal(correct.length, 1, label);
    assert.ok(p.question.includes(correct[0].answer));
    assert.deepEqual(
      new Set(p.options),
      new Set(examples.map((e) => e.value)),
      label,
    );
    assert.equal(p.options[0], correct[0].value);
  } else {
    assert.equal(p.kind, "trace-pair");
    const pairs = examples.flatMap((a) =>
      examples
        .filter((b) =>
          p.question.includes(
            "com x = " + a.value + " e depois com x = " + b.value + ".",
          ),
        )
        .map((b) => [a.answer, b.answer]),
    );
    assert.equal(pairs.length, 1, label);
    assert.equal(p.options[0], pairs[0].join(" → "), label);
  }
}
console.log("40 módulos e desafios, 400 lições, 800 perguntas OK");
