import { openDB } from "idb";
export const empty = () => ({
  name: "dev",
  goal: 4,
  done: [],
  solved: [],
  attempts: [],
  reviews: {},
  scores: [],
  code: {},
  current: null,
  projects: {},
  files: {},
  removed: [],
  working: {},
  answers: {},
});
export const legacy = "devmind-v1";
const fields =
  "name goal language last current done solved attempts reviews projects files removed working code imports practice answers".split(
    " ",
  );
export const portable = (s) =>
  Object.fromEntries(
    fields.filter((k) => s[k] !== undefined).map((k) => [k, s[k]]),
  );
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const union = (...arrays) => [
  ...new Set(arrays.flat().filter((x) => x != null)),
];
const validId = (i) => Number.isInteger(i) && i >= 0 && i < 418;
const record = (v) => v && typeof v === "object" && !Array.isArray(v);
function check(ok) {
  if (!ok) throw Error("Formato de dados inválido");
}
const safeKey = (k) =>
  /^[a-zA-Z0-9-]{1,150}$/.test(k) &&
  !Object.hasOwn(Object.prototype, k) &&
  k !== "prototype";
export function validate(d) {
  check(record(d) && Object.keys(d).every((k) => fields.includes(k)));
  check(
    typeof d.name === "string" &&
      d.name.length > 0 &&
      d.name.length <= 64 &&
      Number.isInteger(d.goal) &&
      d.goal >= 1 &&
      d.goal <= 7,
  );
  check(d.language == null || ["js", "py"].includes(d.language));
  check(
    d.last == null ||
      /^(?:editor|(?:missao|pratica|trilha|desafio|projeto|arquivo)\/[\w-]+)$/.test(
        d.last,
      ),
  );
  check(d.current == null || validId(d.current));
  for (const k of [
    "done",
    "solved",
    "removed",
    "imports",
    "practice",
    "attempts",
  ])
    check(d[k] === undefined || Array.isArray(d[k]));
  check(
    d.done.every(validId) &&
      d.solved.every((i) => [0, 1, 2].includes(i)) &&
      Array.isArray(d.attempts),
  );
  for (const a of d.attempts)
    check(
      record(a) &&
        validId(a.id) &&
        (!a.project || a.id < 3) &&
        typeof a.ok === "boolean" &&
        typeof a.date === "string" &&
        (a.at == null || Number.isFinite(a.at)) &&
        /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(a.event),
    );
  for (const k of [
    "reviews",
    "code",
    "working",
    "projects",
    "files",
    "answers",
  ]) {
    check(d[k] === undefined || record(d[k]));
    for (const [id, v] of Object.entries(d[k] || {})) {
      check(safeKey(id));
      if (k === "reviews")
        check(
          validId(+id) &&
            Number.isFinite(v.next) &&
            Number.isInteger(v.times) &&
            v.times >= 0 &&
            Number.isInteger(v.variant) &&
            v.variant >= 0,
        );
      if (k === "code" || k === "working")
        check(typeof v === "string" && v.length <= 1000000);
      if (k === "projects" || k === "files")
        check(
          record(v) &&
            typeof v.name === "string" &&
            v.name.length <= 100 &&
            v.name.length > 0,
        );
      if (k === "projects") check(id !== "catalog" && id.length <= 100);
      if (k === "files")
        check(
          ["js", "py"].includes(v.lang) &&
            typeof v.project === "string" &&
            Object.hasOwn(d.projects, v.project) &&
            Object.hasOwn(d.code, id),
        );
      if (k === "answers")
        check(
          validId(+id) &&
            Array.isArray(v.order) &&
            [0, 1, 2].every((i) => v.order.includes(i)) &&
            v.order.length === 3 &&
            Number.isInteger(v.variant) &&
            v.variant >= 0 &&
            (v.choice == null || [0, 1, 2].includes(v.choice)) &&
            Number.isInteger(v.hint ?? 0) &&
            (v.hint ?? 0) >= 0 &&
            (v.hint ?? 0) <= 5,
        );
    }
  }
  check((d.removed || []).every((k) => typeof k === "string" && safeKey(k)));
  check((d.imports || []).every((x) => typeof x === "string"));
  check(
    (d.practice || []).every(
      (a) =>
        record(a) &&
        validId(a.topic) &&
        Number.isFinite(a.at) &&
        typeof a.ok === "boolean",
    ),
  );
  return { ...d, done: union(d.done), solved: union(d.solved) };
}
export async function backupFile(file) {
  check(file && file.size <= 12000000);
  const data = JSON.parse(await file.text());
  check(data.format === "devmind.backup.1");
  return validate(data.study);
}
export function backup(s) {
  return JSON.stringify({ format: "devmind.backup.1", study: portable(s) });
}
export function normalize(s) {
  const d = { ...empty(), ...s };
  d.attempts = d.attempts.map((a) =>
    a.event ? a : { ...a, event: crypto.randomUUID() },
  );
  for (const id of [0, 1, 2])
    if (d.code[id] != null && d.code[id + "-js"] == null)
      d.code[id + "-js"] = d.code[id];
  return d;
}
function events(a = [], b = []) {
  return Array.from(
    new Map(
      [...a, ...b].map((e) => [e.event || JSON.stringify(e), e]),
    ).values(),
  ).sort((a, b) => (a.at || 0) - (b.at || 0));
}
export function merge(base, local, remote) {
  const data = { ...remote };
  const conflicts = {};
  for (const k of ["name", "goal", "current", "language", "last"])
    if (!same(local[k], base[k]) || remote[k] === undefined)
      data[k] = local[k] ?? (k === "current" ? null : remote[k]);
  for (const k of ["done", "solved", "imports", "removed"])
    data[k] = union(local[k] || [], remote[k] || []);
  data.attempts = events(remote.attempts, local.attempts);
  data.practice = events(remote.practice, local.practice).slice(-100);
  for (const k of [
    "projects",
    "files",
    "answers",
    "reviews",
    "working",
    "code",
  ]) {
    data[k] = { ...remote[k] };
    for (const [id, v] of Object.entries(local[k] || {})) {
      const last = base[k]?.[id],
        other = remote[k]?.[id];
      if (!same(v, last) || other === undefined) {
        if (k === "reviews" && other && !same(other, last)) {
          data[k][id] =
            other.variant > v.variant
              ? other
              : other.variant < v.variant
                ? v
                : other.next <= v.next
                  ? other
                  : v;
        } else if (
          k === "code" &&
          other !== undefined &&
          !same(other, last) &&
          !same(v, other)
        ) {
          conflicts[id] = { local: v, remote: other };
          data.code[id] = v;
        } else data[k][id] = v;
      }
    }
  }
  for (const id of data.removed) {
    for (const side of [local, remote]) {
      if (side.code?.[id] != null && side.code[id] !== base.code?.[id]) {
        conflicts[id] = {
          local: side.code[id],
          remote: null,
          file: side.files?.[id],
        };
      }
    }
    delete data.code[id];
    delete data.files[id];
    delete data.working[id];
  }
  return { data, conflicts };
}
let db;
async function database() {
  return (db ??= openDB("devmind-study", 1, {
    upgrade(d) {
      d.createObjectStore("users");
    },
  }));
}
export async function removeLocal(id) {
  await (await database()).delete("users", id);
  for (const key of Object.keys(localStorage))
    if (key.startsWith(id + ":")) localStorage.removeItem(key);
}
export async function loadLocal(id) {
  let cached;
  try {
    cached = await (await database()).get("users", id);
  } catch {
    if (id !== "guest") throw Error("Armazenamento indisponível");
  }
  if (cached && id !== "guest") return cached;
  let original = {};
  if (id === "guest") {
    try {
      original = JSON.parse(localStorage.getItem(legacy) || "{}");
    } catch (e) {
      if (!cached) throw e;
    }
    if (cached) {
      if ((original.localRevision || 0) > (cached.study.localRevision || 0))
        cached.study = normalize(original);
      return cached;
    }
  }
  const cache = {
    study: normalize(original),
    base: portable(empty()),
    revision: 0,
    outbox: [],
    conflicts: {},
    importId: crypto.randomUUID(),
  };
  try {
    await (await database()).add("users", cache, id);
  } catch {
    if (id !== "guest") throw Error("Armazenamento indisponível");
    cache.importId =
      localStorage.getItem("devmind-import-id") || cache.importId;
    try {
      localStorage.setItem("devmind-import-id", cache.importId);
    } catch {}
  }
  return cache;
}
export class StudyStore {
  constructor(id, cache, client) {
    this.id = id;
    this.cache = cache;
    this.client = client;
    this.chain = Promise.resolve();
    this.status = "Salvo neste aparelho";
    this.failures = 0;
    this.abort = new AbortController();
  }
  subscribe(render) {
    this.render = render;
    this.notify();
  }
  notify() {
    this.render?.({
      ...this.cache,
      status: this.failed
        ? "Falha ao salvar neste aparelho"
        : Object.keys(this.cache.conflicts).length
          ? "Conflito"
          : this.status,
    });
  }
  stop() {
    this.closed = true;
    this.abort.abort();
    clearTimeout(this.timer);
    this.render = null;
  }
  save() {
    const value = this.cache;
    this.chain = this.chain.then(async () => {
      let persisted = false;
      try {
        if (this.id === "guest") {
          try {
            localStorage.setItem(legacy, JSON.stringify(value.study));
            persisted = true;
          } catch {}
        }
        await (await database()).put("users", value, this.id);
        persisted = true;
      } catch {}
      this.failed = !persisted;
      if (!persisted) this.notify();
    });
    return this.chain;
  }
  change(patch) {
    if (this.closed) return;
    const old = this.cache.study;
    const study = {
      ...old,
      ...(typeof patch === "function" ? patch(old) : patch),
    };
    if (this.id === "guest") study.localRevision = (old.localRevision || 0) + 1;
    const payload = portable(study);
    const outbox = [...this.cache.outbox];
    if (this.client && !same(portable(old), payload)) {
      // Keep a transmitted operation immutable. Coalesce subsequent unsent keystrokes.
      const next = {
        op: crypto.randomUUID(),
        expected: this.cache.revision,
        payload,
      };
      if (outbox.at(-1)?.sent || !outbox.length) outbox.push(next);
      else outbox[outbox.length - 1] = next;
    }
    this.cache = { ...this.cache, study, outbox };
    this.status = "Salvando…";
    this.notify();
    this.save().then(() => {
      if (this.status === "Salvando…") this.status = "Salvo neste aparelho";
      this.notify();
    });
    if (this.client) this.schedule(900);
  }
  schedule(ms) {
    clearTimeout(this.timer);
    if (!this.closed) this.timer = setTimeout(() => this.sync(), ms);
  }
  async sync() {
    if (
      this.closed ||
      !this.client ||
      this.running ||
      Object.keys(this.cache.conflicts).length
    )
      return;
    this.running = true;
    this.status = "Sincronizando";
    this.notify();
    try {
      await this.save();
      if (this.failed) throw Error();
      const op = this.cache.outbox[0];
      if (op) {
        this.cache = {
          ...this.cache,
          outbox: [{ ...op, sent: true }, ...this.cache.outbox.slice(1)],
        };
        await this.save();
        if (this.failed) throw Error();
      }
      if (this.closed) return;
      const { data, error } = await this.client
        .rpc("study_sync", {
          owner_id: this.id,
          ...(op
            ? { operation: op.op, expected: op.expected, payload: op.payload }
            : {}),
        })
        .abortSignal(this.abort.signal);
      if (this.closed) return;
      if (error || !data) throw Error();
      const remote = Object.keys(data.document).length
        ? validate(data.document)
        : portable(empty());
      const current = portable(this.cache.study);
      let combined = current,
        conflicts = {};
      if (data.status === "applied" || data.status === "replayed") {
        if (data.status === "replayed" && data.revision > op.expected + 1) {
          ({ data: combined, conflicts } = merge(op.payload, current, remote));
        }
      } else if (data.status === "stale" || this.cache.outbox.length) {
        ({ data: combined, conflicts } = merge(
          this.cache.base,
          current,
          remote,
        ));
      } else if (data.revision > 0) combined = remote;
      const study = { ...this.cache.study, ...combined };
      if (!same(study.code, this.cache.study.code)) study.console = {};
      const needs =
        (this.cache.outbox.length || data.revision > 0) &&
        !sameCanonical(combined, remote);
      const outbox = needs
        ? [
            {
              op: crypto.randomUUID(),
              expected: data.revision,
              payload: combined,
            },
          ]
        : [];
      this.cache = {
        ...this.cache,
        study,
        conflicts,
        revision: data.revision,
        base: remote,
        outbox,
        confirmed: Date.now(),
      };
      await this.save();
      this.failures = 0;
      this.status = needs ? "Salvo neste aparelho" : "Salvo na nuvem";
      if (this.cache.outbox.length) this.schedule(100);
    } catch {
      this.status = "Falha ao sincronizar";
      this.schedule(Math.min(60000, 2000 * 2 ** Math.min(this.failures++, 5)));
    } finally {
      this.running = false;
      this.notify();
    }
  }
  import(data, marker) {
    if (marker && this.cache.study.imports?.includes(marker)) return;
    const local = portable(this.cache.study);
    const incoming = {
      ...data,
      ...(this.cache.revision || local.name !== "dev"
        ? { name: local.name, goal: local.goal }
        : {}),
    };
    const merged = merge({}, local, incoming);
    if (!this.cache.revision && local.name === "dev") {
      merged.data.name = data.name;
      merged.data.goal = data.goal;
    }
    if (marker) merged.data.imports = union(merged.data.imports, [marker]);
    this.cache = {
      ...this.cache,
      conflicts: { ...this.cache.conflicts, ...merged.conflicts },
      decision: "imported",
    };
    this.change(merged.data);
  }
  resolve(key, choice) {
    const conflicts = { ...this.cache.conflicts },
      item = conflicts[key],
      s = this.cache.study;
    const code = { ...s.code },
      projects = { ...s.projects },
      files = { ...s.files };
    if (choice === "both" || (item.remote === null && choice === "local")) {
      const project = crypto.randomUUID(),
        id = crypto.randomUUID();
      projects[project] = { name: "Cópia recuperada" };
      files[id] = {
        name: item.file?.name || key,
        lang:
          item.file?.lang ||
          s.files?.[key]?.lang ||
          (key.endsWith("py") ? "py" : "js"),
        project,
      };
      code[id] = item.local;
    }
    if (item.remote !== null)
      code[key] = choice === "local" ? item.local : item.remote;
    delete conflicts[key];
    this.cache = { ...this.cache, conflicts };
    this.change({ code, projects, files, console: {} });
  }
}
function sameCanonical(a, b) {
  const sorted = (_, x) =>
    record(x)
      ? Object.fromEntries(
          Object.keys(x)
            .sort()
            .map((k) => [k, x[k]]),
        )
      : x;
  return JSON.stringify(a, sorted) === JSON.stringify(b, sorted);
}
