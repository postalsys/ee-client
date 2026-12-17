import { test, expect } from './fixtures.js';

// The body view switch (Original / New content / Markdown). The views need an EmailEngine that
// knows newContentOnly and textType=markdown; against an older one the switch has to step aside and
// leave the original showing. Which of the two the stack runs is asked of the server once, so the
// suite covers whichever EE_E2E_IMAGE points at.

const body = page => page.locator('.ee-message-body');
const views = page => page.locator('.ee-body-views');

// Whether the EmailEngine under test serves the views, asked through the client itself
async function serverHasViews(page) {
    return page.evaluate(async () => {
        const client = window.__client || window.client;
        const id = client.currentMessage && client.currentMessage.id;
        try {
            await client.loadMessageBodyView(id, 'markdown');
            return true;
        } catch (error) {
            return error.statusCode !== 400 ? Promise.reject(error) : false;
        }
    });
}

test.describe('body views', () => {
    test.beforeEach(async ({ page }) => {
        // every test starts from the original view whatever an earlier one picked
        await page.addInitScript(() => localStorage.removeItem('ee-client-body-view'));
    });

    test('switch between the original, the new content and the Markdown', async ({ app, page, context }) => {
        await app.start();
        await app.openMessage('Re: Project kickoff');
        await expect(views(page)).toBeVisible();
        await expect(page.locator('.ee-body-view.ee-active')).toHaveText('Original');
        test.skip(!(await serverHasViews(page)), 'this EmailEngine has no body views; the fallback test covers it');

        // New content: the quoted history is gone and the note says so
        await page.locator('[data-body-view="new"]').click();
        await expect(page.locator('.ee-body-view-note')).toHaveText('Quoted history hidden.');
        await expect(body(page)).toContainText('Sounds good, see you Monday.');
        await expect(body(page).getByText('Shall we start the project on Monday?')).toHaveCount(0);
        await expect(page.locator('[data-body-view="new"]')).toHaveAttribute('aria-pressed', 'true');

        // Markdown: the source as text, with the quote as a quote, and a copy button
        await context.grantPermissions(['clipboard-read', 'clipboard-write']);
        await page.locator('[data-body-view="markdown"]').click();
        const source = page.locator('.ee-markdown-source');
        await expect(source).toContainText('Sounds good, see you Monday.');
        await expect(source).toContainText('> Shall we start the project on Monday?');
        await page.locator('.ee-markdown-copy').click();
        await expect(page.locator('.ee-markdown-copy')).toContainText('Copied');
        expect(await page.evaluate(() => navigator.clipboard.readText())).toContain('Sounds good, see you Monday.');

        // and back to the original, folded as before
        await page.locator('[data-body-view="original"]').click();
        await expect(body(page).locator('summary.ee-collapsed-thread-toggle')).toHaveText('Show quoted text');
        await expect(page.locator('.ee-body-view-note')).toBeHidden();
    });

    test('the chosen view is remembered for the next message', async ({ app, page }) => {
        await app.start();
        await app.openMessage('Re: Project kickoff');
        test.skip(!(await serverHasViews(page)), 'this EmailEngine has no body views');
        await page.locator('[data-body-view="new"]').click();
        await expect(page.locator('.ee-body-view-note')).toBeVisible();

        await app.openMessage('Quarterly report');
        await expect(page.locator('.ee-body-view.ee-active')).toHaveText('New content');
        // a message with nothing to remove says that, rather than looking like a view that did nothing
        await expect(page.locator('.ee-body-view-note')).toHaveText('Nothing to hide: no quoted history or signature was found in this message.');
    });

    test('sender markup in the Markdown view stays text', async ({ app, page }) => {
        await app.start();
        await app.openMessage('Re: Project kickoff');
        test.skip(!(await serverHasViews(page)), 'this EmailEngine has no body views');
        await page.locator('[data-body-view="markdown"]').click();
        await expect(page.locator('.ee-markdown-source')).toBeVisible();
        // the Markdown is shown as source: no element inside the source block
        expect(await page.locator('.ee-markdown-source *').count()).toBe(0);
    });

    test('an EmailEngine without the views keeps the original and drops the switch', async ({ app, page }) => {
        await app.start();
        await app.openMessage('Re: Project kickoff');
        test.skip(await serverHasViews(page), 'this EmailEngine has the body views');
        await page.locator('[data-body-view="new"]').click();
        await expect(views(page)).toHaveCount(0);
        await expect(body(page).locator('summary.ee-collapsed-thread-toggle')).toHaveText('Show quoted text');
    });
});
