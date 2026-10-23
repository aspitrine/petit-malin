import { fileURLToPath } from 'node:url';

import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  plugins: [react()],
  resolve: {
    // Vitest cannot parse the react-native package (Flow syntax): components are rendered through react-native-web.
    alias: [
      { find: /^react-native$/, replacement: 'react-native-web' },
      {
        find: /^@react-native\/assets-registry\/registry$/,
        replacement: 'react-native-web/dist/modules/AssetRegistry',
      },
      { find: /^@\//, replacement: fileURLToPath(new URL('./src/', import.meta.url)) },
    ],
    // Prefer ES module builds: the CommonJS builds of native packages require the Flow-typed react-native.
    mainFields: ['module', 'main'],
    extensions: ['.web.tsx', '.web.ts', '.tsx', '.ts', '.web.js', '.js', '.mjs', '.json'],
  },
  define: {
    __DEV__: 'true',
  },
  test: {
    environment: 'jsdom',
    pool: 'vmThreads',
    setupFiles: ['./vitest.setup.ts'],
    include: ['src/**/*.test.{ts,tsx}'],
    restoreMocks: true,
    // Native-first packages must go through Vite so the react-native → react-native-web alias applies.
    server: { deps: { inline: ['react-native-svg', 'phosphor-react-native'] } },
    coverage: {
      provider: 'v8',
      include: ['src/**/*.{ts,tsx}'],
      // Expo Router route files only wire screens to navigation; native wiring is exercised on device.
      exclude: [
        'src/app/**',
        'src/core/nativeDependencies.ts',
        'src/**/*.test.{ts,tsx}',
        'src/shared/test/**',
        'src/test/**',
      ],
      thresholds: { lines: 95, functions: 95, statements: 95, branches: 90 },
    },
  },
});
