package br.dev.mind.estudos;

import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.os.Build;
import android.webkit.*;
import android.view.WindowInsets;
import java.io.InputStream;
import java.io.IOException;
import java.util.Collections;

public final class MainActivity extends Activity {
    private static final String CLOUD = "__SUPABASE_HOST__";
    private String pendingBackup;
    private WebView web;
    private ValueCallback<Uri[]> picker;
    private static final String HOST = "appassets.androidplatform.net";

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
        web = new WebView(this);
        web.setBackgroundColor(0xff101015);
        android.widget.FrameLayout frame = new android.widget.FrameLayout(this);
        frame.addView(web);
        setContentView(frame);
        if (Build.VERSION.SDK_INT >= 35) {
            frame.setOnApplyWindowInsetsListener((v,insets) -> {
                android.graphics.Insets edges = insets.getInsets(WindowInsets.Type.systemBars()
                        | WindowInsets.Type.displayCutout() | WindowInsets.Type.ime());
                v.setPadding(edges.left,edges.top,edges.right,edges.bottom);
                return WindowInsets.CONSUMED;
            });
        }
        WebSettings settings = web.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setBlockNetworkLoads(CLOUD.isEmpty());
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        android.webkit.CookieManager.getInstance().setAcceptThirdPartyCookies(web, false);
        web.setWebViewClient(new WebViewClient() {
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
                        (path.startsWith("/auth/v1/") || path.equals("/rest/v1/rpc/study_sync")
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
                if ("devmind-backup".equals(message) && url.startsWith("https://"+HOST+"/index.html") &&
                    text!=null && text.length()<12000000 && pendingBackup==null) {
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
        if (web.canGoBack()) web.goBack();
        else moveTaskToBack(true);
    }
    @Override protected void onPause() {
        web.onPause();
        super.onPause();
    }
    @Override protected void onResume() {
        super.onResume();
        web.onResume();
    }
    @Override protected void onDestroy() {
        if (picker != null) picker.onReceiveValue(null);
        web.destroy();
        super.onDestroy();
    }
}
