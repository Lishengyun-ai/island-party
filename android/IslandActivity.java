package io.github.lishengyunai.islandparty;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.view.View;
import android.webkit.*;
import android.widget.Toast;
import java.io.*;
import java.nio.charset.StandardCharsets;
import java.util.Collections;
import java.util.HashMap;
import java.util.Map;

public final class IslandActivity extends Activity {
    // 与游戏公开站点保持相同来源，联机服务沿用原来的来源检查。
    private static final String ROOT = "https://lishengyun-ai.github.io/island-party/";
    private static final String GAME = ROOT + "index.html";
    private static final int IMPORT = 1, EXPORT = 2;
    private WebView game;
    private ValueCallback<Uri[]> chooser;
    private byte[] saveData;

    @Override protected void onCreate(Bundle state) {
        super.onCreate(state);
        game = new WebView(this);
        game.setBackgroundColor(0xff139eea);
        WebSettings settings = game.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        settings.setCacheMode(WebSettings.LOAD_NO_CACHE);
        game.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest req) {
                return !GAME.equals(req.getUrl().toString());
            }
            @Override public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest req) {
                String url = req.getUrl().toString();
                if ("GET".equals(req.getMethod()) && url.startsWith(ROOT)) {
                    String name = url.substring(ROOT.length());
                    if (name.matches("[a-zA-Z0-9_-]+[.](html|css|js|png)")) {
                        try {
                            String mime = name.endsWith(".js") ? "application/javascript" :
                                name.endsWith(".css") ? "text/css" : name.endsWith(".png") ? "image/png" : "text/html";
                            Map<String,String> headers = new HashMap<>();
                            headers.put("Cache-Control", "no-store");
                            headers.put("Content-Security-Policy",
                                "default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; " +
                                "img-src 'self' data:; connect-src wss://island-party-live.onrender.com; " +
                                "base-uri 'none'; form-action 'none'; frame-src 'none'");
                            return new WebResourceResponse(mime, mime.equals("image/png") ? null : "UTF-8",
                                200, "OK", headers, getAssets().open(name));
                        } catch (IOException ignored) { }
                    }
                }
                return new WebResourceResponse("text/plain", "UTF-8", 404, "Not Found",
                    Collections.emptyMap(), new ByteArrayInputStream(new byte[0]));
            }
        });
        game.setWebChromeClient(new WebChromeClient() {
            @Override public boolean onJsPrompt(WebView view, String url, String action, String value, JsPromptResult result) {
                result.cancel();
                if (!GAME.equals(url)) return true;
                try {
                    if ("island.share".equals(action)) {
                        Intent share = new Intent(Intent.ACTION_SEND).setType("text/plain");
                        share.putExtra(Intent.EXTRA_TEXT, "团团星球 · 一起来星球，快乐滚不停！\n" + ROOT);
                        startActivity(Intent.createChooser(share, "分享游戏"));
                    } else if ("island.export".equals(action) && value != null && value.length() <= 50000) {
                        saveData = value.getBytes(StandardCharsets.UTF_8);
                        startActivityForResult(new Intent(Intent.ACTION_CREATE_DOCUMENT)
                            .addCategory(Intent.CATEGORY_OPENABLE).setType("application/json")
                            .putExtra(Intent.EXTRA_TITLE, "团团星球-存档.json"), EXPORT);
                    }
                } catch (ActivityNotFoundException e) {
                    saveData = null;
                    notice("当前设备无法打开系统选择器");
                }
                return true;
            }
            @Override public boolean onShowFileChooser(WebView view, ValueCallback<Uri[]> callback, FileChooserParams params) {
                if (!GAME.equals(view.getUrl()) || chooser != null) return false;
                chooser = callback;
                try {
                    startActivityForResult(new Intent(Intent.ACTION_OPEN_DOCUMENT)
                        .addCategory(Intent.CATEGORY_OPENABLE).setType("*/*"), IMPORT);
                } catch (ActivityNotFoundException e) {
                    chooser = null;
                    callback.onReceiveValue(null);
                    notice("请选择支持文件导入的系统文件管理器");
                }
                return true;
            }
        });
        setContentView(game);
        game.loadUrl(GAME);
    }

    private void notice(String message) {
        runOnUiThread(() -> Toast.makeText(this, message, Toast.LENGTH_SHORT).show());
    }
    @Override protected void onActivityResult(int code, int status, Intent intent) {
        super.onActivityResult(code, status, intent);
        Uri uri = status == RESULT_OK && intent != null ? intent.getData() : null;
        boolean usable = uri != null && "content".equals(uri.getScheme());
        if (code == IMPORT && chooser != null) {
            chooser.onReceiveValue(usable ? new Uri[]{uri} : null);
            chooser = null;
        } else if (code == EXPORT) {
            byte[] data = saveData;
            saveData = null;
            if (!usable) return;
            if (data == null) { notice("请重新导出存档"); return; }
            new Thread(() -> {
                try (OutputStream out = getContentResolver().openOutputStream(uri, "wt")) {
                    if (out == null) throw new IOException();
                    out.write(data);
                } catch (Exception e) { notice("导出失败，请重新选择保存位置"); return; }
                notice("存档已保存");
            }).start();
        }
    }
    @Override public void onWindowFocusChanged(boolean focus) {
        super.onWindowFocusChanged(focus);
        if (focus) getWindow().getDecorView().setSystemUiVisibility(
            View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY);
    }
    @Override public void onBackPressed() {
        game.evaluateJavascript("window.islandBack ? window.islandBack() : false", value -> {
            if (!"true".equals(value)) finish();
        });
    }
    @Override protected void onPause() {
        game.evaluateJavascript("window.islandPause && window.islandPause()", null);
        game.onPause();
        super.onPause();
    }
    @Override protected void onResume() {
        super.onResume();
        game.onResume();
    }
    @Override protected void onDestroy() {
        if (chooser != null) chooser.onReceiveValue(null);
        game.destroy();
        super.onDestroy();
    }
}
