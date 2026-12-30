import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import {
  mkdir,
  mkdtemp,
  readFile,
  readdir,
  rm,
  symlink,
  writeFile,
} from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { promisify } from 'node:util';
import ts from 'typescript';
import { build } from 'vite';

const workspaceRoot = fileURLToPath(new URL('../../..', import.meta.url));
const packageRoot = path.join(workspaceRoot, 'dist/libs/rsd');
const packageJson: {
  exports: Record<string, Record<string, string>>;
  sideEffects: string[];
} = JSON.parse(await readFile(path.join(packageRoot, 'package.json'), 'utf8'));

assert.deepEqual(packageJson.exports['./styles'], {
  types: './styles/index.d.ts',
  default: './styles.css',
});
assert.deepEqual(packageJson.exports['./styles.css'], {
  types: './styles/index.d.ts',
  default: './styles.css',
});
assert.equal(packageJson.exports['./styles.js'], undefined);
assert.deepEqual(packageJson.sideEffects, ['./styles.css']);

for (const [entry, targets] of Object.entries(packageJson.exports)) {
  if (entry.includes('styles') || entry === './package.json') continue;
  assert.ok(
    targets['react-native']?.startsWith('./native/'),
    `Missing native export: ${entry}`
  );
  await readFile(path.join(packageRoot, targets['react-native']), 'utf8');
}
for (const component of ['card', 'button', 'input']) {
  const source = await readFile(
    path.join(packageRoot, `native/${component}/${component}.tsx`),
    'utf8'
  );
  assert.ok(
    source.includes('html.'),
    `${component} lost its native RSD boundary`
  );
  assert.ok(
    !source.includes('react-strict-dom/runtime'),
    `${component} contains the web transform`
  );
}

const stylesheet = await readFile(path.join(packageRoot, 'styles.css'), 'utf8');
assert.ok(
  stylesheet.length > 1_000,
  'The packaged stylesheet is unexpectedly empty.'
);

// Render in plain Node, because tsx also resolves imports that Node rejects. Production React rejects
// components built with development JSX.
const { stdout: markup } = await promisify(execFile)(
  process.execPath,
  [
    '--input-type=module',
    '--eval',
    `import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { Dialog } from '${pathToFileURL(path.join(packageRoot, 'index.js'))}';
console.log(renderToStaticMarkup(createElement(Dialog, {
  open: true,
  title: 'Packed dialog',
  primaryActionLabel: 'Packed action',
})));`,
  ],
  { cwd: workspaceRoot, env: { ...process.env, NODE_ENV: 'production' } }
);
assert.match(markup, /Packed dialog.*Packed action/s);

const consumerRoot = await mkdtemp(
  path.join(os.tmpdir(), 'box-model-rsd-package-')
);

try {
  const packageScope = path.join(consumerRoot, 'node_modules/@box-model');
  await mkdir(packageScope, { recursive: true });
  await symlink(packageRoot, path.join(packageScope, 'rsd'), 'dir');
  await writeFile(
    path.join(consumerRoot, 'index.html'),
    '<main id="app"></main><script type="module" src="/main.ts"></script>\n'
  );
  const consumerEntry = path.join(consumerRoot, 'main.ts');
  await writeFile(
    consumerEntry,
    `import '@box-model/rsd/styles';
import { Button, Dialog } from '@box-model/rsd';
import type { DialogProps } from '@box-model/rsd';
import { Button as ButtonEntry } from '@box-model/rsd/button';
const props: DialogProps = { open: true };
void [Button === ButtonEntry, Dialog, props];
`
  );

  await writeFile(
    path.join(consumerRoot, 'package.json'),
    '{ "type": "module" }\n'
  );
  for (const [module, moduleResolution] of [
    [ts.ModuleKind.ESNext, ts.ModuleResolutionKind.Bundler],
    [ts.ModuleKind.NodeNext, ts.ModuleResolutionKind.NodeNext],
  ] as const) {
    const typeCheck = ts.createProgram(
      [
        consumerEntry,
        path.join(workspaceRoot, 'node_modules/vite/client.d.ts'),
      ],
      {
        module,
        moduleResolution,
        noEmit: true,
        skipLibCheck: true,
        strict: true,
        target: ts.ScriptTarget.ES2022,
      }
    );
    const diagnostics = ts.getPreEmitDiagnostics(typeCheck);
    assert.equal(
      diagnostics.length,
      0,
      ts.formatDiagnosticsWithColorAndContext(diagnostics, {
        getCanonicalFileName: (fileName) => fileName,
        getCurrentDirectory: () => consumerRoot,
        getNewLine: () => '\n',
      })
    );
  }

  await build({
    root: consumerRoot,
    logLevel: 'silent',
    build: {
      outDir: 'build',
    },
  });

  const assetDirectory = path.join(consumerRoot, 'build/assets');
  const cssAssets = (await readdir(assetDirectory)).filter((file) =>
    file.endsWith('.css')
  );
  assert.equal(
    cssAssets.length,
    1,
    'The consumer build did not emit exactly one stylesheet.'
  );
  const consumerStyles = await readFile(
    path.join(assetDirectory, cssAssets[0]),
    'utf8'
  );
  assert.ok(
    consumerStyles.includes('@layer priority'),
    'The consumer stylesheet does not contain the packaged RSD styles.'
  );
} finally {
  await rm(consumerRoot, { recursive: true, force: true });
}

console.log(
  'Verified the packed RSD stylesheet export with a standalone TypeScript/Vite consumer.'
);
