/**
 * Accessibility checks for a built component Storybook.
 *
 * Usage: node tools/storybook-a11y/check.mjs <web|rsd> [story id filter]
 *
 * Every story is checked in every theme, and Canvas stories once more for each value of their
 * select controls (variant, size, placement and so on). Each state gets:
 * - an axe run
 * - a Tab walk that requires a visible focus indicator on every stop
 * - when it has an "Open ..." button: the same checks on the opened overlay, plus its accessible
 *   name (from its heading, and an explicit one without a heading), focus containment, Escape and
 *   focus return
 */
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { launchStorybook } from './storybook.mjs';

const libraries = {
  web: {
    themes: ['light', 'dark'],
    explicitName: { heading: '', label: 'Explicit name' },
  },
  rsd: {
    // One dark token set, until RSD has runtime themes (BOX-70).
    themes: ['dark'],
    explicitName: { title: '', 'aria-label': 'Explicit name' },
  },
};
const WORKERS = 6;
const OVERLAY = 'dialog-box, drawer-box, [role="dialog"]';
const OPEN_DIALOG = 'dialog[open], [role="dialog"]';

const [library, filter = ''] = process.argv.slice(2);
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
const failures = [];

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

async function checkStory(page, { story, theme }) {
  const report = (state, message) =>
    failures.push(
      `[${theme}] ${story.title}/${story.name}${
        state && ` (${state})`
      }: ${message}`
    );

  try {
    await storybook.open(page, story, theme);
    await page.addScriptTag({ content: axeSource });
    const controls = story.name === 'Canvas' ? await selectControls(page) : [];
    const hasOverlay = await checkState(page, (message) => report('', message));

    const states = controls.flatMap(({ name, options }) =>
      options.map((option) => [`${name}: ${option}`, { [name]: option }])
    );
    if (hasOverlay) states.push(['explicit name', explicitName]);
    for (const [state, args] of states) {
      // Start clean, so an overlay or focus from the last state cannot leak into this one.
      await storybook.open(page, story, theme);
      await page.addScriptTag({ content: axeSource });
      await storybook.setArgs(page, story, args);
      await checkState(page, (message) => report(state, message));
    }
  } catch (error) {
    report('', error.message);
  }
}

/** Select-style controls of the open story, without the value it already shows. */
function selectControls(page) {
  return page.evaluate(() => {
    const { story } = globalThis.__STORYBOOK_PREVIEW__.currentRender;
    return Object.values(story.argTypes)
      .filter(({ options }) => Array.isArray(options))
      .map(({ name, options }) => ({
        name,
        options: options.filter(
          (option) => option !== story.initialArgs[name] && option != null
        ),
      }));
  });
}

/** Returns whether the story has an overlay. */
async function checkState(page, report) {
  checked.states++;
  await checkAxe(page, report);
  await checkFocusStops(page, report);

  const opener = page
    .locator('#storybook-root')
    .getByRole('button', { name: /^Open / });
  if (!(await opener.count())) return false;
  await checkOverlay(page, opener, (message) =>
    report(`opened overlay: ${message}`)
  );
  return true;
}

async function checkAxe(page, report) {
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

/** Press Tab until focus returns to an earlier stop, or leaves the page for the second time. */
async function checkFocusStops(page, report, { inside } = {}) {
  await page.evaluate(() => {
    globalThis.focusStops = new Set();
    // An overlay may open with focus on a control. The next Tab still starts from there.
    let element = document.activeElement;
    while (element?.shadowRoot?.activeElement) {
      element = element.shadowRoot.activeElement;
    }
    element?.blur();
  });
  // This also finishes focus transitions.
  const screenshot = () => page.screenshot({ animations: 'disabled' });
  const before = await screenshot();
  for (let exits = 0; exits < 2; ) {
    await page.keyboard.press('Tab');
    const stop = await page.evaluate((scope) => {
      let element = document.activeElement;
      const contained = !scope || !!element?.closest(scope);
      while (element?.shadowRoot?.activeElement) {
        element = element.shadowRoot.activeElement;
      }
      if (!element || element === document.body) return 'outside';
      if (globalThis.focusStops.has(element)) return 'seen';
      globalThis.focusStops.add(element);
      element.scrollIntoView({ block: 'nearest' });
      const { x, y, width, height } = element.getBoundingClientRect();
      const label =
        element.getAttribute('aria-label') || element.textContent.trim();
      return {
        contained,
        name: `<${element.localName}> ${label.slice(0, 40)}`,
        box: { x, y, width, height },
      };
    }, inside);
    if (stop === 'seen') return;
    if (stop === 'outside') {
      // Tab starts from the last focused place, so the first stops may still be ahead.
      exits++;
      continue;
    }

    checked.focusStops++;
    if (!stop.contained) {
      report(`Tab leaves the overlay for ${stop.name}`);
      return;
    }
    const share = await focusIndicatorShare(
      page,
      [before, await screenshot()],
      stop.box
    );
    if (share < 1) {
      report(
        `unclear focus indicator on ${stop.name}: ` +
          `${Math.round(share * 100)}% of the required area`
      );
    }
  }
}

/**
 * WCAG 2.4.13 measure: pixels that change by at least 3:1 when focused, relative to the area of
 * a 2px outline around the element.
 */
function focusIndicatorShare(page, screenshots, box) {
  return page.evaluate(
    async ([images, { x, y, width, height }]) => {
      const margin = 10;
      const left = Math.max(0, Math.floor(x - margin));
      const top = Math.max(0, Math.floor(y - margin));
      const columns = Math.ceil(width + 2 * margin);
      const rows = Math.ceil(height + 2 * margin);
      const [before, after] = await Promise.all(
        images.map(async (image) => {
          const blob = await (
            await fetch(`data:image/png;base64,${image}`)
          ).blob();
          const context = new OffscreenCanvas(columns, rows).getContext('2d');
          context.drawImage(await createImageBitmap(blob), -left, -top);
          return context.getImageData(0, 0, columns, rows).data;
        })
      );
      const luminance = (data, index) =>
        [0.2126, 0.7152, 0.0722].reduce((sum, weight, channel) => {
          const value = data[index + channel] / 255;
          return (
            sum +
            weight *
              (value <= 0.04045
                ? value / 12.92
                : ((value + 0.055) / 1.055) ** 2.4)
          );
        }, 0);
      let changed = 0;
      for (let index = 0; index < before.length; index += 4) {
        const a = luminance(before, index);
        const b = luminance(after, index);
        if ((Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05) >= 3) changed++;
      }
      return changed / (4 * (width + height));
    },
    [screenshots.map((image) => image.toString('base64')), box]
  );
}

async function checkOverlay(page, opener, report) {
  checked.overlays++;
  await opener.focus();
  await page.keyboard.press('Enter');
  const dialog = page.locator(OPEN_DIALOG);
  await dialog.waitFor();

  await checkAxe(page, report);

  // Read the browser's own accessibility tree. Locators do not know every way to name a dialog.
  const heading = page.locator(OVERLAY).getByRole('heading');
  const expected = (await heading.count())
    ? (await heading.textContent()).trim()
    : 'Explicit name';
  const session = await page.context().newCDPSession(page);
  const { nodes } = await session.send('Accessibility.getFullAXTree');
  await session.detach();
  const names = nodes
    .filter(({ role, ignored }) => !ignored && role?.value === 'dialog')
    .map(({ name }) => name?.value ?? '');
  if (names.length !== 1 || names[0] !== expected) {
    report(
      `accessible name is ${JSON.stringify(names)}, expected "${expected}"`
    );
  }

  const focusInside = await page.evaluate(
    (selector) => !!document.activeElement?.closest(selector),
    OVERLAY
  );
  if (!focusInside) report('focus stays outside');
  await checkFocusStops(page, report, { inside: OVERLAY });

  await page.keyboard.press('Escape');
  if (await dialog.count()) {
    report('Escape does not close it');
  } else if (
    !(await opener.evaluate((element) => element === document.activeElement))
  ) {
    report('focus does not return to the opener');
  }
}
