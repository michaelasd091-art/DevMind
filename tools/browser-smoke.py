#!/usr/bin/env python3
"""
browser-smoke.py - Smoke test de renderização de página com Firefox headless (Selenium + geckodriver).

Uso:
    /tmp/selenv/bin/python tools/browser-smoke.py \
        [--url http://127.0.0.1:4173/] \
        [--selector "#root"] \
        [--screenshot /tmp/smoke.png] \
        [--timeout 20] \
        [--wait 1500]

O que faz:
  - Inicia o Firefox em modo headless via geckodriver (Selenium 4 + WebDriver BiDi).
  - Abre a URL informada e espera o seletor CSS informado ficar presente.
  - Captura as mensagens de console do navegador (evento BiDi log.entryAdded):
      * console.log/warn/error -> type "console"
      * exceções JS não tratadas -> type "javascript"
  - Salva um screenshot PNG no caminho informado.
  - Imprime um JSON com título, textos de alto nível, erros de console e o caminho do screenshot.

Por que BiDi:
  No Selenium 4.55 o método legado driver.get_log("browser") foi removido. A captura
  de console usa a WebDriver BiDi (log.entryAdded). É preciso pedir a capability
  webSocketUrl=true (options.web_socket_url = True) e acionar driver._start_bidi()
  antes de navegar, para receber os eventos desde o carregamento inicial.

Dependências:
  - firefox-esr (apt)
  - geckodriver (em /usr/local/bin/geckodriver, ou GECKODRIVER no ambiente)
  - selenium (pip, ex.: /tmp/selenv)
"""

from __future__ import annotations

import argparse
import json
import os
import shutil
import sys
import threading
import time


def find_geckodriver() -> str:
    env = os.environ.get("GECKODRIVER")
    if env and os.path.isfile(env):
        return env
    for cand in ("/usr/local/bin/geckodriver", "/usr/bin/geckodriver"):
        if os.path.isfile(cand):
            return cand
    found = shutil.which("geckodriver")
    if found:
        return found
    raise SystemExit("geckodriver não encontrado (instale em /usr/local/bin ou defina GECKODRIVER).")


def find_firefox() -> str:
    env = os.environ.get("FIREFOX_BIN")
    if env and os.path.isfile(env):
        return env
    for cand in ("/usr/bin/firefox-esr", "/usr/bin/firefox"):
        if os.path.isfile(cand):
            return cand
    found = shutil.which("firefox-esr") or shutil.which("firefox")
    if found:
        return found
    raise SystemExit("firefox-esr não encontrado no sistema.")


def build_driver(log_path: str, timeout: int, width: int = 1366, height: int = 768):
    from selenium import webdriver
    from selenium.webdriver.firefox.options import Options
    from selenium.webdriver.firefox.service import Service

    opts = Options()
    opts.add_argument("-headless")
    opts.add_argument(f"--width={width}")
    opts.add_argument(f"--height={height}")

    # Habilita WebDriver BiDi (necessário para capturar console via log.entryAdded).
    try:
        opts.web_socket_url = True
    except Exception:
        opts.set_capability("webSocketUrl", True)

    # Preferências para viabilizar execução em ambiente headless sem GPU.
    for k, v in {
        "browser.dom.window.dump.enabled": True,
        "devtools.console.stdout.content": True,
        "media.hardware-video-decoding.enabled": False,
        "security.sandbox.content.level": 0,
    }.items():
        try:
            opts.set_preference(k, v)
        except Exception:
            pass

    svc = Service(find_geckodriver(), log_output=log_path)
    driver = webdriver.Firefox(options=opts, service=svc)
    driver.set_page_load_timeout(max(5, timeout))
    driver.set_script_timeout(max(5, timeout))
    return driver


def normalize_entry(raw) -> dict:
    """Converte uma entrada BiDi (dict ou dataclass) num dict simples e estável."""
    if hasattr(raw, "_asdict"):
        raw = raw._asdict()
    if not isinstance(raw, dict):
        data = {}
        for attr in ("type_", "type", "method", "level", "text", "args", "source", "stack_trace", "timestamp"):
            val = getattr(raw, attr, None)
            if val is not None:
                data[attr] = val
        raw = data

    args = raw.get("args")
    arg_values = []
    if isinstance(args, list):
        for a in args:
            if isinstance(a, dict):
                arg_values.append(a.get("value", a))
            else:
                arg_values.append(a)

    item = {
        "type": raw.get("type") or raw.get("type_"),
        "level": raw.get("level"),
        "text": raw.get("text"),
        "method": raw.get("method"),
        "args": arg_values or None,
    }
    # Mantém só campos não vazios
    return {k: v for k, v in item.items() if v not in (None, "", [])}


def start_console_capture(driver, entries: list, lock: threading.Lock):
    """
    Assina o evento BiDi log.entryAdded e acumula as entradas em `entries`.

    Cobre tanto mensagens de console (console.error/warn/log) quanto erros
    de JavaScript não tratados (type "javascript"). Retorna True se a
    assinatura foi feita com sucesso.
    """
    try:
        from selenium.webdriver.common.bidi.log import Log
    except Exception as exc:  # pragma: no cover
        entries.append({"_bidi_error": f"sem módulo bidi.log: {exc}"})
        return False

    # Garante que a conexão WebSocket BiDi está iniciada.
    try:
        if getattr(driver, "_websocket_connection", None) is None:
            driver._start_bidi()
    except Exception as exc:
        entries.append({"_bidi_error": f"falha ao iniciar BiDi (_start_bidi): {exc}"})
        return False

    ws = getattr(driver, "_websocket_connection", None)
    if ws is None:
        entries.append({"_bidi_error": "_websocket_connection ausente (BiDi indisponível)"})
        return False

    log_mod = Log(ws)

    def on_entry_added(entry):
        try:
            item = normalize_entry(entry)
            if item:
                with lock:
                    entries.append(item)
        except Exception as exc:  # pragma: no cover
            with lock:
                entries.append({"_parse_error": str(exc)})

    try:
        log_mod.add_event_handler("entry_added", on_entry_added)
    except Exception as exc:
        entries.append({"_bidi_error": f"falha ao assinar log.entryAdded: {exc}"})
        return False
    return True


def high_level_texts(driver) -> dict:
    """Extrai textos de alto nível: título, h1/h2/h3, corpo e estado do documento."""
    result = {}
    try:
        result["title"] = driver.title
    except Exception as exc:
        result["title"] = None
        result["title_error"] = str(exc)

    script = """
    return {
      h1: Array.from(document.querySelectorAll('h1')).map(e => e.innerText.trim()).filter(Boolean),
      h2: Array.from(document.querySelectorAll('h2')).map(e => e.innerText.trim()).filter(Boolean),
      headings: Array.from(document.querySelectorAll('h1,h2,h3')).map(e => e.innerText.trim()).filter(Boolean),
      body: (document.body ? document.body.innerText || '' : '').trim().slice(0, 2000),
      bodyTextLength: (document.body ? (document.body.innerText || '').length : 0),
      readyState: document.readyState,
      hasRoot: !!document.querySelector('#root'),
      url: location.href
    };
    """
    try:
        result["page"] = driver.execute_script(script)
    except Exception as exc:
        result["page_error"] = str(exc)
    return result


def main() -> int:
    p = argparse.ArgumentParser(description="Smoke test de renderização com Firefox headless.")
    p.add_argument("--url", default="http://127.0.0.1:4173/", help="URL a abrir")
    p.add_argument("--selector", default="#root", help="Seletor CSS a aguardar")
    p.add_argument("--screenshot", default="/tmp/browser-smoke.png", help="Caminho do PNG de saída")
    p.add_argument("--timeout", type=int, default=20, help="Timeout (s) para carregar/esperar")
    p.add_argument("--wait", type=int, default=1500, help="Espera adicional (ms) após o seletor aparecer")
    p.add_argument("--geckodriver-log", default="/tmp/geckodriver-smoke.log", help="Log do geckodriver")
    p.add_argument("--width", type=int, default=1366, help="Largura da janela (px)")
    p.add_argument("--height", type=int, default=768, help="Altura da janela (px)")
    args = p.parse_args()

    out = {
        "url_requested": args.url,
        "selector": args.selector,
        "screenshot": args.screenshot,
        "ok": False,
    }

    console_entries: list = []
    lock = threading.Lock()
    driver = None
    try:
        from selenium.webdriver.support.ui import WebDriverWait
        from selenium.webdriver.common.by import By
        from selenium.webdriver.support import expected_conditions as EC
    except Exception as exc:
        print(json.dumps({**out, "fatal": f"selenium não importável: {exc}"}, ensure_ascii=False, indent=2))
        return 2

    try:
        driver = build_driver(args.geckodriver_log, args.timeout, args.width, args.height)
        out["browser_name"] = driver.capabilities.get("browserName")
        out["browser_version"] = driver.capabilities.get("browserVersion")
        out["bidi_enabled"] = bool(driver.capabilities.get("webSocketUrl"))
    except Exception as exc:
        print(json.dumps({**out, "fatal": f"falha ao iniciar o Firefox: {exc}"}, ensure_ascii=False, indent=2))
        return 3

    try:
        # Assina o console ANTES de navegar, para capturar erros iniciais da página.
        capture_ok = start_console_capture(driver, console_entries, lock)
        out["console_capture_started"] = capture_ok

        t0 = time.time()
        try:
            driver.get(args.url)
            out["loaded"] = True
        except Exception as exc:
            out["loaded"] = False
            out["load_error"] = str(exc)

        selector_found = False
        found_text = None
        if args.selector:
            try:
                el = WebDriverWait(driver, max(2, args.timeout)).until(
                    EC.presence_of_element_located((By.CSS_SELECTOR, args.selector))
                )
                selector_found = True
                try:
                    found_text = (el.text or "").strip()[:500]
                except Exception:
                    found_text = None
            except Exception as exc:
                out["selector_error"] = str(exc)

        if selector_found and args.wait > 0:
            time.sleep(args.wait / 1000.0)

        out["selector_found"] = selector_found
        if found_text is not None:
            out["selector_text"] = found_text

        # Pequena espera para eventos de console chegarem via BiDi.
        time.sleep(0.5)

        shot = driver.save_screenshot(args.screenshot)
        out["screenshot_saved"] = bool(shot) and os.path.isfile(args.screenshot)
        out["screenshot_bytes"] = os.path.getsize(args.screenshot) if os.path.isfile(args.screenshot) else 0

        out.update(high_level_texts(driver))

        with lock:
            entries = list(console_entries)

        real = [e for e in entries if "_bidi_error" not in e and "_parse_error" not in e]
        console_errors = [
            e for e in real
            if str(e.get("level", "")).lower() in ("error", "severe")
            or str(e.get("type", "")).lower() in ("javascript", "error")
        ]
        out["console_all_count"] = len(real)
        out["console_errors"] = console_errors
        out["console_all"] = real

        notes = [e for e in entries if "_bidi_error" in e or "_parse_error" in e]
        if notes:
            out["console_capture_notes"] = notes

        out["elapsed_seconds"] = round(time.time() - t0, 2)
        out["ok"] = bool(capture_ok and out.get("loaded") and selector_found and out.get("screenshot_saved"))

    except Exception as exc:
        out["fatal"] = f"erro durante o teste: {exc}"
    finally:
        if driver is not None:
            try:
                driver.quit()
            except Exception:
                pass

    print(json.dumps(out, ensure_ascii=False, indent=2))
    return 0 if out.get("ok") else 1


if __name__ == "__main__":
    sys.exit(main())
