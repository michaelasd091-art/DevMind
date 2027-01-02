"""Build a self-contained APK using Android 35 build tools and ECJ."""
import os, re
from pathlib import Path
from subprocess import run
from zipfile import ZipFile, ZIP_DEFLATED
from tempfile import TemporaryDirectory
import secrets

root = Path(__file__).resolve().parents[1]
os.chdir(root)
sdk = Path(os.getenv("ANDROID_HOME",root.parent/"scratch/sdk")).resolve()
tools = Path(os.getenv("BUILD_TOOLS",sdk/"android-15"))
platform = Path(os.getenv("ANDROID_JAR",sdk/"android-35/android.jar"))
apk = root.parent/os.getenv("DEVMIND_APK","DevMind.apk")
keys = Path(os.getenv("DEVMIND_KEYS",Path.home()/".devmind"))
keys.mkdir(mode=0o700,parents=True,exist_ok=True)
store = keys/"app.p12"
pw = keys/"password"
def cmd(*args):
    run([str(a) for a in args], check=True)

# Keep the Java allowlist and the public browser client in the same mode.
endpoint=os.getenv("VITE_SUPABASE_URL","")
public_key=os.getenv("VITE_SUPABASE_PUBLISHABLE_KEY","")
if endpoint or public_key:
    if not re.fullmatch(r"https://[a-z0-9-]+\.supabase\.co",endpoint) or not re.fullmatch(r"sb_publishable_[a-zA-Z0-9_-]+",public_key):
        raise ValueError("Informe a URL HTTPS e a chave pública do mesmo projeto.")
os.environ.update(VITE_SUPABASE_URL=endpoint,VITE_SUPABASE_PUBLISHABLE_KEY=public_key)
cmd("npm","run","build")
with TemporaryDirectory() as temp:
    tmp=Path(temp)
    res=tmp/"res.zip"
    raw=tmp/"raw.apk"
    dex=tmp/"dex"
    dex.mkdir()
    cmd(tools/"aapt2","compile","--dir","android/res","-o",res)
    manifest=tmp/"AndroidManifest.xml"
    xml=Path("android/AndroidManifest.xml").read_text()
    if not os.getenv("VITE_SUPABASE_URL"):
        xml=xml.replace('<uses-permission android:name="android.permission.INTERNET"/>','')
    manifest.write_text(xml)
    cmd(tools/"aapt2","link","-o",raw,"--manifest",manifest,
        "-I",platform,"--min-sdk-version","28","--target-sdk-version","35",res)
    host=endpoint.removeprefix("https://")
    activity=tmp/"MainActivity.java"
    activity.write_text(Path("android/MainActivity.java").read_text().replace("__SUPABASE_HOST__",host))
    cmd("java","-jar",sdk/"ecj.jar","-1.8","-proc:none","-bootclasspath",str(platform)+os.pathsep+str(tools/"core-lambda-stubs.jar"),
        "-d",tmp,activity)
    cmd(tools/"d8","--lib",platform,"--min-api","28","--output",dex,*tmp.rglob("*.class"))
    with ZipFile(raw,"a",compression=ZIP_DEFLATED) as out:
        out.write(dex/"classes.dex","classes.dex")
        for file in Path("dist").rglob("*"):
            if file.is_file():
                out.write(file,"assets/"+str(file.relative_to("dist")))
    cmd(tools/"zipalign","-f","4",raw,tmp/"aligned.apk")
    if not store.exists():
        pw.write_text(secrets.token_urlsafe(32))
        pw.chmod(0o600)
        cmd("keytool","-genkeypair","-alias","devmind","-keystore",store,"-storepass:file",pw,
            "-keyalg","RSA","-keysize","3072","-validity","10000","-dname","CN=DevMind")
    cmd(tools/"apksigner","sign","--ks",store,"--ks-pass","file:"+str(pw),"--out",apk,tmp/"aligned.apk")
    cmd(tools/"apksigner","verify","--verbose",apk)
    cmd(tools/"zipalign","-c","4",apk)
