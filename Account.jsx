import React, {
  useState,
  useEffect,
  useRef,
  createContext,
  useContext,
} from "react";
import { createClient } from "@supabase/supabase-js";
import { Check, CircleAlert } from "lucide-react";
import { useToast, announce } from "./micro";
import {
  StudyStore,
  loadLocal,
  removeLocal,
  backup,
  backupFile,
  portable,
  validate,
} from "./study";
const url = import.meta.env.VITE_SUPABASE_URL || "";
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || "";
const local =
  import.meta.env.DEV &&
  /^http:\/\/127\.0\.0\.1:\d+$/.test(url) &&
  location.hostname === "127.0.0.1";
const available =
  (local || /^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(url)) &&
  (local ? !!key : key.startsWith("sb_publishable_"));
const connect = () =>
  createClient(url, key, {
    auth: {
      persistSession: false,
      autoRefreshToken: true,
      detectSessionInUrl: false,
      storageKey: "devmind-memory",
    },
  });
export const Session = createContext(null);
export function Root({ App }) {
  const [account, swap] = useState(null),
    [err, setErr] = useState(false);
  const [view, draw] = useState();
  const current = useRef();
  async function open(client, user) {
    const id = user?.id || "guest";
    await current.current?.chain;
    const cache = await loadLocal(id);
    const guest = user ? await loadLocal("guest") : null;
    current.current?.stop();
    const store = new StudyStore(id, cache, client);
    current.current = store;
    store.subscribe(draw);
    if (user || account) history.replaceState(null, "", "#perfil");
    swap({ store, user, guest });
    if (client) store.sync();
  }
  useEffect(() => {
    open().catch(() => setErr(true));
    return () => current.current?.stop();
  }, []);
  useEffect(() => {
    const store = account?.store;
    if (!store?.client) return;
    function resume() {
      if (!document.hidden) store.sync();
    }
    window.addEventListener("online", resume);
    document.addEventListener("visibilitychange", resume);
    const { data } = store.client.auth.onAuthStateChange((event) => {
      if (event === "SIGNED_OUT" && !store.closed) {
        store.stop();
        store.client.auth.stopAutoRefresh();
        open().catch(() => setErr(true));
      }
    });
    return () => {
      window.removeEventListener("online", resume);
      document.removeEventListener("visibilitychange", resume);
      data.subscription.unsubscribe();
    };
  }, [account]);
  if (err)
    return (
      <main className="wrap">
        Não foi possível ler seus dados locais. Verifique o armazenamento antes
        de reabrir. Os dados foram preservados.
      </main>
    );
  if (!account) return <main className="wrap">Abrindo o DevMind…</main>;
  async function leave(deleted = false) {
    const { store } = account;
    store.stop();
    await store.chain;
    store.client.auth.stopAutoRefresh();
    if (deleted) {
      try {
        await removeLocal(store.id);
      } catch {
        setErr(true);
        return;
      }
    } else store.client.auth.signOut({ scope: "local" }).catch(() => {});
    await open().catch(() => setErr(true));
  }
  return (
    <Session.Provider value={{ ...account, open, leave, view }}>
      <App key={account.store.id} />
      <Toast />
    </Session.Provider>
  );
}
/* AGENTE 05 — Aviso global de ação (copiar, salvar, favoritar). aria-live="polite" lê o texto
 * para leitores de tela; o .m-in do motion.css faz a entrada (cortada em reduced-motion). */
function Toast() {
  const toast = useToast();
  return (
    <div className="toast-region" aria-live="polite" aria-atomic="true">
      {toast && (
        <div
          key={toast.id}
          className={"toast m-in " + (toast.kind === "err" ? "err" : "ok")}
          role="status"
        >
          {toast.kind === "err" ? <CircleAlert /> : <Check />}
          <span>{toast.message}</span>
        </div>
      )}
    </div>
  );
}
function Auth() {
  const { open } = useContext(Session);
  const [mode, setMode] = useState("login"),
    [email, mail] = useState(""),
    [msg, tell] = useState(""),
    [busy, wait] = useState(false);
  const client = useRef();
  useEffect(
    () => () => {
      client.current?.auth.stopAutoRefresh();
    },
    [],
  );
  if (!available)
    return (
      <p>
        Modo visitante ativo. Este app funciona offline. Contas e sincronização
        precisam de uma instalação com Supabase configurado.
      </p>
    );
  const labels = {
    login: "Entrar",
    signup: "Criar conta",
    confirm: "Confirmar e-mail",
    recover: "Recuperar senha",
    reset: "Redefinir senha",
  };
  const otp = ["confirm", "reset"].includes(mode);
  async function submit(e) {
    e.preventDefault();
    const values = new FormData(e.currentTarget),
      password = values.get("password"),
      token = values.get("otp");
    const resend = e.nativeEvent.submitter?.name === "resend";
    wait(true);
    tell("");
    const c = (client.current ??= connect());
    try {
      const auth = c.auth;
      const addr = email.trim();
      if (resend) {
        await auth.resend({ type: "signup", email: addr });
        tell("Se houver cadastro pendente, você receberá outro código.");
        return;
      }
      if (mode === "recover") {
        await auth.resetPasswordForEmail(addr);
        tell(
          "Se houver uma conta, enviaremos um código. Confira também o spam.",
        );
        setMode("reset");
        return;
      }
      let response;
      if (otp) {
        response = await auth.verifyOtp({
          email: addr,
          token: String(token).trim(),
          type: mode === "confirm" ? "signup" : "recovery",
        });
        if (mode === "reset" && !response.error) {
          const changed = await auth.updateUser({ password });
          if (changed.error) throw Error();
        }
      } else if (mode === "signup")
        response = await auth.signUp({ email: addr, password });
      else response = await auth.signInWithPassword({ email: addr, password });
      if (mode === "signup" && !response.data.session) {
        setMode("confirm");
        tell("Se o cadastro estiver disponível, confira o código no e-mail.");
        return;
      }
      if (response.error || !response.data.session) throw Error();
      const verified = await auth.getUser();
      if (!verified.data.user?.email_confirmed_at) throw Error();
      client.current = null;
      await open(c, verified.data.user);
    } catch {
      tell(
        "Não foi possível concluir. Confira os dados, o código e a conexão e tente novamente.",
      );
    } finally {
      wait(false);
    }
  }
  return (
    <form onSubmit={submit}>
      <p>
        Entre para sincronizar. Sem uma conta, você pode continuar como
        visitante. A sessão fica na memória até fechar ou recarregar o app.
      </p>
      <label>
        E-mail
        <input
          required
          type="email"
          autoComplete="email"
          value={email}
          onChange={(e) => mail(e.target.value)}
        />
      </label>
      {otp && (
        <label>
          Código do e-mail
          <input
            required
            name="otp"
            inputMode="numeric"
            pattern="[0-9]{6,10}"
            autoComplete="one-time-code"
          />
        </label>
      )}
      {!["recover", "confirm"].includes(mode) && (
        <label>
          {mode === "reset" ? "Nova senha" : "Senha"}
          <input
            type="password"
            autoComplete={
              mode === "login" ? "current-password" : "new-password"
            }
            required
            name="password"
            minLength={8}
            key={mode}
          />
        </label>
      )}
      <div className="actions">
        <button className="primary" disabled={busy}>
          {busy ? "Aguarde…" : labels[mode]}
        </button>
        {mode === "confirm" && (
          <button disabled={busy} name="resend" formNoValidate className="link">
            Reenviar confirmação
          </button>
        )}
        {["login", "signup", "recover", "confirm"]
          .filter((k) => k !== mode)
          .map((k) => (
            <button
              type="button"
              disabled={busy}
              className="link"
              key={k}
              onClick={() => {
                setMode(k);
                tell("");
              }}
            >
              {labels[k]}
            </button>
          ))}
        <button
          type="button"
          className="link"
          onClick={() => (location.hash = "inicio")}
        >
          Continuar como visitante
        </button>
      </div>
      <p role="status">{msg}</p>
    </form>
  );
}
function download(study) {
  const data = backup(study);
  if (new Blob([data]).size > 12000000) {announce("Este backup ultrapassa o limite de 12 MB.", "err"); return;}
  if (location.hostname === "appassets.androidplatform.net") {
    if(window.prompt("devmind-backup", data)!=="ok")announce("Não foi possível abrir o destino do backup.", "err");
    return;
  }
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([data], { type: "application/json" }));
  a.download = "DevMind-backup.json";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
function summary(s) {
  return (
    s.done.length +
    " lições, " +
    s.solved.length +
    " desafios e " +
    Object.keys(s.code).length +
    " arquivos"
  );
}
export function Account() {
  const { store, guest, view, user, leave } = useContext(Session);
  const [msg, tell] = useState(""),
    [busy, wait] = useState(false);
  const pending =
    view.outbox.length > 0 || Object.keys(view.conflicts).length > 0;
  const data = view.study;
  async function restore(file) {
    if (!file) return;
    try {
      const other = await backupFile(file);
      if (confirm("Mesclar este backup com seus dados? " + summary(other))) {
        store.import(other);
        tell("Backup incorporado. Confira os conflitos.");
      }
    } catch {
      tell("Backup inválido ou maior que 12 MB. Nenhum dado foi importado.");
    }
  }
  async function destroy(e) {
    e.preventDefault();
    if (
      !confirm(
        "Excluir permanentemente a conta e todos os dados sincronizados?",
      )
    )
      return;
    const password = e.currentTarget.password.value;
    e.currentTarget.reset();
    wait(true);
    try {
      const { error, data } = await store.client.functions.invoke(
        "delete-account",
        { body: { password, confirm: true } },
      );
      if (error || !data?.deleted) throw Error();
      await leave(true);
    } catch {
      tell("Não foi possível concluir a exclusão. Confira a senha e a rede.");
    } finally {
      wait(false);
    }
  }
  return (
    <section className="panel">
      <h2>{user ? "Conta de estudo" : "Conta opcional"}</h2>
      {!user ? (
        <Auth />
      ) : (
        <>
          <p>{user.email}</p>
          <p>
            {view.status} ·{" "}
            {view.confirmed
              ? "Última confirmação em " +
                new Date(view.confirmed).toLocaleString("pt-BR")
              : "Sem confirmação"}
          </p>
          <p>
            Somente dados confirmados podem ser restaurados em outro aparelho.
            As conversas e a análise delas permanecem neste dispositivo.
          </p>
          <div className="actions">
            <button className="link" onClick={() => store.sync()}>
              Tentar novamente
            </button>
            <button
              className="link"
              onClick={() => {
                if (
                  !pending ||
                  confirm(
                    "Há alterações pendentes. Elas ficarão neste aparelho, separadas do visitante. Você pode cancelar para sincronizar ou exportar antes de sair. Sair agora?",
                  )
                )
                  leave();
              }}
            >
              Sair
            </button>
          </div>
          {!data.imports?.includes(guest.importId) &&
            view.decision !== "separate" && (
              <article className="importBox">
                <h3>Importar o estudo do visitante?</h3>
                <p>
                  Visitante · {summary(guest.study)}
                  <br />
                  Conta · {summary(data)}
                </p>
                <div className="actions">
                  <button
                    className="option"
                    disabled={
                      !view.confirmed ||
                      view.status === "Sincronizando" ||
                      !!Object.keys(view.conflicts).length
                    }
                    onClick={() => {
                      try {
                        store.import(
                          validate(portable(guest.study)),
                          guest.importId,
                        );
                      } catch {
                        tell(
                          "Não foi possível validar os dados do visitante. Os originais foram mantidos.",
                        );
                      }
                    }}
                  >
                    Comparar e mesclar
                  </button>
                  {["Manter separados", "Decidir depois"].map((t, i) => (
                    <button
                      key={t}
                      className="link"
                      onClick={() => {
                        store.cache = {
                          ...store.cache,
                          decision: i ? "later" : "separate",
                        };
                        store.save();
                        store.notify();
                        if (i) location.hash = "inicio";
                      }}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </article>
            )}
          <details>
            <summary>Excluir conta</summary>
            <p>
              Apaga perfil, projetos, arquivos, versões, tentativas e progresso
              no servidor e o cache desta conta neste aparelho. Outros aparelhos
              offline podem manter cópias. O visitante será preservado.
            </p>
            <form onSubmit={destroy}>
              <label>
                Senha atual
                <input
                  required
                  type="password"
                  name="password"
                  autoComplete="current-password"
                />
              </label>
              <button className="option" disabled={busy}>
                Solicitar exclusão permanente
              </button>
            </form>
          </details>
        </>
      )}
      {Object.entries(view.conflicts).map(([key, c]) => (
        <article key={key} className="importBox">
          <h3>Conflito · {data.files?.[key]?.name || key}</h3>
          <small>Este aparelho</small>
          <pre>{c.local}</pre>
          <small>Outra versão</small>
          <pre>{c.remote ?? "Arquivo removido"}</pre>
          <div className="actions">
            {Object.entries(
              c.remote === null
                ? { local: "Recuperar como cópia", remote: "Manter removido" }
                : {
                    both: "Manter as duas",
                    local: "Usar local",
                    remote: "Usar outra",
                  },
            ).map(([k, t]) => (
              <button
                key={k}
                className="option"
                onClick={() => store.resolve(key, k)}
              >
                {t}
              </button>
            ))}
          </div>
        </article>
      ))}
      <hr />
      <div className="actions">
        <button className="link" onClick={() => download(data)}>
          Exportar meus dados
        </button>
        <label className="upload">
          Importar backup
          <input
            type="file"
            accept=".json"
            onChange={(e) => restore(e.target.files[0])}
          />
        </label>
      </div>
      <p>{msg}</p>
    </section>
  );
}
export function Personal({ s, update, go }) {
  function create(e) {
    e.preventDefault();
    const name = e.target.project.value.trim();
    if (!name) return;
    const id = crypto.randomUUID();
    update({ projects: { ...s.projects, [id]: { name } } });
    e.target.reset();
  }
  function add(e, project) {
    e.preventDefault();
    const name = e.target.filename.value.trim(),
      lang = e.target.lang.value;
    if (!name) return;
    const id = crypto.randomUUID();
    update({
      files: { ...s.files, [id]: { name, lang, project } },
      code: { ...s.code, [id]: "" },
    });
    go("arquivo/" + id);
  }
  function remove(id) {
    if (!confirm("Remover este arquivo?")) return;
    const files = { ...s.files },
      code = { ...s.code },
      working = { ...s.working };
    delete files[id];
    delete code[id];
    delete working[id];
    update({ files, code, working, removed: [...s.removed, id], console: {} });
  }
  return (
    <article className="panel">
      <h2>Meus projetos</h2>
      <form className="actions" onSubmit={create}>
        <input
          name="project"
          maxLength={80}
          required
          placeholder="Nome do projeto"
        />
        <button className="option">Criar projeto</button>
      </form>
      {Object.entries(s.projects).map(([id, p]) => (
        <section className="importBox" key={id}>
          <h3>{p.name}</h3>
          {Object.entries(s.files)
            .filter(([, f]) => f.project === id)
            .map(([k, f]) => (
              <div className="between" key={k}>
                <button className="link" onClick={() => go("arquivo/" + k)}>
                  {f.name} · {f.lang}
                </button>
                <button className="option" onClick={() => remove(k)}>
                  Remover
                </button>
              </div>
            ))}
          <form className="actions" onSubmit={(e) => add(e, id)}>
            <input
              name="filename"
              required
              maxLength={100}
              placeholder="Nome do arquivo"
            />
            <select name="lang">
              <option value="py">Python</option>
              <option value="js">JavaScript</option>
            </select>
            <button className="option">Criar arquivo</button>
          </form>
        </section>
      ))}
    </article>
  );
}
