import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

// Generate a fixed asset list from the final build, including hashed lazy chunks.
// The Android build already ships these files and doesn't register a worker.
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
        const files = [];
        function walk(prefix) {
          for (const entry of readdirSync(join(root, prefix), { withFileTypes: true })) {
            const name = prefix + entry.name;
            if (entry.isDirectory()) {
              if (game === 'hub' && !['assets', 'hub'].includes(name)) continue;
              walk(name + '/');
            } else if (entry.isFile() && name !== 'sw.js' && !name.endsWith('.map')) {
              if (game === 'hub' && name.startsWith('assets/') && !/\.(js|css|woff2?)$/.test(name)) continue;
              files.push(name);
            }
          }
        }
        walk('');
        files.sort();
        const digest = createHash('sha256');
        for (const name of files) digest.update(name).update(readFileSync(join(root, name)));
        const revision = digest.digest('hex').slice(0, 20);
        const source = readFileSync(new URL('./offline-worker.js', import.meta.url), 'utf8');
        const config = JSON.stringify({ game, revision, files });
        writeFileSync(join(root, 'sw.js'), 'const manifest = ' + config + ';\n' + source);
      },
    },
  };
}
