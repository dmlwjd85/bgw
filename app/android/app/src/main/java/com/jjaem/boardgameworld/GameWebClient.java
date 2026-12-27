package com.jjaem.boardgameworld;

import android.graphics.Bitmap;
import android.net.Uri;
import android.webkit.MimeTypeMap;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebView;
import com.getcapacitor.Bridge;
import com.getcapacitor.BridgeWebViewClient;

import java.io.ByteArrayInputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.util.Collections;
import java.util.HashSet;
import java.util.Set;

/** Keep Capacitor's localhost origin and storage. Never redirect the WebView to an update server. */
final class GameWebClient extends BridgeWebViewClient {
    private final Bridge bridge;
    private final GameUpdates updates;
    private final Set<String> failed = Collections.synchronizedSet(new HashSet<>());
    private volatile GamePacks.Pack playing;
    private int navigation;

    GameWebClient(Bridge bridge, GameUpdates updates) {
        super(bridge);
        this.bridge = bridge;
        this.updates = updates;
    }

    private static String localPath(Uri url) {
        String path = url.getPath();
        if (!"https".equals(url.getScheme()) || !"localhost".equals(url.getAuthority()) || path == null || !path.startsWith("/")) return "";
        return path.substring(1);
    }

    @Override public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
        String path = localPath(request.getUrl());
        if (request.isForMainFrame()) {
            GamePacks.Pack next = updates.snapshot(path);
            playing = next != null && !failed.contains(next.revision) ? next : null;
        }
        GamePacks.Pack pack = playing;
        File replacement = pack == null ? null : pack.replacements.get(path);
        if (replacement == null || !"GET".equals(request.getMethod())) return super.shouldInterceptRequest(view, request);
        String ext = path.substring(path.lastIndexOf('.') + 1);
        String type = switch (ext) {
            case "js" -> "application/javascript";
            case "css" -> "text/css";
            case "html" -> "text/html";
            case "woff2" -> "font/woff2";
            case "webmanifest" -> "application/manifest+json";
            default -> MimeTypeMap.getSingleton().getMimeTypeFromExtension(ext);
        };
        try {
            InputStream body = new FileInputStream(replacement);
            if (ext.equals("html")) body = bridge.getLocalServer().getJavaScriptInjectedStream(body);
            return new WebResourceResponse(type == null ? "application/octet-stream" : type, null, 200, "OK",
                Collections.singletonMap("Cache-Control", "no-store"), body);
        } catch (IOException ex) {
            view.post(() -> rollback(view, pack));
            return new WebResourceResponse("text/plain", "UTF-8", 503, "Unavailable", null, new ByteArrayInputStream(new byte[0]));
        }
    }

    // Guard against missing or broken modules. A subsequent navigation cancels this page's watchdog.
    @Override public void onPageStarted(WebView view, String url, Bitmap favicon) {
        super.onPageStarted(view, url, favicon);
        int token = ++navigation;
        String path = localPath(Uri.parse(url));
        if (GamePacks.game(path) != null) view.postDelayed(() -> probe(view, path, token, 15), 1500);
        else if (path.isEmpty() || path.equals("index.html")) updates.check();
    }

    private void probe(WebView view, String path, int token, int left) {
        GamePacks.Pack pack = playing;
        if (token != navigation || pack == null || !GamePacks.entry(pack.id).equals(path) || !view.isAttachedToWindow()) return;
        view.evaluateJavascript("window.__bgwBoot === 1 && !!document.querySelector('main, #app > *, #root > *')", value -> {
            if (token != navigation || playing != pack) return;
            if ("true".equals(value)) updates.result(pack, true);
            else if (left > 0) view.postDelayed(() -> probe(view, path, token, left - 1), 1000);
            else rollback(view, pack);
        });
    }

    private void rollback(WebView view, GamePacks.Pack pack) {
        if (playing != pack || !failed.add(pack.revision)) return;
        updates.result(pack, false);
        playing = null;
        view.reload();
    }
}
