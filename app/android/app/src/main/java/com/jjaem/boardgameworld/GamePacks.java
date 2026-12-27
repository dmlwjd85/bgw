package com.jjaem.boardgameworld;

import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.StandardCopyOption;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.util.Arrays;
import java.util.HashMap;
import java.util.HashSet;
import java.util.Iterator;
import java.util.Map;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;
import java.util.regex.Pattern;

/**
 * One writer on the download executor. Readers only see complete, immutable snapshots.
 * Content files are named by digest, never by a path or URL supplied by the network.
 */
final class GamePacks {
    static final String[] IDS = { "mafia", "hockey", "aquarium", "lens", "mansion", "dhs", "chess" };
    static final int MIB = 1024 * 1024;
    private static final int MAX_MANIFEST = 512 * 1024;
    private static final Pattern HASH = Pattern.compile("[a-f0-9]{64}");
    private static final Pattern WEB = Pattern.compile("[a-zA-Z0-9_@+./-]+\\.(html|css|js|woff2|webp|png|jpe?g|svg|ico|mp3|ogg|wav|webmanifest|json|txt)");
    interface Source { InputStream open(String key) throws IOException; }
    interface Failure { void report(String id, Exception cause); }

    static String entry(String id) {
        return (id.equals("dhs") ? "gems/dhs" : id) + "/index.html";
    }

    static String game(String path) {
        for (String id : IDS) if (entry(id).equals(path)) return id;
        return null;
    }

    private static boolean allowed(String id, String path) {
        if (path.length() > 256 || !WEB.matcher(path).matches() || path.contains("..") ||
            path.contains("//") || path.startsWith("chess/engine/") || path.startsWith("gems/invite-assets/")) return false;
        if (path.endsWith(".html")) return path.equals(entry(id));
        if (path.startsWith("assets/")) return Arrays.asList("aquarium", "hockey", "lens", "mansion").contains(id);
        return path.startsWith((id.equals("dhs") ? "gems" : id) + "/");
    }

    static final class Pack {
        final String id, revision;
        final Map<String, File> replacements = new HashMap<>();

        Pack(String id, String revision) {
            this.id = id;
            this.revision = revision;
        }
    }

    private final File dir;
    private final Source assets;
    private final Failure failure;
    private final JSONObject bundled;
    private final Map<String, Pack> ready = new ConcurrentHashMap<>();
    private final Map<String, JSONObject> states = new HashMap<>();
    private final Map<String, Pack> previous = new HashMap<>();

    GamePacks(File dir, Source assets, Failure failure) throws Exception {
        this.dir = dir;
        this.assets = assets;
        this.failure = failure;
        bundled = json(assets.open("catalog.json"), 8192);
        Files.createDirectories(dir.toPath());
        for (String id : IDS) {
            try {
                File marker = marker(id);
                if (!marker.isFile()) continue;
                JSONObject state = json(Files.newInputStream(marker.toPath()), 2048);
                if (state.optLong("base") != bundled.getLong("build") ||
                    !bundled.getString("compatibility").equals(state.optString("compatibility"))) continue;
                states.put(id, state);
                restore(id, state, "previous", previous);
                restore(id, state, "current", ready);
                if (!ready.containsKey(id) && previous.containsKey(id)) ready.put(id, previous.get(id));
            } catch (Exception ex) { failure.report(id, ex); }
        }
        // Only at process start. A running game may still read any file from its snapshot.
        Set<String> keep = new HashSet<>();
        for (Map<String, Pack> packs : Arrays.asList(ready, previous)) {
            for (Pack p : packs.values()) {
                keep.add(p.revision);
                for (File file : p.replacements.values()) keep.add(file.getName());
            }
        }
        File[] list = dir.listFiles();
        if (list != null) for (File file : list) {
            String name = file.getName();
            if (name.endsWith(".part") || (HASH.matcher(name).matches() && !keep.contains(name))) file.delete();
        }
    }

    private void restore(String id, JSONObject state, String key, Map<String, Pack> target) {
        String revision = state.optString(key, "");
        if (revision.isEmpty()) return;
        try {
            target.put(id, prepare(id, revision, null, new long[]{0}));
        } catch (Exception ex) { failure.report(id, ex); }
    }

    Pack snapshot(String path) {
        String id = game(path);
        return id == null ? null : ready.get(id);
    }

    private File marker(String id) { return new File(dir, id + ".json"); }

    private void commit(String id, JSONObject state, Pack pack) throws Exception {
        state.put("base", bundled.getLong("build")).put("compatibility", bundled.getString("compatibility"));
        File temp = new File(dir, id + ".part");
        Files.write(temp.toPath(), state.toString().getBytes(StandardCharsets.UTF_8));
        publish(temp, marker(id));
        states.put(id, state);
        if (pack == null) ready.remove(id); else ready.put(id, pack);
    }

    /** A page is promoted to fallback only after a real WebView launch has succeeded. */
    void launchResult(Pack pack, boolean success) {
        if (pack == null || ready.get(pack.id) != pack) return;
        try {
            JSONObject state = new JSONObject(states.get(pack.id).toString());
            if (success && state.optBoolean("confirmed")) return;
            Pack next = pack;
            if (!success) {
                next = previous.remove(pack.id);
                if (next == pack) next = null;
                state.put("bad", pack.revision).put("current", next == null ? "" : next.revision).put("previous", "");
            }
            commit(pack.id, state.put("confirmed", true), next);
        } catch (Exception ex) { failure.report(pack.id, ex); }
    }

    void refresh(Source network, long allowance) throws Exception {
        JSONObject catalog = json(network.open("catalog"), 8192);
        if (catalog.getInt("schema") != 1 ||
            !bundled.getString("compatibility").equals(catalog.getString("compatibility"))) return;
        long build = catalog.getLong("build");
        if (build <= bundled.getLong("build")) return;
        long[] budget = {allowance};
        for (String id : IDS) {
            try {
                JSONObject old = states.getOrDefault(id, new JSONObject());
                String revision = catalog.getJSONObject("games").getString(id);
                if (build < old.optLong("build") || revision.equals(old.optString("bad"))) continue;
                Pack current = ready.get(id);
                String installed = current == null ? bundled.getJSONObject("games").getString(id) : current.revision;
                if (installed.equals(revision)) {
                    if (build > old.optLong("build")) commit(id, new JSONObject(old.toString()).put("build", build), current);
                    continue;
                }
                boolean baseline = revision.equals(bundled.getJSONObject("games").getString(id));
                Pack next = baseline ? null : prepare(id, revision, network, budget);
                Pack fallback = old.optBoolean("confirmed") ? current : previous.get(id);
                JSONObject state = new JSONObject().put("build", build).put("current", baseline ? "" : revision)
                    .put("previous", fallback == null ? "" : fallback.revision).put("confirmed", baseline);
                commit(id, state, next);
                if (fallback == null) previous.remove(id); else previous.put(id, fallback);
            } catch (Exception ex) {
                // A missing image or transient outage in one title cannot undo another game's update.
                failure.report(id, ex);
            }
        }
    }

    private Pack prepare(String id, String revision, Source network, long[] budget) throws Exception {
        File manifest = obtain(revision, revision, -1, network, budget);
        JSONObject target = json(Files.newInputStream(manifest.toPath()), MAX_MANIFEST);
        JSONObject base = json(assets.open(id + ".json"), MAX_MANIFEST);
        require(target.length() <= 4096 && target.has(entry(id)));
        Pack pack = new Pack(id, revision);
        Map<String, Integer> required = new HashMap<>();
        Map<String, String> media = new HashMap<>();
        long total = 0, missing = 0;
        for (Iterator<String> keys = target.keys(); keys.hasNext();) {
            String path = keys.next();
            JSONArray file = target.getJSONArray(path);
            String hash = file.getString(0);
            long length = file.getLong(1);
            require(allowed(id, path) && HASH.matcher(hash).matches() && length >= 0 && length <= 32L * MIB);
            require((total += length) <= 160L * MIB);
            if (base.has(path) && hash.equals(base.getJSONArray(path).getString(0))) continue;
            if (file.optBoolean(2, false)) {
                require(path.matches(".+\\.(webp|mp3|png|woff2)"));
                media.put(hash, "/" + path + "?v=" + hash);
            }
            File blob = new File(dir, hash);
            if (required.put(hash, (int) length) == null && !blob.isFile()) missing += length;
            pack.replacements.put(path, blob);
        }
        require(missing <= budget[0] && (missing == 0 || dir.getUsableSpace() > missing + 16L * MIB));
        for (Map.Entry<String, Integer> file : required.entrySet()) {
            obtain(file.getKey(), media.getOrDefault(file.getKey(), file.getKey()), file.getValue(), network, budget);
        }
        return pack;
    }

    private File obtain(String hash, String key, int size, Source network, long[] budget) throws Exception {
        require(HASH.matcher(hash).matches());
        int limit = size < 0 ? MAX_MANIFEST : size;
        File file = new File(dir, hash);
        if (file.isFile() && (size < 0 || file.length() == size) && file.length() <= limit) {
            try (InputStream in = Files.newInputStream(file.toPath())) {
                if (hash.equals(copy(in, null, limit))) return file;
            }
        }
        require(network != null && budget[0] >= limit);
        File temp = new File(dir, hash + ".part");
        try {
            try (InputStream in = network.open(key); OutputStream out = Files.newOutputStream(temp.toPath())) {
                require(hash.equals(copy(in, out, limit)));
            }
            require(size < 0 || temp.length() == size);
            publish(temp, file);
        } finally {
            budget[0] -= temp.exists() ? temp.length() : file.length();
            temp.delete();
        }
        return file;
    }

    private static void publish(File temp, File destination) throws IOException {
        Files.move(temp.toPath(), destination.toPath(), StandardCopyOption.ATOMIC_MOVE, StandardCopyOption.REPLACE_EXISTING);
    }

    private static JSONObject json(InputStream input, int limit) throws IOException, JSONException {
        try (InputStream in = input; ByteArrayOutputStream bytes = new ByteArrayOutputStream()) {
            copy(in, bytes, limit);
            return new JSONObject(new String(bytes.toByteArray(), StandardCharsets.UTF_8));
        }
    }

    private static String copy(InputStream in, OutputStream out, int limit) throws IOException {
        MessageDigest digest;
        try { digest = MessageDigest.getInstance("SHA-256"); }
        catch (NoSuchAlgorithmException ex) { throw new AssertionError(ex); }
        byte[] block = new byte[32768];
        int count;
        while ((count = in.read(block)) != -1) {
            require((limit -= count) >= 0);
            digest.update(block, 0, count);
            if (out != null) out.write(block, 0, count);
        }
        StringBuilder hex = new StringBuilder(64);
        for (byte b : digest.digest()) hex.append(Integer.toHexString((b & 255) + 256), 1, 3);
        return hex.toString();
    }

    private static void require(boolean condition) throws IOException {
        if (!condition) throw new IOException("Game pack unavailable or invalid");
    }
}
