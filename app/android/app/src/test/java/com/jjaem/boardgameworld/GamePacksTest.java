package com.jjaem.boardgameworld;

import org.json.JSONArray;
import org.json.JSONObject;
import org.junit.Before;
import org.junit.Rule;
import org.junit.Test;
import org.junit.rules.TemporaryFolder;

import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.nio.file.Files;
import java.security.MessageDigest;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import static java.nio.charset.StandardCharsets.UTF_8;
import static org.junit.Assert.*;

public class GamePacksTest {
    @Rule public final TemporaryFolder storage = new TemporaryFolder();
    private final Map<String, byte[]> disk = new HashMap<>();
    private final Map<String, byte[]> server = new HashMap<>();
    private final List<String> requests = new ArrayList<>();
    private final List<String> failures = new ArrayList<>();
    private final JSONObject catalog = new JSONObject();
    private final JSONObject games = new JSONObject();
    private GamePacks store;

    private static String hash(byte[] data) throws Exception {
        StringBuilder hex = new StringBuilder();
        for (byte b : MessageDigest.getInstance("SHA-256").digest(data)) hex.append(String.format("%02x", b));
        return hex.toString();
    }

    private JSONArray blob(String text) throws Exception {
        byte[] bytes = text.getBytes(UTF_8);
        String digest = hash(bytes);
        server.put(digest, bytes);
        return new JSONArray().put(digest).put(bytes.length);
    }

    private JSONObject pack(String id, String text) throws Exception {
        return new JSONObject().put(GamePacks.entry(id), blob(text)).put(id + "/art.webp", blob("unchanged"));
    }

    private void publish(String id, JSONObject manifest) throws Exception {
        games.put(id, blob(manifest.toString()).getString(0));
    }

    private void restart() throws Exception {
        store = new GamePacks(storage.getRoot(), key -> new ByteArrayInputStream(disk.get(key)),
            (id, ex) -> failures.add(id));
    }

    @Before public void setup() throws Exception {
        for (String id : GamePacks.IDS) {
            JSONObject pack = pack(id, "old");
            disk.put(id + ".json", pack.toString().getBytes(UTF_8));
            publish(id, pack);
        }
        catalog.put("schema", 1).put("compatibility", "v1").put("games", games).put("build", 1);
        disk.put("catalog.json", catalog.toString().getBytes(UTF_8));
        restart();
    }

    private void fetch(int build) throws Exception {
        fetch(build, Long.MAX_VALUE);
    }

    private void fetch(int build, long budget) throws Exception {
        requests.clear();
        server.put("catalog", catalog.put("build", build).toString().getBytes(UTF_8));
        store.refresh(key -> {
            requests.add(key);
            if (!server.containsKey(key)) throw new IOException("offline");
            return new ByteArrayInputStream(server.get(key));
        }, budget);
    }

    private GamePacks.Pack mafia() { return store.snapshot("mafia/index.html"); }

    @Test public void changeOneGameThenRestartWithoutNetwork() throws Exception {
        fetch(2);
        assertEquals(1, requests.size());
        publish("mafia", pack("mafia", "new"));
        fetch(3);
        assertEquals(3, requests.size()); // catalog, one manifest, one changed file
        assertEquals(1, mafia().replacements.size());
        assertNull(store.snapshot("hockey/index.html"));
        assertNull(store.snapshot("index.html"));
        fetch(3);
        assertEquals(1, requests.size());
        server.clear();
        restart();
        assertEquals("new", Files.readString(mafia().replacements.get("mafia/index.html").toPath()));
        assertTrue(failures.isEmpty());
    }

    @Test public void outageOrBadDigestDoesNotReplaceAWorkingGame() throws Exception {
        publish("mafia", pack("mafia", "one"));
        fetch(2);
        GamePacks.Pack first = mafia();
        assertNotNull(first);
        store.launchResult(first, true);
        JSONObject newer = pack("mafia", "two");
        String needed = newer.getJSONArray("mafia/index.html").getString(0);
        publish("mafia", newer);
        publish("hockey", pack("hockey", "hockey-two"));
        server.remove(needed);
        fetch(3);
        assertSame(first, mafia());
        assertNotNull(store.snapshot("hockey/index.html"));
        server.put(needed, "bad".getBytes(UTF_8));
        fetch(3);
        assertSame(first, mafia());
        assertEquals(2, failures.size());
        server.put(needed, "two".getBytes(UTF_8));
        fetch(3);
        assertNotSame(first, mafia());
        assertTrue(first.replacements.get("mafia/index.html").isFile());
        store.launchResult(mafia(), false);
        assertSame(first, mafia());
        restart();
        fetch(4);
        assertEquals(first.revision, mafia().revision);
    }

    @Test public void failedFirstBootAndTamperingFallBackToApp() throws Exception {
        publish("mafia", pack("mafia", "new"));
        fetch(2);
        store.launchResult(mafia(), false);
        restart();
        fetch(2);
        assertNull(mafia());
        publish("mafia", pack("mafia", "fixed"));
        fetch(3);
        Files.writeString(mafia().replacements.get("mafia/index.html").toPath(), "wrong");
        restart();
        assertNull(mafia());
    }

    @Test public void refuseForeignPathsNativeCodeAndOldOrIncompatibleCatalogs() throws Exception {
        for (String path : new String[]{"mafia/../a.js", "mafia/x.dex", "mafia/x.wasm", "index.html",
                "mafia/other.html", "chess/a.js", "mafia/a.so", "assets/x.js"}) {
            publish("mafia", pack("mafia", "new").put(path, blob("no")));
            fetch(2);
            assertNull(path, mafia());
        }
        publish("mafia", pack("mafia", "new"));
        catalog.put("compatibility", "v2");
        fetch(3);
        assertEquals(1, requests.size());
        catalog.put("compatibility", "v1");
        fetch(1);
        assertNull(mafia());
        fetch(4);
        GamePacks.Pack latest = mafia();
        assertNotNull(latest);
        publish("mafia", pack("mafia", "stale"));
        fetch(3);
        assertSame(latest, mafia());
    }

    @Test public void deferLargeUpdateThenRevertToBundled() throws Exception {
        publish("mafia", pack("mafia", "x".repeat(600000)));
        fetch(2, 550000);
        assertNull(mafia());
        fetch(2);
        assertNotNull(mafia());
        publish("mafia", pack("mafia", "old"));
        fetch(3);
        assertNull(mafia());
        restart();
        assertNull(mafia());
    }
}
