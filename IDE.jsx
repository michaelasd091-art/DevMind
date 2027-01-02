import React, { useRef, useEffect, useLayoutEffect, useState } from "react";
import { EditorState, Compartment } from "@codemirror/state";
import {
  EditorView,
  keymap,
  lineNumbers,
  highlightActiveLine,
  highlightActiveLineGutter,
  drawSelection,
  highlightSpecialChars,
} from "@codemirror/view";
import {
  history,
  historyKeymap,
  defaultKeymap,
  indentWithTab,
  indentMore,
  indentLess,
  insertNewlineAndIndent,
  toggleLineComment,
  undo,
  redo,
} from "@codemirror/commands";
import {
  bracketMatching,
  syntaxTree,
  indentUnit,
  indentOnInput,
} from "@codemirror/language";
import {
  closeBrackets,
  closeBracketsKeymap,
  insertBracket,
  autocompletion,
  startCompletion,
  acceptCompletion,
  snippetCompletion,
  completionKeymap,
  ifNotIn,
} from "@codemirror/autocomplete";
import { linter, setDiagnostics } from "@codemirror/lint";
import {
  searchKeymap,
  openSearchPanel,
  highlightSelectionMatches,
} from "@codemirror/search";
import { oneDark } from "@codemirror/theme-one-dark";
import { python, pythonLanguage } from "@codemirror/lang-python";
import { javascript, javascriptLanguage } from "@codemirror/lang-javascript";
import { parse } from "acorn";
import {
  Undo2,
  Redo2,
  Search,
  IndentIncrease,
  IndentDecrease,
  MessageSquareCode,
  Lightbulb,
  CornerDownLeft,
  FileCode2,
  History,
  Maximize,
  Minimize,
  TriangleAlert,
} from "lucide-react";
import "./ide.css";

const snippets = {
  py: [
    ["def", "def ${nome}(${valor}):\n\treturn ${valor}", "Criar função"],
    ["for", "for ${i} in range(${5}):\n\tprint(${i})", "Repetir com range"],
    ["if", "if ${condicao}:\n\t${pass}", "Testar condição"],
    ["print", "print(${valor})", "Mostrar resultado"],
    [
      "try",
      "try:\n\t${pass}\nexcept ${ValueError} as erro:\n\tprint(erro)",
      "Tratar uma exceção",
    ],
  ],
  js: [
    [
      "function",
      "function ${nome}(${valor}) {\n\treturn ${valor};\n}",
      "Criar função",
    ],
    [
      "for",
      "for (let ${i} = 0; ${i} < ${5}; ${i}++) {\n\tconsole.log(${i});\n}",
      "Repetir com contador",
    ],
    ["if", "if (${condicao}) {\n\t${acao}\n}", "Testar condição"],
    ["console.log", "console.log(${valor});", "Mostrar resultado"],
    ["const", "const ${nome} = ${valor};", "Declarar constante"],
  ],
};
function templates(lang) {
  const choices = snippets[lang].map(([label, text, detail]) =>
    snippetCompletion(text, { label, detail, type: "snippet", boost: 95 }),
  );
  return (lang === "py" ? pythonLanguage : javascriptLanguage).data.of({
    autocomplete: ifNotIn(
      ["String", "Comment", "LineComment", "BlockComment", "TemplateString"],
      (context) => {
        const token = context.matchBefore(/[\w.]+/);
        if (!context.explicit && !token) return null;
        return { from: token?.from ?? context.pos, options: choices };
      },
    ),
  });
}
function diagnostic(state, py) {
  const doc = state.doc;
  if (doc.length > 60000) return null;
  if (!py) {
    try {
      parse(doc.toString(), { ecmaVersion: 2023 });
    } catch (error) {
      const from = Math.max(0, Math.min(error.pos ?? 0, doc.length - 1));
      const message = /Unterminated string/.test(error.message)
        ? "Feche as aspas do texto."
        : /already been declared/.test(error.message)
          ? "Este nome já foi declarado no mesmo escopo."
          : "Confira o valor, o operador ou o delimitador nesta posição.";
      return {
        from,
        to: Math.min(doc.length, from + 1),
        severity: "error",
        message,
      };
    }
    return null;
  }
  let issue = null;
  const tree = syntaxTree(state);
  tree.iterate({
    enter(node) {
      if (issue) return false;
      if (!node.type.isError) return;
      const from = Math.max(0, Math.min(node.from, doc.length - 1));
      const block = node.node.parent?.name === "Body";
      issue = {
        from,
        to: Math.min(doc.length, Math.max(from + 1, node.to)),
        severity: "error",
        message: block
          ? "Escreva o corpo do bloco com recuo."
          : "Confira a sintaxe e o recuo deste bloco.",
      };
    },
  });
  if (!issue) return null;
  for (let n = 1; n <= doc.lines; n++) {
    const line = doc.line(n);
    if (issue.from < line.from || issue.from > line.to) continue;
    const start = line.from + line.text.search(/\S|$/);
    if (
      !/^\s*(?:async\s+)?(?:def|class|for|if|elif|else|while|try|with|finally|except)\b/.test(
        line.text,
      )
    )
      continue;
    const token = tree.resolveInner(start, 1);
    if (token.name === "String" || token.name === "Comment") continue;
    const match = line.text.match(/\s*#.*$/);
    let end =
      match &&
      tree.resolveInner(line.from + line.text.indexOf("#"), 1).name ===
        "Comment"
        ? match.index
        : line.length;
    const body = line.text.slice(0, end).trimEnd();
    const pos = line.from + body.length;
    if (
      body &&
      !body.endsWith(":") &&
      !body.includes(":") &&
      !/[\\([{,]$/.test(body) &&
      !/\bif\b.*\belse\b/.test(body)
    ) {
      return {
        from: pos - 1,
        to: pos,
        severity: "error",
        message: "Faltam dois-pontos antes do bloco.",
        fix: ":",
        at: pos,
      };
    }
  }
  return issue;
}
function selectLine(view, line) {
  const range = view.state.doc.line(Math.min(line, view.state.doc.lines));
  view.dispatch({
    selection: { anchor: range.from, head: range.to },
    scrollIntoView: true,
  });
  view.focus();
}
const phrases = {
  Find: "Localizar",
  Replace: "Substituir",
  next: "Próximo",
  previous: "Anterior",
  all: "Todos",
  "match case": "Aa",
  regexp: "Regex",
  "by word": "Palavra",
  replace: "Substituir",
  "replace all": "Trocar tudo",
  close: "Fechar",
  "No diagnostics": "Sem avisos",
};
export function IDE({
  code,
  lang,
  busy,
  onEdit,
  onRun,
  last,
  problem,
  focus,
  toggleFocus,
}) {
  const root = useRef(),
    editor = useRef(),
    latest = useRef(),
    readOnly = useRef(new Compartment());
  latest.current = { onEdit, onRun, busy };
  const replacing = useRef(false);
  const [position, setPosition] = useState([1, 1]),
    [issue, warn] = useState(null);
  const py = lang === "py";
  useLayoutEffect(() => {
    const view = new EditorView({
      parent: root.current,
      doc: code,
      extensions: [
        lineNumbers(),
        highlightActiveLine(),
        highlightActiveLineGutter(),
        history(),
        highlightSpecialChars(),
        drawSelection(),
        EditorView.lineWrapping,
        EditorState.phrases.of(phrases),
        EditorState.tabSize.of(py ? 4 : 2),
        indentUnit.of(py ? "    " : "  "),
        EditorView.contentAttributes.of({
          "aria-label": "Código",
          autocorrect: "off",
          autocapitalize: "off",
          spellcheck: "false",
          "data-gramm": "false",
        }),
        readOnly.current.of(EditorState.readOnly.of(false)),
        py ? python() : javascript(),
        templates(lang),
        indentOnInput(),
        bracketMatching(),
        oneDark,
        closeBrackets(),
        autocompletion({ activateOnTypingDelay: 180, maxRenderedOptions: 12 }),
        highlightSelectionMatches(),
        linter(
          (view) => {
            const issue = diagnostic(view.state, py);
            warn(
              issue
                ? { ...issue, line: view.state.doc.lineAt(issue.from).number }
                : null,
            );
            return issue ? [issue] : [];
          },
          { delay: 400 },
        ),
        keymap.of([
          {
            key: "Mod-Enter",
            run: () => {
              if (!latest.current.busy) latest.current.onRun();
              return true;
            },
          },
          { key: "Tab", run: acceptCompletion },
          ...closeBracketsKeymap,
          ...completionKeymap,
          indentWithTab,
          ...searchKeymap,
          ...historyKeymap,
          ...defaultKeymap,
        ]),
        EditorView.updateListener.of((update) => {
          if (update.docChanged) {
            warn(null);
            if (!replacing.current)
              latest.current.onEdit(update.state.doc.toString());
          }
          if (update.selectionSet || update.docChanged) {
            const pos = update.state.selection.main.head,
              line = update.state.doc.lineAt(pos);
            setPosition([line.number, pos - line.from + 1]);
          }
        }),
      ],
    });
    editor.current = view;
    return () => view.destroy();
  }, []);
  useLayoutEffect(() => {
    const v = editor.current;
    if (v.state.doc.toString() === code) return;
    replacing.current = true;
    try {
      v.dispatch({
        changes: { from: 0, to: v.state.doc.length, insert: code },
      });
    } finally {
      replacing.current = false;
    }
  }, [code]);
  useEffect(() => {
    editor.current.dispatch({
      effects: readOnly.current.reconfigure(EditorState.readOnly.of(busy)),
    });
  }, [busy]);
  useEffect(() => {
    if (problem?.line) {
      const v = editor.current,
        line = v.state.doc.line(Math.min(problem.line, v.state.doc.lines));
      v.dispatch(
        setDiagnostics(v.state, [
          {
            from: line.from,
            to: line.to,
            severity: "error",
            message: problem.tip || problem.error,
          },
        ]),
      );
    }
  }, [problem]);
  function insert(view, symbol) {
    const tr = insertBracket(view.state, symbol);
    if (tr) view.dispatch(tr);
    else view.dispatch(view.state.replaceSelection(symbol));
  }
  function tool(label, cmd, icon, disabled = busy) {
    return (
      <button
        key={label}
        type="button"
        aria-label={label}
        title={label}
        disabled={disabled}
        onMouseDown={(e) => e.preventDefault()}
        onClick={() => {
          const v = editor.current;
          v.focus();
          cmd(v);
        }}
      >
        {icon}
      </button>
    );
  }
  function restore(view) {
    view.dispatch({
      changes: { from: 0, to: view.state.doc.length, insert: last },
      selection: { anchor: 0 },
      scrollIntoView: true,
      userEvent: "input.restore",
    });
  }
  const msg = problem?.line
    ? { line: problem.line, message: problem.tip }
    : issue;
  return (
    <div className="ide">
      <div className="ideTitle">
        <span>
          <FileCode2 /> principal.{py ? "py" : "js"}
        </span>
        <div className="ideButtons">
          {tool("Desfazer", undo, <Undo2 />)}
          {tool("Refazer", redo, <Redo2 />)}
          {tool("Buscar e substituir", openSearchPanel, <Search />)}
          {tool(
            "Recuperar último código aprovado",
            restore,
            <History />,
            busy || last == null || code === last,
          )}
          {tool(
            focus ? "Sair do foco" : "Modo foco",
            toggleFocus,
            focus ? <Minimize /> : <Maximize />,
            false,
          )}
        </div>
      </div>
      <div ref={root} className="surface" />
      <div className="ideFoot">
        <span>
          Ln {position[0]} · Col {position[1]}
        </span>
        <span>{py ? 4 : 2} espaços</span>
      </div>
      <div className="ideTools">
        {tool(
          "Sugerir",
          startCompletion,
          <>
            <Lightbulb /> Sugerir
          </>,
        )}
        {tool("Aumentar recuo", indentMore, <IndentIncrease />)}
        {tool("Diminuir recuo", indentLess, <IndentDecrease />)}
        {tool("Comentar linha", toggleLineComment, <MessageSquareCode />)}
        {tool("Nova linha", insertNewlineAndIndent, <CornerDownLeft />)}
      </div>
      <div className="keys">
        {["(", ")", "[", "]", "{", "}", ":", "=", py ? '"' : ";"].map((ch) =>
          tool(ch, (v) => insert(v, ch), ch),
        )}
      </div>
      {msg && (
        <div className="inlineProblem">
          <button onClick={() => selectLine(editor.current, msg.line)}>
            <TriangleAlert /> Linha {msg.line} · {msg.message}
          </button>
          {msg.fix && (
            <button
              disabled={busy}
              className="link"
              onClick={() => {
                const v = editor.current;
                v.dispatch({
                  changes: { from: msg.at, insert: msg.fix },
                  selection: { anchor: msg.at + 1 },
                });
                v.focus();
              }}
            >
              Inserir dois-pontos
            </button>
          )}
        </div>
      )}
    </div>
  );
}
