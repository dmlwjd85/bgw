// @fontsource ships every face as woff2, then a woff fallback. Current browsers
// and the Android WebView only fetch the first format they support, but a
// bundler still copies every url() into the app. Drop the legacy file so the
// package does not carry both.

export function woff2Only() {
  return {
    name: 'bgw-woff2-only',
    enforce: 'pre',
    transform(code, id) {
      const path = id.split('?')[0];
      if (!path.includes('@fontsource') || !path.endsWith('.css')) return null;
      const next = code.replace(/,\s*url\([^)]+?\.woff\)\s*format\((['"])woff\1\)/g, '');
      if (next === code) return null;
      return { code: next, map: null };
    },
  };
}
