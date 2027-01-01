# Publicar uma nova versão

Cada versão do DevMind tem três peças no GitHub:

- uma **tag** (`v1.2.0`, por exemplo) no commit da versão;
- uma **release** com o APK anexado e o resumo das alterações;
- o branch **downloads**, que guarda os APKs de todas as versões e o `SHA256SUMS`.

As versões anteriores nunca são apagadas nem sobrescritas. O script falha se a tag ou a release já existir.

## Antes de publicar

1. A versão fica em dois lugares e precisa estar igual nos dois:
   - `package.json` → `"version"`;
   - `android/AndroidManifest.xml` → `android:versionName` e `android:versionCode` (o código sobe a cada versão, nunca repete).
2. Atualize o `README.md` (a linha `Baixar APK`) e a captura do `docs/apresentar.py` quando a versão mudar.
3. Faça o commit e o push em `main`.
4. Tenha o toolchain pronto: Node 24, Python 3.12, Java 21, SDK Android com platform 35 e build-tools 35.0.0, e o ECJ em `$ANDROID_HOME/ecj.jar` (veja `docs/GUIA.md`).

## Publicar

Primeiro veja o plano, sem publicar nada:

    scripts/publish-release.sh

O script mostra a versão lida dos arquivos, o APK, o SHA-256, os commits desde a versão anterior e o que será feito. Ele só publica com autorização explícita, passada como `--apply`:

    scripts/publish-release.sh --apply

Para usar um APK já compilado, sem recompilar:

    scripts/publish-release.sh --apk ../DevMind.apk --apply

## O que o script faz

1. Compila a interface (`npm run build`) e o APK (`python3 android/build.py`), quando não recebe `--apk`.
2. Confere o APK e calcula o SHA-256.
3. Recusa a publicação se a tag ou a release já existirem.
4. Cria a tag anotada e envia para o GitHub.
5. Cria a release com o APK anexado. O resumo traz o link de download, o SHA-256 e a lista de commits desde a versão anterior.
6. Atualiza o branch `downloads`: copia o APK e acrescenta a linha no `SHA256SUMS`, sem remover as linhas antigas.
7. Atualiza o link de download do `README.md` para a release nova.

No fim, o script imprime o link da release e o link direto do APK.

## Depois de publicar

- Confira a release no navegador e baixe o APK pelo link.
- Envie o APK para um aparelho Android e instale sobre a versão anterior: o progresso deve ser preservado, porque a assinatura é a mesma. Guarde a pasta `~/.devmind` (chave de assinatura); sem ela, uma compilação nova não atualiza a instalação existente.
- Teste os arquivos internos do APK com `APK_ASSETS=<pasta extraída> node mobile.mjs`, como descrito no `docs/GUIA.md`.

## Chaves e segurança

A chave de assinatura fica em `~/.devmind/app.p12` com senha em `~/.devmind/password`. Ela não vai para o repositório (está no `.gitignore`). Faça backup dela em local seguro: perdê-la impede atualizar instalações existentes.
