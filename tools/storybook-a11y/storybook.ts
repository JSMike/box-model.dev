import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';
import { extname, join, resolve, sep } from 'node:path';
import { chromium, type Page } from '@playwright/test';
import type { Channel } from 'storybook/internal/channels';
import type {
  Args,
  StoryIndex,
  StoryIndexEntry,
} from 'storybook/internal/types';

declare global {
  // Set by Storybook in the page.
  var __STORYBOOK_ADDONS_CHANNEL__: Channel;
}

const contentTypes: Record<string, string> = {
  '.css': 'text/css',
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
};

/** Serve a built Storybook and open it in Chromium. */
export async function launchStorybook(library: string) {
  const root = resolve('dist/storybook', library);
  const index: StoryIndex = JSON.parse(
    await readFile(join(root, 'index.json'), 'utf8')
  );

  const server = createServer(async (request, response) => {
    try {
      const { pathname } = new URL(request.url ?? '/', 'http://localhost');
      const file = resolve(join(root, decodeURIComponent(pathname)));
      if (!file.startsWith(root + sep)) {
        response.writeHead(403).end('Forbidden');
        return;
      }
      const body = await readFile(file);
      response.writeHead(200, {
        'content-type':
          contentTypes[extname(file)] ?? 'application/octet-stream',
      });
      response.end(body);
    } catch {
      response.writeHead(404).end('Not found');
    }
  });
  await new Promise<void>((listening) =>
    server.listen(0, '127.0.0.1', listening)
  );
  const { port } = server.address() as AddressInfo;
  const origin = `http://127.0.0.1:${port}`;

  const browser = await chromium.launch({
    executablePath:
      process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH ||
      (existsSync('/usr/bin/google-chrome')
        ? '/usr/bin/google-chrome'
        : undefined),
  });

  return {
    stories: Object.values(index.entries).filter(
      (entry) => entry.type === 'story'
    ),

    async newPage() {
      const page = await browser.newPage();
      page.setDefaultTimeout(10_000);
      // tsx wraps named functions in this helper, also in code that runs in the page.
      await page.addInitScript('globalThis.__name = (fn) => fn');
      return page;
    },

    /** Render a story on a fresh page load. Rejects when the story throws. */
    async open(page: Page, story: StoryIndexEntry, theme: string) {
      // The accessibility add-on would otherwise start its own axe run on every render.
      const globals = `theme:${theme};a11y.manual:!true`;
      await page.goto(
        `${origin}/iframe.html?id=${story.id}&viewMode=story&globals=${globals}`
      );
      await page.waitForFunction(
        (themeClass) =>
          /\bsb-show-(errordisplay|nopreview)\b/.test(
            document.body.className
          ) ||
          (document.body.classList.contains('sb-show-main') &&
            document.body.className.includes(themeClass)),
        `theme-${theme}`
      );
      await page.addStyleTag({
        content: `
          /* An RSD modal locks scrolling. In a short body, axe ignores the modal's text as clipped. */
          body { min-height: 100vh }
          /* Tab selects the text in a field, which would count as a focus indicator. */
          ::selection {
            background: transparent !important;
            color: currentcolor !important;
          }
        `,
      });
      await settle(page);
    },

    /** Re-render the open story with other args. Rejects when the story throws. */
    async setArgs(page: Page, story: StoryIndexEntry, args: Args) {
      await page.evaluate(
        ([storyId, updatedArgs]) =>
          new Promise<void>((done, reject) => {
            const channel = globalThis.__STORYBOOK_ADDONS_CHANNEL__;
            channel.once('storyRendered', done);
            // `settle` reports the error.
            channel.once('storyThrewException', done);
            channel.once('storyErrored', done);
            setTimeout(() => reject(new Error('did not render')), 10_000);
            channel.emit('updateStoryArgs', { storyId, updatedArgs });
          }),
        [story.id, args] as const
      );
      await settle(page);
    },

    settle,

    async close() {
      await browser.close();
      server.closeAllConnections();
      await new Promise((closed) => server.close(closed));
    },
  };
}

/** Custom elements render, and theme colors transition, after Storybook reports the story done. */
async function settle(page: Page) {
  await page.evaluate(async () => {
    if (!document.body.classList.contains('sb-show-main')) {
      throw new Error(document.querySelector('#error-message')?.textContent);
    }
    await document.fonts.ready;
    for (let frame = 0; frame < 3; frame++) {
      await new Promise(requestAnimationFrame);
    }
    const finish = (root: Document | ShadowRoot) => {
      for (const animation of root.getAnimations()) {
        if (animation.effect?.getComputedTiming().endTime !== Infinity) {
          animation.finish();
        }
      }
      for (const { shadowRoot } of root.querySelectorAll('*')) {
        if (shadowRoot) finish(shadowRoot);
      }
    };
    finish(document);
  });
}
