/// <reference types='vitest' />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import dts from 'vite-plugin-dts';
import path from 'node:path';
import fs from 'node:fs';
import { nxViteTsPaths } from '@nx/vite/plugins/nx-tsconfig-paths.plugin';
import generatePackageJson from 'rollup-plugin-generate-package-json';

const webOnlyExtensions = ['.web.js', '.web.jsx', '.web.ts', '.web.tsx'];

const srcDir = path.resolve(__dirname, 'src');
const entryDirectories = fs
  .readdirSync(srcDir, { withFileTypes: true })
  .filter(
    (entry) => entry.isDirectory() && fs.existsSync(path.join(srcDir, entry.name, 'index.ts'))
  )
  .map((entry) => entry.name);

const entryPoints: Record<string, string> = {};
const rootEntryPath = path.join(srcDir, 'index.ts');

if (fs.existsSync(rootEntryPath)) {
  entryPoints.index = rootEntryPath;
}

for (const directory of entryDirectories) {
  entryPoints[directory] = path.join(srcDir, directory, 'index.ts');
}

const tokensDistPath = path.resolve(__dirname, '../../dist/libs/tokens');
const reactChunkMatchers = [
  '/node_modules/react',
  '/node_modules/react-dom',
  '/node_modules/react-strict-dom',
];

const isReactModule = (id: string) => {
  const normalizedId = id.replace(/\\/g, '/');
  return reactChunkMatchers.some((match) => normalizedId.includes(match));
};

export default defineConfig(() => ({
  root: __dirname,
  cacheDir: '../../node_modules/.vite/libs/rsd',
  css: {
    postcss: __dirname,
  },
  resolve: {
    extensions: [
      ...webOnlyExtensions,
      '.mjs',
      '.js',
      '.mts',
      '.ts',
      '.jsx',
      '.tsx',
      '.json',
    ],
    alias: [
      {
        find: /^@box-model\/tokens\/tokens$/,
        replacement: path.join(tokensDistPath, '_tokens.scss'),
      },
      {
        find: /^@box-model\/tokens$/,
        replacement: path.join(tokensDistPath, 'tokens.js'),
      },
      {
        find: /^@box-model\/storybook-utils$/,
        replacement: path.resolve(__dirname, '../../libs/storybook-utils/src/index.ts'),
      },
      {
        find: /^@box-model\/web\/styles\/(.*)/,
        replacement: path.resolve(__dirname, '../../dist/libs/web/styles/_$1.scss'),
      },
      {
        find: /^@box-model\/web\/(.*)/,
        replacement: path.resolve(__dirname, '../../dist/libs/web/$1.js'),
      },
      {
        find: /^@box-model\/web$/,
        replacement: path.resolve(__dirname, '../../dist/libs/web/index.js'),
      },
    ],
  },
  plugins: [
    react({
      babel: {
        configFile: path.join(__dirname, 'babel.config.js'),
      },
      exclude: [/\/node_modules\/(?!react-strict-dom)/],
    }),
    nxViteTsPaths(),
    dts({
      entryRoot: 'src',
      tsconfigPath: path.join(__dirname, 'tsconfig.lib.json'),
      pathsToAliases: false,
    }),
  ],
  ssr: {
    noExternal: ['react-strict-dom'],
  },
  build: {
    outDir: '../../dist/libs/rsd',
    emptyOutDir: true,
    reportCompressedSize: true,
    commonjsOptions: {
      transformMixedEsModules: true,
    },
    lib: {
      entry: entryPoints,
      name: 'rsd',
      formats: ['es' as const],
    },
    rollupOptions: {
      // External packages that should not be bundled
      external: [
        'react',
        'react-dom',
        'react/jsx-runtime',
        'react-strict-dom',
        'react-native',
      ],
      output: {
        manualChunks(id) {
          if (isReactModule(id)) {
            return 'react';
          }
          return undefined;
        },
      },
      plugins: [
        generatePackageJson({
          inputFolder: __dirname,
          baseContents: (pkg: any) => ({
            ...pkg,
            exports: Object.keys(entryPoints).reduce((acc: any, entry: string) => {
              acc[`./${entry}`] = {
                types: `./${entry}/index.d.ts`,
                default: `./${entry}.js`
              };
              return acc;
            }, {
              '.': {
                types: './index.d.ts',
                default: './index.js'
              },
              './package.json': {
                default: './package.json'
              },
            }),
          })
        })
      ]
    },
  },
  test: {
    name: 'rsd',
    watch: false,
    globals: true,
    environment: 'jsdom',
    include: ['{src,tests}/**/*.{test,spec}.{js,mjs,cjs,ts,mts,cts,jsx,tsx}'],
    setupFiles: ['./vitest.setup.ts'],
    reporters: ['default'],
    coverage: {
      reportsDirectory: '../../coverage/libs/rsd',
      provider: 'v8' as const,
    },
    alias: {
      // Use mock for react-strict-dom in tests (avoids babel compilation requirement)
      'react-strict-dom/runtime': path.join(__dirname, '__mocks__/react-strict-dom-runtime.ts'),
      'react-strict-dom': path.join(__dirname, '__mocks__/react-strict-dom.ts'),
    },
  },
}));
