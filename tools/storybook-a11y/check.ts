/**
 * Accessibility checks for a built component Storybook.
 *
 * Usage: npx tsx tools/storybook-a11y/check.ts <web|rsd> [story id filter]
 *
 * Every story is checked in every theme. Canvas stories are also checked with each other value of
 * their select and boolean controls, one control at a time. Each state gets:
 * - an axe run, and a check that nothing threw
 * - a Tab walk that must reach every control and show a visible focus indicator on every stop, and
 *   a Shift+Tab walk that must reach every control too
 * - when it has an "Open ..." button: the same checks on the opened overlay, plus its accessible
 *   name (from its heading, and an explicit one without a heading), focus containment in both
 *   directions, Escape and focus return
 */
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import type { Locator, Page } from '@playwright/test';
import type {
  Args,
  PreparedStory,
  StoryIndexEntry,
} from 'storybook/internal/types';
import { launchStorybook } from './storybook.js';

declare global {
  // Set in the page, by the axe script, by Storybook and by `tabThrough`.
  var axe: typeof import('axe-core');
  var __STORYBOOK_PREVIEW__: { currentRender: { story: PreparedStory } };
  var focusStops: Set<Element>;
  var focusStop: HTMLElement;
  var focusLeft: boolean;
}

type Report = (message: string) => void;
type Stop = { name: string; inOverlay: boolean; indicator?: number };

const EXPLICIT_NAME = 'Explicit name';
const libraries = {
  web: {
    themes: ['light', 'dark'],
    explicitName: { heading: '', label: EXPLICIT_NAME },
  },
  rsd: {
    // One dark token set, until RSD has runtime themes (BOX-70).
    themes: ['dark'],
    explicitName: { title: '', 'aria-label': EXPLICIT_NAME },
  },
};
const WORKERS = 6;
const OVERLAY = 'dialog-box, drawer-box, [role="dialog"]';
const OPEN_DIALOG = 'dialog[open], [role="dialog"]';

const [library, filter = ''] = process.argv.slice(2) as [
  keyof typeof libraries,
  string?
];
const { themes, explicitName } = libraries[library];
const axeSource = await readFile(
  createRequire(import.meta.url).resolve('axe-core/axe.min.js'),
  'utf8'
);

const storybook = await launchStorybook(library);
const queue = themes.flatMap((theme) =>
  storybook.stories
    .filter((story) => story.id.includes(filter))
    .map((story) => ({ story, theme }))
);
const checked = { states: 0, focusStops: 0, overlays: 0 };
const failures: string[] = [];

try {
  await Promise.all(
    Array.from({ length: WORKERS }, async () => {
      const page = await storybook.newPage();
      for (let job; (job = queue.shift()); ) await checkStory(page, job);
    })
  );
} finally {
  await storybook.close();
}

if (!checked.states) failures.push('No stories were checked.');
if (failures.length) {
  console.error(failures.join('\n'));
  console.error(`\n${failures.length} accessibility failures in ${library}.`);
  process.exitCode = 1;
} else {
  console.log(
    `Accessibility checks passed for ${library}: ${checked.states} story states, ` +
      `${checked.focusStops} focus stops and ${checked.overlays} overlays.`
  );
}

async function checkStory(
  page: Page,
  { story, theme }: { story: StoryIndexEntry; theme: string }
) {
  let state = '';
  const report: Report = (message) => {
    const name = `${story.title}/${story.name}${state && ` (${state})`}`;
    failures.push(`[${theme}] ${name}: ${message}`);
  };
  // Storybook does not notice errors in a custom element's own rendering.
  const onError = (error: Error) => report(`threw ${error.message}`);
  page.on('pageerror', onError);

  try {
    await storybook.open(page, story, theme);
    await page.addScriptTag({ content: axeSource });
    const states = story.name === 'Canvas' ? await otherStates(page) : [];
    const hasOverlay = await checkState(page, report);
    if (hasOverlay) states.push(['explicit name', explicitName]);

    for (const [name, args] of states) {
      state = name;
      // Start clean, so an overlay or focus from the last state cannot leak into this one.
      await storybook.open(page, story, theme);
      await page.addScriptTag({ content: axeSource });
      await storybook.setArgs(page, story, args);
      await checkState(
        page,
        report,
        args === explicitName ? EXPLICIT_NAME : ''
      );
    }
  } catch (error) {
    report((error as Error).message);
  } finally {
    page.off('pageerror', onError);
  }
}

/** The open story with one select or boolean control at a time set to another value. */
function otherStates(page: Page) {
  return page.evaluate(() => {
    const { argTypes, initialArgs } =
      globalThis.__STORYBOOK_PREVIEW__.currentRender.story;
    return Object.entries(argTypes).flatMap(([arg, { control, options }]) => {
      // Overlays are opened through their button instead.
      if (arg === 'open') return [];
      const values =
        options ??
        // The preview has turned shorthand controls into objects.
        ((control as { type?: string })?.type === 'boolean'
          ? [true, false]
          : []);
      return values
        .filter((value) => value != null && value !== initialArgs[arg])
        .map((value): [name: string, args: Args] => [
          `${arg}: ${value}`,
          { [arg]: value },
        ]);
    });
  });
}

/** Returns whether the story has an overlay. */
async function checkState(page: Page, report: Report, overlayName = '') {
  checked.states++;
  await checkAxe(page, report);
  await checkFocus(page, report, '#storybook-root');

  const opener = page
    .locator('#storybook-root')
    .getByRole('button', { name: /^Open / });
  if (!(await opener.count())) return false;
  await checkOverlay(page, opener, overlayName, (message) =>
    report(`opened overlay: ${message}`)
  );
  return true;
}

async function checkAxe(page: Page, report: Report) {
  const violations = await page.evaluate(async () => {
    const results = await globalThis.axe.run('#storybook-root', {
      runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'],
      // Best practice in axe, but an unnamed dialog leaves screen readers without context.
      rules: { 'aria-dialog-name': { enabled: true } },
    });
    return results.violations.map(({ id, nodes }) => ({
      id,
      nodes: nodes.map(({ target, any }) => {
        const ratio = any[0]?.data?.contrastRatio;
        return target.flat().join(' ') + (ratio ? ` (${ratio}:1)` : '');
      }),
    }));
  });
  for (const { id, nodes } of violations) report(`${id}: ${nodes.join(', ')}`);
}

async function checkFocus(page: Page, report: Report, scope: string) {
  const { stops } = await tabThrough(page, 'Tab', { measure: true });
  await checkReach(page, report, scope, 'Tab');
  for (const { name, indicator = 0 } of stops) {
    checked.focusStops++;
    if (!(indicator >= 1)) {
      const percent = Math.floor(indicator * 100);
      report(`unclear focus indicator on ${name}: ${percent}% of the required`);
    }
  }

  await tabThrough(page, 'Shift+Tab');
  await checkReach(page, report, scope, 'Shift+Tab');
}

/** Reports the controls that the last `tabThrough` did not visit. */
async function checkReach(
  page: Page,
  report: Report,
  scope: string,
  key: string
) {
  const skipped = await page.evaluate((selector) => {
    const controls = (root: Element | ShadowRoot): Element[] =>
      Array.from(root.querySelectorAll('*')).flatMap((element) => [
        ...(element.matches(
          'button:enabled, a[href], input:enabled, select:enabled, textarea:enabled, summary, [contenteditable="true"]'
        )
          ? [element]
          : []),
        ...(element.shadowRoot ? controls(element.shadowRoot) : []),
      ]);
    const all = Array.from(document.querySelectorAll(selector)).flatMap(
      controls
    );
    // Tab visits only one radio of a group.
    const isRadio = (element: Element): element is HTMLInputElement =>
      element instanceof HTMLInputElement && element.type === 'radio';
    const group = (element: Element) =>
      isRadio(element) && element.name
        ? all.filter(
            (other) =>
              isRadio(other) &&
              other.name === element.name &&
              other.form === element.form &&
              other.getRootNode() === element.getRootNode()
          )
        : [];
    return all
      .filter(
        (element) =>
          ![element, ...group(element)].some((stop) =>
            globalThis.focusStops.has(stop)
          ) && element.checkVisibility({ visibilityProperty: true })
      )
      .map(
        ({ localName, textContent }) =>
          `<${localName}> ${textContent.trim().slice(0, 40)}`
      );
  }, scope);
  for (const control of skipped) report(`${key} does not reach ${control}`);
}

/**
 * Press a key until focus returns to an earlier stop, or leaves the page a second time. Focus moves
 * on from its last place, so the page's first stops can come after the first exit.
 */
async function tabThrough(page: Page, key: string, { measure = false } = {}) {
  const stops: Stop[] = [];
  let exits = 0;
  await page.evaluate(() => {
    globalThis.focusStops = new Set();
    globalThis.focusLeft = false;
    // Chrome can move focus back into the page before the next look at the active element.
    globalThis.onblur = ({ target }) => {
      globalThis.focusLeft ||= target === globalThis.window;
    };
  });
  while (exits < 2) {
    await page.keyboard.press(key);
    const { left, stop } = await page.evaluate(
      (overlay): { left: boolean; stop?: Stop | 'seen' } => {
        const left = !!globalThis.focusLeft;
        globalThis.focusLeft = false;
        let element = document.activeElement;
        const inOverlay = !!element?.closest(overlay);
        while (element?.shadowRoot?.activeElement) {
          element = element.shadowRoot.activeElement;
        }
        if (!element || element === document.body) return { left: true };
        if (globalThis.focusStops.has(element)) return { left, stop: 'seen' };
        globalThis.focusStops.add(element);
        globalThis.focusStop = element as HTMLElement;
        const label =
          element.getAttribute('aria-label') || element.textContent.trim();
        const name = `<${element.localName}> ${label.slice(0, 40)}`;
        return { left, stop: { inOverlay, name } };
      },
      OVERLAY
    );
    if (left) exits++;
    if (stop === 'seen') break;
    if (!stop) continue;
    if (measure) stop.indicator = await measureFocusIndicator(page);
    stops.push(stop);
  }
  return { stops, exits };
}

/**
 * WCAG 2.4.13 measure: pixels that change by at least 3:1 with focus, relative to the area of a 2px
 * outline around the element.
 */
async function measureFocusIndicator(page: Page) {
  // Tab selects the text in a field, which would count as an indicator. Email and number fields have
  // no script access to their selection, but the arrow key clears it in all of them.
  const isField = await page.evaluate(() =>
    globalThis.focusStop.matches(
      'textarea, input:not([type="radio"], [type="checkbox"], [type="range"])'
    )
  );
  if (isField) await page.keyboard.press('ArrowRight');
  const box = await page.evaluate(() => {
    globalThis.focusStop.scrollIntoView({ block: 'nearest' });
    const { x, y, width, height } =
      globalThis.focusStop.getBoundingClientRect();
    return { x, y, width, height };
  });
  // Also finishes transitions.
  const screenshot = () => page.screenshot({ animations: 'disabled' });
  const focused = await screenshot();
  await page.evaluate(() => globalThis.focusStop.blur());
  const blurred = await screenshot();
  await page.evaluate(() =>
    globalThis.focusStop.focus({ preventScroll: true })
  );

  return page.evaluate(
    async ([images, { x, y, width, height }]) => {
      // Room for the ring, but not for a tooltip that opens on focus.
      const margin = 7;
      const left = Math.max(0, Math.floor(x - margin));
      const top = Math.max(0, Math.floor(y - margin));
      const columns = Math.ceil(width + 2 * margin);
      const rows = Math.ceil(height + 2 * margin);
      const [before, after] = await Promise.all(
        images.map(async (image) => {
          const response = await fetch(`data:image/png;base64,${image}`);
          const bitmap = await createImageBitmap(await response.blob());
          const context = new OffscreenCanvas(columns, rows).getContext(
            '2d'
          ) as OffscreenCanvasRenderingContext2D;
          context.drawImage(bitmap, -left, -top);
          return context.getImageData(0, 0, columns, rows).data;
        })
      );
      const channel = (value: number) =>
        value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
      const luminance = (data: Uint8ClampedArray, index: number) =>
        0.2126 * channel(data[index] / 255) +
        0.7152 * channel(data[index + 1] / 255) +
        0.0722 * channel(data[index + 2] / 255);
      let changed = 0;
      for (let index = 0; index < before.length; index += 4) {
        const a = luminance(before, index);
        const b = luminance(after, index);
        if ((Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05) >= 3) changed++;
      }
      return changed / (4 * (width + height));
    },
    [[blurred, focused].map((image) => image.toString('base64')), box] as const
  );
}

async function checkOverlay(
  page: Page,
  opener: Locator,
  explicit: string,
  report: Report
) {
  checked.overlays++;
  await opener.focus();
  await page.keyboard.press('Enter');
  const dialog = page.locator(OPEN_DIALOG);
  await dialog.waitFor();

  await checkAxe(page, report);

  // Read the browser's own accessibility tree. Locators do not know every way to name a dialog.
  const heading = page.locator(OVERLAY).getByRole('heading').first();
  const expected =
    explicit ||
    ((await heading.textContent()) ?? '').replace(/\s+/g, ' ').trim();
  const session = await page.context().newCDPSession(page);
  const { nodes } = await session.send('Accessibility.getFullAXTree');
  await session.detach();
  const names = nodes
    .filter(({ role, ignored }) => !ignored && role?.value === 'dialog')
    .map(({ name }) => name?.value ?? '');
  if (names.length !== 1 || !names[0] || names[0] !== expected) {
    report(
      `accessible name is ${JSON.stringify(names)}, expected "${expected}"`
    );
  }

  const focusInside = await page.evaluate(
    (selector) => !!document.activeElement?.closest(selector),
    OVERLAY
  );
  if (!focusInside) report('focus stays outside');
  await checkFocus(page, report, OVERLAY);
  await checkContainment(page, dialog, report);

  await page.keyboard.press('Escape');
  // A native dialog is already closed when its `close` handlers run.
  await storybook.settle(page);
  if (await dialog.count()) {
    report('Escape does not close it');
  } else if (
    !(await opener.evaluate((element) => element === document.activeElement))
  ) {
    report('focus does not return to the opener');
  }
}

/** Tab and Shift+Tab visit the same stops, and only in the overlay. */
async function checkContainment(page: Page, dialog: Locator, report: Report) {
  // A native dialog lets Tab through to the browser's own controls and back.
  const native = await dialog.evaluate(
    ({ localName }) => localName === 'dialog'
  );
  const visited: string[][] = [];
  for (const key of ['Tab', 'Shift+Tab']) {
    const { stops, exits } = await tabThrough(page, key);
    const escaped = stops.find(({ inOverlay }) => !inOverlay);
    if (escaped) report(`${key} leaves the overlay for ${escaped.name}`);
    if (exits && !native) report(`${key} leaves the page`);
    visited.push(stops.map(({ name }) => name).sort());
  }
  if (visited[0].join() !== visited[1].join()) {
    report(`Tab visits ${visited[0]}, but Shift+Tab visits ${visited[1]}`);
  }
}
