"""Check the signed package against the compiled app. Run after android/build.py."""
from pathlib import Path
from zipfile import ZipFile
import re
import sys

root = Path(__file__).resolve().parents[1]
dist = root / "dist"
with ZipFile(sys.argv[1]) as apk:
    assert apk.testzip() is None
    paths = {str(p.relative_to(dist)) for p in dist.rglob("*") if p.is_file()}
    assert paths == {p[7:] for p in apk.namelist() if p.startswith("assets/")}
    for path in paths:
        assert apk.read("assets/" + path) == (dist / path).read_bytes(), path
    scripts = b"".join(apk.read("assets/" + p) for p in paths if p.endswith(".js"))
    for n in range(1,401):
        assert f"DM-{n:03d}".encode() in scripts
    for name in apk.namelist():
        assert not name.endswith((".env", ".p12", ".jks", ".pdf", ".sql"))
        content = apk.read(name)
        assert not re.search(rb"sb_secret_[A-Za-z0-9_-]+|BEGIN (?:RSA )?PRIVATE KEY|postgres(?:ql)?://[^/\s]+:[^/\s]+@|SUPABASE_SERVICE_ROLE_KEY|test-anon|127\.0\.0\.1:58888|eyJ[\w-]{15,}\.[\w-]{12,}\.[\w-]{15,}", content), name
    print(len(paths), "recursos conferidos, 400 UIDs e nenhum padrão de segredo detectado")
