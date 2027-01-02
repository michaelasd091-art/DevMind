package br.dev.mind.estudos;

import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.os.Build;
import android.webkit.*;
import android.view.WindowInsets;
import android.widget.FrameLayout;
import java.io.InputStream;
import java.io.IOException;
import java.util.Collections;

public final class MainActivity extends Activity {
    private static final String CLOUD = "__SUPABASE_HOST__";
    private String pendingBackup;
    private WebView web;
    private ValueCallback<Uri[]> picker;
    private static final String HOST = "appassets.androidplatform.net";
    private FrameLayout frame;
    private boolean imeVisible;

    private static String mime(String path) {
        if (path.endsWith(".js")) return "application/javascript";
        if (path.endsWith(".css")) return "text/css";
        if (path.endsWith(".html")) return "text/html";
        if (path.endsWith(".wasm")) return "application/wasm";
        if (path.endsWith(".json")) return "application/json";
        if (path.endsWith(".png")) return "image/png";
        if (path.endsWith(".woff2")) return "font/woff2";
        return "application/octet-stream";
    }

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        // Barra de status/edge-to-edge: no Android 15+ (API 35) a janela desenha atrás das barras do
        // sistema por padrão; garantimos isso aqui e o listener de insets abaixo (API 30+) aplica a área
        // segura (barras + notch + teclado) ao container, cobrindo Android 11 a 15.
        if (Build.VERSION.SDK_INT >= 30) getWindow().setDecorFitsSystemWindows(false);

        web = new WebView(this);
        web.setBackgroundColor(0xff101015);
        // Encosta a área clicável do WebView no conteúdo visível (não deixa a barra de padding interceptar toques).
        frame = new FrameLayout(this);
        frame.addView(web, new FrameLayout.LayoutParams(
                FrameLayout.LayoutParams.MATCH_PARENT, FrameLayout.LayoutParams.MATCH_PARENT));
        setContentView(frame);
        if (Build.VERSION.SDK_INT >= 30) {
            frame.setOnApplyWindowInsetsListener((v, insets) -> onInsets(insets));
        }
        WebSettings settings = web.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setBlockNetworkLoads(CLOUD.isEmpty());
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        // Recursos são servidos do próprio APK (sem cache): cache do WebView desligado economiza memória/disco
        // e evita serviar tela velha depois de atualizar o app.
        settings.setCacheMode(WebSettings.LOAD_NO_CACHE);
        settings.setSupportZoom(false);
        settings.setBuiltInZoomControls(false);
        settings.setDisplayZoomControls(false);
        settings.setTextZoom(100);
        settings.setSupportMultipleWindows(false);
        web.setVerticalScrollBarEnabled(true);
        if (Build.VERSION.SDK_INT >= 26) settings.setSafeBrowsingEnabled(true);
        // Offline/memória: em economia de dados ou conexão lenta o app continua utilizável (recursos são locais).
        android.webkit.CookieManager.getInstance().setAcceptThirdPartyCookies(web, false);
        web.setWebViewClient(new WebViewClient() {
            @Override public void onPageFinished(WebView view, String url) {
                injectViewport();

            }
            @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest req) {
                Uri uri = req.getUrl();
                return !HOST.equals(uri.getHost()) || !"https".equals(uri.getScheme())
                       || !"/index.html".equals(uri.getPath());
            }
            @Override public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest req) {
                Uri uri = req.getUrl();
                String path = uri.getPath();
                if (!CLOUD.isEmpty() && CLOUD.equals(uri.getHost()) && "https".equals(uri.getScheme()) &&
                        !req.isForMainFrame() && uri.getUserInfo()==null && uri.getPort()==-1 && path!=null &&
                        (path.matches("/auth/v1/(signup|token|logout|verify|recover|resend|user)") || path.equals("/rest/v1/rpc/study_sync")
                        || path.equals("/functions/v1/delete-account"))) return null;
                if (HOST.equals(uri.getHost()) && "https".equals(uri.getScheme()) &&
                        path != null && path.startsWith("/") && !path.contains("..")) {
                    try {
                        InputStream stream = getAssets().open(path.substring(1));
                        return new WebResourceResponse(mime(path), null, 200, "OK",
                            Collections.singletonMap("Cache-Control","no-store"), stream);
                    } catch (IOException ignored) {}
                }
                return new WebResourceResponse("text/plain","UTF-8",404,"Missing",null,null);
            }
        });
        web.setWebChromeClient(new WebChromeClient() {
            @Override public boolean onJsPrompt(WebView view, String url, String message, String text, JsPromptResult result) {
                if ("devmind-backup".equals(message) && url!=null && ("https://"+HOST+"/index.html").equals(url.split("#",2)[0]) &&
                    text!=null && text.length()<=12000000 && text.getBytes(java.nio.charset.StandardCharsets.UTF_8).length<=12000000 && pendingBackup==null) {
                    pendingBackup=text;
                    try {
                        startActivityForResult(new Intent(Intent.ACTION_CREATE_DOCUMENT)
                            .addCategory(Intent.CATEGORY_OPENABLE).setType("application/json")
                            .putExtra(Intent.EXTRA_TITLE,"DevMind-backup.json"),18);
                        result.confirm("ok");
                        return true;
                    } catch(android.content.ActivityNotFoundException e) { pendingBackup=null; }
                }
                result.cancel();return true;
            }
            @Override public boolean onShowFileChooser(WebView view, ValueCallback<Uri[]> callback,
                                                       FileChooserParams params) {
                if (picker != null) picker.onReceiveValue(null);
                picker = callback;
                Intent choose = new Intent(Intent.ACTION_OPEN_DOCUMENT)
                    .addCategory(Intent.CATEGORY_OPENABLE).setType("*/*");
                try {
                    startActivityForResult(choose, 17);
                } catch (android.content.ActivityNotFoundException e) {
                    picker.onReceiveValue(null);
                    picker = null;
                }
                return true;
            }
        });
        web.loadUrl("https://" + HOST + "/index.html");
    }

    private int padBottom;

    /**
     * Layout do WebView conforme a API:
     *  - Android 11+ (30): recebe insets de barras + teclado; a margem inferior = teclado - barras,
     *    então o WebView encolhe até a borda do teclado e o campo em edição continua visível.
     *  - Android 10 e anteriores: a janela volta a "fit" nas barras e o SO redimensiona com adjustResize;
     *    nada a fazer aqui.
     */
    private void applyInsets(android.graphics.Insets bars, int imeBottom) {
        frame.setPadding(bars.left, bars.top, bars.right, bars.bottom);
        int extra = Math.max(0, imeBottom - bars.bottom);
        if (extra != padBottom) {
            padBottom = extra;
            FrameLayout.LayoutParams lp = (FrameLayout.LayoutParams) web.getLayoutParams();
            lp.bottomMargin = extra;
            web.setLayoutParams(lp);
        }
    }

    /** Callback de insets (frame sempre recebe insets do sistema apenas na API 30+). */
    private WindowInsets onInsets(WindowInsets insets) {
        android.graphics.Insets bars = insets.getInsets(WindowInsets.Type.systemBars()
                | WindowInsets.Type.displayCutout());
        android.graphics.Insets ime = insets.getInsets(WindowInsets.Type.ime());
        imeVisible = insets.isVisible(WindowInsets.Type.ime());
        applyInsets(bars, ime.bottom);
        return WindowInsets.CONSUMED;
    }

    /** WebView antigo do Android 9 pode ignorar viewport-fit=cover; injeta uma vez ao carregar. */
    private void injectViewport() {
        web.evaluateJavascript("(function(){var m=document.querySelector('meta[name=viewport]');" +
            "if(m&&m.content.indexOf('viewport-fit=cover')<0)m.content+=',viewport-fit=cover" +
            "';document.documentElement.classList.add('android-native');})()", null);
    }

    private void handleBack() {
        if (imeVisible) { web.clearFocus(); hideKeyboard(); return; }
        // Avisa a página (menu aberto, modo imersivo, modal) antes de navegar/sair.
        web.evaluateJavascript("(function(){var e=new CustomEvent('devmind-back',{cancelable:true});" +
            "window.dispatchEvent(e);return e.defaultPrevented?'handled':'';})()", r -> {
            if (r != null && r.contains("handled")) return;
            if (web.canGoBack()) web.goBack(); else moveTaskToBack(true);
        });
    }

    private void hideKeyboard() {
        android.view.inputmethod.InputMethodManager imm =
                (android.view.inputmethod.InputMethodManager) getSystemService(INPUT_METHOD_SERVICE);
        if (imm != null) imm.hideSoftInputFromWindow(web.getWindowToken(), 0);
    }

    @Override protected void onActivityResult(int request, int result, Intent data) {
        super.onActivityResult(request, result, data);
        if (request == 18 && pendingBackup != null) {
            String text=pendingBackup;pendingBackup=null;
            if (result==RESULT_OK && data!=null && data.getData()!=null && "content".equals(data.getData().getScheme())) {
                try(java.io.OutputStream stream=getContentResolver().openOutputStream(data.getData(),"wt")) {
                    if(stream==null) throw new IOException();
                    stream.write(text.getBytes(java.nio.charset.StandardCharsets.UTF_8));
                } catch(IOException | SecurityException e) {
                    android.widget.Toast.makeText(this,"Não foi possível salvar o backup.",android.widget.Toast.LENGTH_LONG).show();
                }
            }
        }
        if (request == 17 && picker != null) {
            Uri uri = result == RESULT_OK && data != null ? data.getData() : null;
            picker.onReceiveValue(uri != null && "content".equals(uri.getScheme()) ?
                    new Uri[]{uri} : null);
            picker = null;
        }
    }
    @Override public void onBackPressed() {
        handleBack();
    }
    @Override protected void onPause() {
        web.onPause();
        web.pauseTimers(); // evita timers/animações em segundo plano (bateria e memoria)
        super.onPause();
    }
    @Override protected void onResume() {
        super.onResume();
        web.resumeTimers();
        web.onResume();
    }
    @Override public void onConfigurationChanged(android.content.res.Configuration config) {
        super.onConfigurationChanged(config);
    }
    @Override protected void onSaveInstanceState(Bundle out) {
        super.onSaveInstanceState(out);
        if (web != null) web.saveState(out);
    }
    @Override protected void onRestoreInstanceState(Bundle state) {
        super.onRestoreInstanceState(state);
        if (web != null) web.restoreState(state);
    }

    @Override protected void onDestroy() {
        if (picker != null) { picker.onReceiveValue(null); picker = null; }
        if (web != null) { web.stopLoading(); web.setWebChromeClient(null); }
        web.destroy();
        super.onDestroy();
    }
}
