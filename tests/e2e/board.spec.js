import { randomUUID } from 'node:crypto';
import { test, expect } from '@playwright/test';

async function postIdea(page, title) {
  await page.getByLabel('Title (required)').fill(title);
  await page.getByLabel('Description (optional)').fill('A product improvement');
  await page.getByRole('button', { name: 'Post Idea', exact: true }).click();
  return page.getByRole('article').filter({ has: page.getByRole('heading', { name: title, exact: true }) });
}

test('anonymous customers post and read saved Ideas, Vote totals, Status and duplicate notes', async ({ page }) => {
  const title = `Idea ${randomUUID()}`;
  await page.goto('/');
  const idea = await postIdea(page, title);
  await expect(idea).toContainText('A product improvement');
  await expect(idea).toContainText('Status: Open');
  await expect(idea).toContainText('Votes: 0');
  await page.reload();
  await expect(idea).toBeVisible();

  // T1 has no Status update API or duplicate-note storage yet.
  await page.route('**/api/ideas', async (route) => {
    const response = await route.fetch();
    const saved = await response.json();
    const statuses = ['Open', 'Planned', 'In progress', 'Shipped', 'Declined'];
    await route.fulfill({
      json: statuses.map((status, index) => ({
        ...saved.find((entry) => entry.title === title),
        id: index + 1,
        title: `${title} ${status}`,
        status,
        votes: 3,
        duplicate_note: status === 'Declined' ? 'duplicate' : null,
      })),
    });
  });
  await page.reload();
  for (const status of ['Open', 'Planned', 'In progress', 'Shipped', 'Declined']) {
    const savedIdea = page.getByRole('article').filter({ hasText: `${title} ${status}` });
    await expect(savedIdea).toContainText(`Status: ${status}`);
    await expect(savedIdea).toContainText('Votes: 3');
  }
  await expect(page.getByText('Note: duplicate', { exact: true })).toBeVisible();
});

test('the same browser retains one Vote per Idea across visits and can Vote on another Idea', async ({ page, context }) => {
  await page.goto('/');
  await expect(page.getByText('This is not a per-person guarantee:', { exact: false })).toBeVisible();
  const first = await postIdea(page, `First ${randomUUID()}`);
  await first.getByRole('button').click();
  await expect(first).toContainText('Votes: 1');
  const token = (await context.cookies()).find((cookie) => cookie.name === 'voter_token');
  expect(token).toBeTruthy();

  await page.goto('about:blank');
  await page.goto('/');
  await expect(first).toContainText('Votes: 1');
  await first.getByRole('button').click();
  await expect(first.getByRole('button')).toBeEnabled();
  await expect(first).toContainText('Votes: 1');
  const second = await postIdea(page, `Second ${randomUUID()}`);
  await second.getByRole('button').click();
  await expect(second).toContainText('Votes: 1');
  expect((await context.cookies()).find((cookie) => cookie.name === 'voter_token').value).toBe(token.value);
  await page.reload();
  await expect(first).toContainText('Votes: 1');
  await expect(second).toContainText('Votes: 1');
});

test('failed loading, posting and voting show errors without unsaved success', async ({ page }) => {
  await page.route('**/api/ideas', (route) => route.fulfill({
    status: 503,
    json: { error: 'Board unavailable' },
  }));
  await page.goto('/');
  await expect(page.getByRole('alert')).toHaveText('Could not load Ideas: Board unavailable');
  await expect(page.getByRole('article')).toHaveCount(0);
  await expect(page.getByText('No Ideas yet.', { exact: false })).not.toBeVisible();
  await page.unroute('**/api/ideas');
  await page.reload();
  await expect(page.getByRole('button', { name: 'Post Idea', exact: true })).toBeEnabled();
  const title = `Retry ${randomUUID()}`;
  await page.route('**/api/ideas', (route) => route.fulfill({
    status: 400,
    json: { error: 'title is required' },
  }));
  const idea = await postIdea(page, title);
  await expect(page.getByRole('alert')).toHaveText('Could not post your Idea: title is required');
  await expect(idea).toHaveCount(0);
  await expect(page.getByLabel('Title (required)')).toHaveValue(title);
  await page.unroute('**/api/ideas');
  await page.getByRole('button', { name: 'Post Idea', exact: true }).click();
  await expect(idea).toContainText('Votes: 0');
  await page.route('**/api/ideas/*/vote', (route) => route.abort());
  await idea.getByRole('button').click();
  await expect(idea.getByRole('alert')).toContainText('Could not save your Vote:');
  await expect(idea).toContainText('Votes: 0');
  await expect(idea.getByRole('button')).toBeEnabled();
  await page.unroute('**/api/ideas/*/vote');
  await idea.getByRole('button').click();
  await expect(idea).toContainText('Votes: 1');
});
