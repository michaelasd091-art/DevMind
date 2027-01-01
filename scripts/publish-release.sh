#!/usr/bin/env bash
# Publica uma nova versão do DevMind no GitHub (release + branch downloads).
#
# Uso:
#   scripts/publish-release.sh                    -> mostra o plano e PEDE AUTORIZAÇÃO
#   scripts/publish-release.sh --apply            -> executa o plano aprovado
#   scripts/publish-release.sh --apk <caminho>    -> usa um APK já compilado
#
# O script NUNCA publica sem --apply. Ele compila o aplicativo, valida o APK,
# cria a tag, cria a release com o APK anexado, atualiza o branch downloads
# (APK + SHA256SUMS) e o link de download do README, sempre preservando as
# versões anteriores.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

APPLY=0
APK=""
while [ $# -gt 0 ]; do
  case "$1" in
    --apply) APPLY=1 ;;
    --apk) APK="${2:-}"; shift ;;
    *) echo "Argumento desconhecido: $1" >&2; exit 2 ;;
  esac
  shift
done

# --- 1. Versão -------------------------------------------------------------
VERSION="$(sed -n 's/.*"version": *"\([^"]*\)".*/\1/p' package.json | head -1)"
[ -n "$VERSION" ] || { echo "Não foi possível ler a versão em package.json" >&2; exit 1; }
TAG="v$VERSION"
MANIFEST="android/AndroidManifest.xml"
VERSION_NAME="$(sed -n 's/.*android:versionName="\([^"]*\)".*/\1/p' "$MANIFEST")"
VERSION_CODE="$(sed -n 's/.*android:versionCode="\([^"]*\)".*/\1/p' "$MANIFEST")"
echo "Aplicativo: $VERSION (Android versionName=$VERSION_NAME, versionCode=$VERSION_CODE)"
if [ "$VERSION" != "$VERSION_NAME" ]; then
  echo "Aviso: package.json ($VERSION) e AndroidManifest ($VERSION_NAME) diferem." >&2
fi

REPO_URL="$(git remote get-url origin)"
REPO="$(printf '%s' "$REPO_URL" | sed 's#.*github.com[:/]##; s#\.git$##')"

# --- 2. Compilação ---------------------------------------------------------
APK_NAME="DevMind-$VERSION.apk"
if [ -z "$APK" ]; then
  echo "Compilando o aplicativo..."
  if [ -x node_modules/.bin/vite ]; then
    npm run build
  else
    npm ci
    npm run build
  fi
  python3 android/build.py
  APK="$ROOT/../DevMind.apk"
fi
[ -f "$APK" ] || { echo "APK não encontrado: $APK" >&2; exit 1; }
echo "APK: $APK ($(stat -c '%s' "$APK") bytes)"
SHA="$(sha256sum "$APK" | cut -d' ' -f1)"
echo "SHA-256: $SHA"

# --- 3. Verificações de release --------------------------------------------
if git rev-parse -q --verify "refs/tags/$TAG" >/dev/null; then
  echo "A tag $TAG já existe. Nada a publicar." >&2
  exit 1
fi
if gh release view "$TAG" -R "$REPO" >/dev/null 2>&1; then
  echo "A release $TAG já existe. Nada a publicar." >&2
  exit 1
fi

PREV_TAG="$(git describe --tags --abbrev=0 2>/dev/null || true)"
echo "Alterações desde a última versão${PREV_TAG:+ ($PREV_TAG)}:"
if [ -n "$PREV_TAG" ]; then
  git log --oneline "$PREV_TAG"..HEAD
else
  git log --oneline -n 5
fi

if [ "$APPLY" -ne 1 ]; then
  echo
  echo "Plano (use --apply para publicar):"
  echo "  - tag $TAG no commit atual ($(git rev-parse --short HEAD))"
  echo "  - release $TAG com $APK_NAME anexado"
  echo "  - branch downloads: $APK_NAME + SHA256SUMS atualizado"
  echo "  - README.md aponta para a release $TAG"
  exit 0
fi

# --- 4. Tag, release e anexo ----------------------------------------------
git tag -a "$TAG" -m "DevMind $VERSION"
git push origin "$TAG"

NOTES="$(mktemp)"
{
  echo "**Baixar:** https://github.com/$REPO/releases/download/$TAG/$APK_NAME"
  echo
  echo "SHA-256 do APK: \`$SHA\`"
  echo
  echo "### O que mudou"
  echo
  if [ -n "$PREV_TAG" ]; then
    git log --pretty='- %s' "$PREV_TAG"..HEAD
  else
    git log --pretty='- %s' -n 5
  fi
} > "$NOTES"
echo
echo "--- Resumo das alterações ---"
cat "$NOTES"

gh release create "$TAG" "$APK" \
  -R "$REPO" \
  -t "DevMind $VERSION" \
  -F "$NOTES"
rm -f "$NOTES"

# --- 5. Branch downloads ---------------------------------------------------
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT
git clone --quiet --depth 1 --branch downloads "$REPO_URL" "$TMP/downloads"
cp "$APK" "$TMP/downloads/$APK_NAME"
(
  cd "$TMP/downloads"
  [ -f SHA256SUMS ] || : > SHA256SUMS
  grep -v "  $APK_NAME\$" SHA256SUMS > SHA256SUMS.new || true
  echo "$SHA  $APK_NAME" >> SHA256SUMS.new
  mv SHA256SUMS.new SHA256SUMS
  git add "$APK_NAME" SHA256SUMS
  git commit -m "Disponibilizar $APK_NAME e soma de verificação"
  git push origin downloads
)

# --- 6. README: link de download -------------------------------------------
if grep -q 'releases/download/v\|raw/downloads/DevMind' README.md 2>/dev/null; then
  sed -i "s#https://github.com/[^)]*/releases/download/v[0-9.]*/DevMind-[0-9.]*\.apk#https://github.com/$REPO/releases/download/$TAG/$APK_NAME#g; s#https://github.com/[^)]*/raw/downloads/DevMind-[0-9.]*\.apk#https://github.com/$REPO/releases/download/$TAG/$APK_NAME#g; s#Baixar APK [0-9.]*#Baixar APK $VERSION#" README.md
  if ! git diff --quiet -- README.md; then
    git add README.md
    git commit -m "README: apontar download para a release $TAG"
    git push origin HEAD
  fi
fi

echo
echo "Release $TAG publicada: https://github.com/$REPO/releases/tag/$TAG"
echo "Download: https://github.com/$REPO/releases/download/$TAG/$APK_NAME"
