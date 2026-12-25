import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

// Each Vite build runs before the site is assembled. Only the six catalog games
// belong here. The invitation-only build and native bundles need no web cache.
export function offlineBuild(game) {
  return {
    name: 'bgw-offline-' + game,
    apply: 'build',
    closeBundle: {
      order: 'post',
      sequential: true,
      handler() {
        if (process.env.VITE_BGW_APP === '1') return;
        const root = 'dist';
        const paths = [];
        function walk(prefix) {
          for (const entry of readdirSync(join(root, prefix), { withFileTypes: true })) {
            const name = prefix + entry.name;
            if (entry.isDirectory()) {
              if (!prefix && game === 'hub' && !['assets', 'hub', 'hockey', 'aquarium', 'lens', 'mansion'].includes(name)) continue;
              if (game === 'gems' && name === 'invite-assets') continue;
              walk(name + '/');
            } else if (entry.isFile() && name !== 'sw.js' && !name.endsWith('.map')) {
              if (game === 'gems' && name === 'index.html') continue;
              paths.push(name);
            }
          }
        }
        walk('');
        const digest = createHash('sha256');
        const files = [];
        const media = [];
        for (const path of paths.sort()) {
          const data = readFileSync(join(root, path));
          const hash = createHash('sha256').update(data).digest('hex').slice(0, 24);
          digest.update(path).update(hash);
          // Keep the initial hub light. Save the picture library and soundtracks
          // on request. The other two builds also have hundreds of font subsets.
          const deferred = game === 'hub'
            ? (/^(lens|mansion)\//.test(path) && !path.endsWith('.html')) || path.endsWith('.mp3')
            : game !== 'mafia' && !/\.(html|css|js|webmanifest|svg)$/.test(path);
          if (deferred) media.push([path, data.length, hash]);
          else files.push(path);
        }
        const revision = digest.digest('hex').slice(0, 20);
        const source = readFileSync(new URL('./offline-worker.js', import.meta.url), 'utf8');
        const config = JSON.stringify({ game, revision, files, media });
        writeFileSync(join(root, 'sw.js'), 'const manifest = ' + config + ';\n' + source);
      },
    },
  };
}

// Run before each game's module, including standalone invitation URLs.
export function trialGate() {
  if (process.env.VITE_BGW_APP === '1') return false;
  const source = readFileSync(new URL('./bichum-trial.js', import.meta.url), 'utf8');
  return {
    name: 'bichum-playground',
    transformIndexHtml(html) {
      const gated = html.replace(/<script\b(?=[^>]*\btype="module")[^>]*\bsrc="([^"]+)"[^>]*><\/script>/g,
        (_, url) => '<script type="module">if (window.bichumReady) await window.bichumReady; await import(' + JSON.stringify(url) + ')</script>');
      return gated.replace('<head>', () => '<head><script>' + source + '</script>');
    },
  };
}
