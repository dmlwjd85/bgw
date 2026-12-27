package com.jjaem.boardgameworld;

import android.net.ConnectivityManager;
import android.net.Network;
import android.net.NetworkCapabilities;
import android.os.Bundle;
import android.webkit.WebView;
import androidx.activity.EdgeToEdge;
import androidx.activity.OnBackPressedCallback;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    private GameUpdates updates;
    private ConnectivityManager connection;
    private final ConnectivityManager.NetworkCallback online = new ConnectivityManager.NetworkCallback() {
        @Override public void onCapabilitiesChanged(Network network, NetworkCapabilities caps) {
            if (caps.hasCapability(NetworkCapabilities.NET_CAPABILITY_VALIDATED)) updates.check();
        }
    };

    @Override public void onStart() {
        super.onStart();
        if (updates == null) return;
        updates.check();
        try {
            connection = getSystemService(ConnectivityManager.class);
            if (connection != null) connection.registerDefaultNetworkCallback(online);
        } catch (RuntimeException unavailable) { connection = null; }
    }

    @Override public void onStop() {
        if (connection != null) connection.unregisterNetworkCallback(online);
        connection = null;
        super.onStop();
    }

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this);
        updates = GameUpdates.get(this);
        if (getBridge() != null) getBridge().setWebViewClient(new GameWebClient(getBridge(), updates));

        // 뒤로 가기: 게임 화면에서는 이전 화면(게임 목록)으로 돌아가고, 더 돌아갈 곳이 없으면 앱을 닫는다.
        getOnBackPressedDispatcher()
            .addCallback(
                this,
                new OnBackPressedCallback(true) {
                    @Override
                    public void handleOnBackPressed() {
                        WebView webView = getBridge() != null ? getBridge().getWebView() : null;
                        if (webView != null && webView.canGoBack()) {
                            webView.goBack();
                        } else {
                            finish();
                        }
                    }
                }
            );
    }
}
