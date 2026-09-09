/// <reference types="vitest/config" />

import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';

const config = {
  plugins: [...react(), tailwindcss()],
  server: {
    host: '0.0.0.0',
    port: 3000,
  },
  preview: {
    host: '0.0.0.0',
    port: 4173,
    strictPort: true,
  },
  build: {
    target: 'es2023',
    sourcemap: false,
    chunkSizeWarningLimit: 900,
    rolldownOptions: {
      output: {
        manualChunks(id: string) {
          if (id.includes('/node_modules/react/') || id.includes('/node_modules/react-dom/')) {
            return 'react';
          }

          if (id.includes('/node_modules/gsap/')) {
            return 'gsap';
          }

          return undefined;
        },
      },
    },
  },
  test: {
    globals: true,
    environment: 'happy-dom',
    pool: 'threads',
    setupFiles: ['./vitest.setup.ts'],
    include: ['**/*.{test,spec}.{ts,tsx}'],
    exclude: ['**/node_modules/**', 'dist/**', 'coverage/**', 'logs/**', '**/.scratch/**'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html', 'json-summary'],
      reportsDirectory: './coverage',
    },
  },
  lint: {
    ignorePatterns: ['dist/**', 'coverage/**', 'logs/**'],
    options: {
      typeAware: true,
      typeCheck: true,
    },
  },
  fmt: {
    ignorePatterns: [
      '.scratch/reports/**/chrome-*/**',
      '.scratch/research/**',
      'coverage/**',
      'dist/**',
      'docs/codemap/**',
      'logs/**',
    ],
    semi: true,
    singleQuote: true,
    trailingComma: 'es5',
    experimentalSortPackageJson: true,
  },
  run: {
    cache: {
      scripts: true,
      tasks: true,
    },
  },
  staged: {
    '*.{ts,tsx,css,md,json,html}': 'vp check --fix',
  },
};

export default config;
