package com.jjaem.boardgameworld;

import android.content.Context;
import android.net.ConnectivityManager;
import android.net.Network;
import android.net.NetworkCapabilities;
import android.os.SystemClock;
import android.util.Log;

import java.io.File;
import java.io.FilterInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.net.URL;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

import javax.net.ssl.HttpsURLConnection;

/** A single writer per process, including when Android recreates the activity. */
final class GameUpdates {
    private static final String TAG = "OfflineGames";
    // The release index comes directly from the repository. Pages supplies only hash-checked bytes.
    private static final String CATALOG = "https://raw.githubusercontent.com/dmlwjd85/bgw/gh-pages/mobile/v1/catalog.json";
    private static final String SITE = "https://dmlwjd85.github.io/bgw";
    private static GameUpdates instance;
    private final ExecutorService worker = Executors.newSingleThreadExecutor();
    private final ConnectivityManager connectivity;
    private volatile GamePacks packs;
    private long nextCheck;
    private boolean lastMetered;
    private boolean running;

    static synchronized GameUpdates get(Context context) {
        if (instance == null) instance = new GameUpdates(context.getApplicationContext());
        return instance;
    }

    private GameUpdates(Context context) {
        connectivity = context.getSystemService(ConnectivityManager.class);
        worker.execute(() -> {
            try {
                packs = new GamePacks(new File(context.getNoBackupFilesDir(), "games-v1"),
                    name -> context.getAssets().open("public/mobile/" + name),
                    (id, error) -> Log.w(TAG, "Keeping offline copy of " + id, error));
            } catch (Exception ex) { Log.w(TAG, "Using packaged games", ex); }
        });
    }

    GamePacks.Pack snapshot(String path) {
        return packs == null ? null : packs.snapshot(path);
    }

    void result(GamePacks.Pack pack, boolean success) {
        worker.execute(() -> packs.launchResult(pack, success));
    }

    // Never wait for connectivity on the navigation thread. A Wi-Fi transition bypasses the cooldown.
    synchronized void check() {
        if (running || connectivity == null) return;
        try {
            Network network = connectivity.getActiveNetwork();
            NetworkCapabilities caps = connectivity.getNetworkCapabilities(network);
            if (network == null || caps == null || !caps.hasCapability(NetworkCapabilities.NET_CAPABILITY_VALIDATED)) return;
            boolean metered = !caps.hasCapability(NetworkCapabilities.NET_CAPABILITY_NOT_METERED);
            if (SystemClock.elapsedRealtime() < nextCheck && !(lastMetered && !metered)) return;
            lastMetered = metered;
            running = true;
            worker.execute(() -> {
                boolean completed = false;
                try {
                    // Pin transfers to this network. Losing Wi-Fi must not move a big download to mobile data.
                    if (packs != null) packs.refresh(key -> download(network, key), metered ? 5L * GamePacks.MIB : Long.MAX_VALUE);
                    completed = true;
                } catch (Exception ex) {
                    Log.i(TAG, "Update check deferred", ex);
                } finally {
                    synchronized (GameUpdates.this) {
                        running = false;
                        nextCheck = SystemClock.elapsedRealtime() + (completed ? 3600000L : 60000L);
                    }
                }
            });
        } catch (SecurityException ex) { Log.i(TAG, "Offline mode", ex); }
    }

    private static InputStream download(Network network, String key) throws IOException {
        URL url = new URL(key.equals("catalog") ? CATALOG : SITE + (key.startsWith("/") ? key : "/mobile/v1/files/" + key + ".bin"));
        HttpsURLConnection conn = (HttpsURLConnection) network.openConnection(url);
        conn.setInstanceFollowRedirects(false);
        conn.setUseCaches(false);
        conn.setConnectTimeout(6000);
        conn.setReadTimeout(15000);
        try {
            if (conn.getResponseCode() != 200) throw new IOException("Content unavailable: " + conn.getResponseCode());
            return new FilterInputStream(conn.getInputStream()) {
                @Override public void close() throws IOException {
                    try { super.close(); } finally { conn.disconnect(); }
                }
            };
        } catch (IOException ex) {
            conn.disconnect();
            throw ex;
        }
    }
}
