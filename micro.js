/* ==========================================================================
 * AGENTE 05 — Microinterações (DevMind 1.4.0 "Motion Experience")
 * --------------------------------------------------------------------------
 * Módulo pequeno e sem dependência para o feedback de ações no app:
 *   - copyText(texto): copia pelo clipboard (com fallback para WebView antigo)
 *     e devolve true/false;
 *   - announce(mensagem, tipo): dispara um aviso temporário no <Toast />;
 *   - useToast(): estado + assinatura para o componente <Toast /> (src.jsx).
 * O toast usa aria-live="polite" e a classe .m-in do motion.css (reuso);
 * em prefers-reduced-motion o motion.css corta a animação e o texto fica.
 * ========================================================================== */
import { useEffect, useState } from "react";

const listeners = new Set();
let timer = 0;

/** Avisa o componente <Toast />. tipo: "ok" | "err" (padrão "ok"). */
export function announce(message, kind = "ok") {
  if (!message) return;
  listeners.forEach((fn) => fn({ message, kind, id: Date.now() }));
}

/** Copia texto; usa Clipboard API e cai para execCommand em WebView antigo. */
export async function copyText(text) {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {}
  try {
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(area);
    return ok;
  } catch {
    return false;
  }
}

/** Estado do toast atual (null quando escondido) para o componente <Toast />. */
export function useToast() {
  const [toast, setToast] = useState(null);
  useEffect(() => {
    function onToast(next) {
      clearTimeout(timer);
      setToast(next);
      timer = setTimeout(() => setToast(null), 2200);
    }
    listeners.add(onToast);
    return () => {
      listeners.delete(onToast);
      clearTimeout(timer);
    };
  }, []);
  return toast;
}
