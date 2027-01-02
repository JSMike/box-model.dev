import { test, expect } from '@playwright/test';

const pages = [
  { path: '/', heading: 'Box Model UI' },
  { path: '/about', heading: 'Building boxes' },
  { path: '/blogs', heading: 'Developer blog' },
];

for (const { path, heading } of pages) {
  test(`${path} shows its screen without errors`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', ({ message }) => errors.push(message));
    page.on('console', (message) => {
      if (message.type() === 'error') errors.push(message.text());
    });

    // Between the breakpoints. The class names for this range are the first to go missing when the two
    // StyleX compilers disagree.
    await page.setViewportSize({ width: 800, height: 900 });
    await page.goto(path);

    await expect(page.getByRole('heading', { level: 1 })).toHaveText(heading);
    await expect(page.getByRole('main')).toHaveCSS('padding-left', '32px');
    expect(errors).toEqual([]);
  });
}

test('the server sends the content', async ({ request }) => {
  const html = await (await request.get('/')).text();
  expect(html).toContain('The design system that refuses to cut corners');
});

test('a blog post opens from the list', async ({ page }) => {
  await page.goto('/blogs');
  const post = page.getByRole('heading', { level: 3 }).first();
  const title = await post.innerText();
  await page.getByRole('button', { name: 'Keep reading' }).first().click();
  await expect(page).toHaveURL(/\/blog\/.+/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(title);
});
