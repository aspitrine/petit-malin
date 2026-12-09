// Service worker for the web build (offline play, installable app).
// Generated after `expo export --platform web`: see the `build:web` script.
module.exports = {
  globDirectory: 'dist/',
  globPatterns: ['**/*.{html,js,json,webmanifest,ico,png,jpg,svg,ttf,otf,woff2,mp3,wav}'],
  globIgnores: ['sw.js', 'metadata.json'],
  swDest: 'dist/sw.js',
  // The JS bundle is ~6 MB: precache everything, the app must start with no network at all.
  maximumFileSizeToCacheInBytes: 20 * 1024 * 1024,
  // Single-page export: every route is served by index.html.
  navigateFallback: '/index.html',
  // Bundles carry a content hash in their name: no need for a revision query.
  dontCacheBustURLsMatching: /[.-][0-9a-f]{20,}\.\w+$/,
  inlineWorkboxRuntime: true,
  cleanupOutdatedCaches: true,
  // Updates wait for public/index.html to send SKIP_WAITING while the app is off screen.
  skipWaiting: false,
  clientsClaim: false,
  sourcemap: false,
};
