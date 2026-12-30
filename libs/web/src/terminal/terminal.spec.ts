import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

describe('terminal-box styles', () => {
  const stylesDirectory = path.dirname(fileURLToPath(import.meta.url));
  const hostStyles = readFileSync(
    path.join(stylesDirectory, 'terminal.host.scss'),
    'utf8'
  );

  it('sizes naturally by default while allowing an explicit host height to fill the surface', () => {
    const hostRule = hostStyles.match(/:host\s*\{(?<styles>[\s\S]*?)\n\}/)
      ?.groups?.['styles'];

    expect(hostRule).toBeDefined();
    expect(hostRule).not.toMatch(/^\s*height\s*:/m);
    expect(hostStyles).toMatch(
      /\.terminal-box__surface\s*\{[\s\S]*?\bheight:\s*100%;/
    );
    expect(hostStyles).toMatch(
      /\.terminal-box__surface\s*\{[\s\S]*?\bmin-height:\s*var\(--terminal-min-height\);/
    );
  });
});
