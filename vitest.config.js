import path from 'node:path';
import { defineConfig } from 'vitest/config';
import { testWorkers } from './tools/test-workers.mjs';

export default defineConfig({
  esbuild: { jsx: 'automatic' },
  resolve: { alias: {
    '@': path.resolve('site/src'),
    // React Native runs on a device; its package is tested against stand-ins.
    'react-native-svg': path.resolve('tests/stubs/react-native-svg.js'),
    'react-native': path.resolve('tests/stubs/react-native.js')
  } },
  test: { include: ['tests/**/*.test.{js,ts,tsx}'], environment: 'node', testTimeout: 30000, hookTimeout: 30000, maxWorkers: await testWorkers() }
});
