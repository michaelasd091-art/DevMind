# Guia de recuperação — estado da sessão

Se a sessão cair ou a máquina reiniciar, siga isto para continuar exatamente de onde parou.

## 1. Conferir o repositório

```bash
cd /root/DevMind
git status
git log --oneline -3
```

O trabalho da 2.0 vive na branch `feat/devmind-2.0`. `main` deve permanecer em `ab0eb25`
(1.2.0) até revisão. Nunca usar `--force` em `main` nem no branch `downloads`.

## 2. Subir o servidor local

```bash
cd /root/DevMind
npx vite --port 3000 --strictPort --host 127.0.0.1
```

Conferir: `curl -s -o /dev/null -w '%{http_code}\n' http://127.0.0.1:3000/` deve dar `200`.

## 3. Testes

- Python: `python3 -m unittest test_python` (não depende de navegador).
- Navegador: `npm test`, `npm run test:ide`, `node mobile.mjs` — exigem Chromium funcional.
  Se falharem com `Target page, context or browser has been closed` ou saída 133, leia
  `docs/SESSION_STATE.md` → "Bloqueio atual" antes de gastar tempo de novo com isso.

## 4. Retomar a fila

Leia `docs/TASK_QUEUE.md`, pegue o primeiro `[ ]` de prioridade mais alta e marque `[~]`
enquanto trabalha. Atualize `docs/SESSION_STATE.md` ao fim de cada bloco de tarefas.

## 5. Build Android (quando houver autorização e SDK)

- SDK em `/root/android-sdk` (build-tools 35.0.0, platforms android-33/35).
- Chave de assinatura em `/root/.devmind` (fora do repositório, nunca commitar).
- `python3 android/build.py` gera o APK.
