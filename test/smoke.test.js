// Smoke tests for the API-only (no DOM) side of the client: the package loads in Node,
// builds requests the way EmailEngine expects and reports server errors usefully.
// The UI half needs a DOM and is not covered here.

import { describe, it, beforeEach, afterEach, mock } from 'node:test';
import assert from 'node:assert/strict';

import EmailEngineClient, { EmailEngineClient as NamedClient, createEmailEngineClient } from '../index.js';

function jsonResponse(body, status = 200, statusText = 'OK') {
    return {
        ok: status >= 200 && status < 300,
        status,
        statusText,
        json: async () => body
    };
}

describe('ee-client', () => {
    let fetchMock;

    beforeEach(() => {
        fetchMock = mock.method(globalThis, 'fetch', async () => jsonResponse({ mailboxes: [{ path: 'INBOX' }] }));
        mock.method(console, 'error', () => {});
    });

    afterEach(() => {
        mock.restoreAll();
    });

    it('exports the class as default and named, plus the factory', () => {
        assert.equal(EmailEngineClient, NamedClient);
        assert.equal(typeof createEmailEngineClient, 'function');
    });

    it('factory rejects missing options and a missing account', () => {
        assert.throws(() => createEmailEngineClient(), /Invalid options/);
        assert.throws(() => createEmailEngineClient({ apiUrl: 'http://ee.test' }), /Account identifier is required/);
    });

    it('creates an API-only client without a DOM', () => {
        const client = createEmailEngineClient({ apiUrl: 'http://ee.test', account: 'acc', accessToken: 'tok' });
        assert.equal(client.container, null);
        assert.equal(client.pageSize, 20);
        client.destroy();
    });

    it('sends an authenticated request with the account id encoded', async () => {
        const client = new EmailEngineClient({ apiUrl: 'http://ee.test', account: 'a/b#c', accessToken: 'tok' });
        const folders = await client.loadFolders();

        assert.deepEqual(folders, [{ path: 'INBOX' }]);
        assert.equal(fetchMock.mock.callCount(), 1);
        const [url, options] = fetchMock.mock.calls[0].arguments;
        assert.equal(url, 'http://ee.test/v1/account/a%2Fb%23c/mailboxes');
        assert.equal(options.method, 'GET');
        assert.equal(options.headers.Authorization, 'Bearer tok');
        client.destroy();
    });

    it('asks for the short message list only when told to', async () => {
        fetchMock.mock.mockImplementation(async () => jsonResponse({ messages: [] }));
        const asked = async compactList => {
            const client = new EmailEngineClient({ apiUrl: 'http://ee.test', account: 'acc', compactList });
            await client.loadMessages('INBOX');
            client.destroy();
            return new URL(fetchMock.mock.calls.at(-1).arguments[0]).searchParams.get('compact');
        };

        assert.equal(await asked(undefined), null);
        assert.equal(await asked(true), 'true');
    });

    it('shows a paperclip and a preview from either form of a list entry', () => {
        const client = new EmailEngineClient({ apiUrl: 'http://ee.test', account: 'acc' });
        const row = entry => client._messageItemHtml({ id: 'm1', date: '2026-01-01T00:00:00.000Z', ...entry }, false);
        const clip = /ee-attachment-indicator/;

        assert.match(row({ hasAttachments: true }), clip);
        assert.doesNotMatch(row({ hasAttachments: false }), clip);
        // an older server lists the attachments instead
        assert.match(row({ attachments: [{ id: 'a' }] }), clip);
        assert.doesNotMatch(row({ attachments: [{ id: 'a', embedded: true }] }), clip);
        assert.doesNotMatch(row({}), clip);

        assert.match(row({ preview: 'Tom & Jerry' }), /ee-message-preview">Tom &amp; Jerry</);
        assert.doesNotMatch(row({}), /ee-message-preview/);
        client.destroy();
    });

    it('carries the server message of a failed request', async () => {
        fetchMock.mock.mockImplementation(async () =>
            jsonResponse({ statusCode: 503, error: 'Service Unavailable', message: 'Requested account is not yet initialized' }, 503, 'Service Unavailable')
        );
        const client = new EmailEngineClient({ apiUrl: 'http://ee.test', account: 'acc' });

        await assert.rejects(client.loadFolders(), error => {
            assert.equal(error.statusCode, 503);
            assert.equal(client._errorMessage(error), 'Requested account is not yet initialized');
            return true;
        });
        client.destroy();
    });

    it('marks transport failures as network errors', async () => {
        fetchMock.mock.mockImplementation(async () => {
            throw new TypeError('fetch failed');
        });
        const client = new EmailEngineClient({ apiUrl: 'http://ee.test', account: 'acc' });

        await assert.rejects(client.apiRequest('GET', '/v1/account/acc'), error => {
            assert.equal(error.isNetworkError, true);
            return true;
        });
        client.destroy();
    });

    it('escapes HTML special characters', () => {
        const client = new EmailEngineClient({ account: 'acc' });
        assert.equal(client.escapeHtml(`<a href="x">'&'</a>`), '&lt;a href=&quot;x&quot;&gt;&#39;&amp;&#39;&lt;/a&gt;');
        assert.equal(client.escapeHtml(null), '');
        client.destroy();
    });

    it('titles the message list with the escaped folder name', () => {
        const client = new EmailEngineClient({ account: 'acc' });
        client.folders = [{ path: 'X', name: '<img src=x onerror=alert(1)>' }];

        const header = client._messageListHeader('X');
        assert.ok(header.includes('&lt;img src=x onerror=alert(1)&gt;'));
        assert.ok(!header.includes('<img'));
        assert.match(client._messageListHeader('missing'), /<span class="ee-pane-title">Messages<\/span>/);
        client.destroy();
    });

    it('renders the one-time passcode box, naming the site only when authenticated', () => {
        const client = new EmailEngineClient({ account: 'acc' });

        assert.equal(client.renderOtpBox(undefined), '');
        assert.equal(client.renderOtpBox({ code: '', origin: 'https://example.com' }), '');

        const verified = client.renderOtpBox({ code: '600686', origin: 'https://login.example.com', authenticated: true });
        assert.equal((verified.match(/class="ee-otp-char"/g) || []).length, 6);
        assert.match(verified, /Code requested for <span class="ee-otp-site">login\.example\.com<\/span>/);
        assert.doesNotMatch(verified, /could not be verified/);

        const unverified = client.renderOtpBox({ code: '600686', origin: 'https://bank.example', authenticated: false });
        assert.doesNotMatch(unverified, /bank\.example/);
        assert.match(unverified, /could not be verified/);

        // a long or punctuated code is one escaped block, not tiles
        const long = client.renderOtpBox({ code: '<b>"x"</b>-123', origin: 'https://example.com', authenticated: true });
        assert.doesNotMatch(long, /ee-otp-char/);
        assert.doesNotMatch(long, /<b>/);
        assert.match(long, /&lt;b&gt;&quot;x&quot;&lt;\/b&gt;-123/);
        client.destroy();
    });

    it('starts the keep-alive timer only for sess_ tokens and destroy() clears it', () => {
        const plain = new EmailEngineClient({ account: 'acc', accessToken: 'tok' });
        assert.equal(plain.keepAliveTimer, null);
        plain.destroy();

        const session = new EmailEngineClient({ account: 'acc', accessToken: 'sess_abc' });
        assert.notEqual(session.keepAliveTimer, null);
        session.destroy();
        assert.equal(session.keepAliveTimer, null);
    });

    describe('body views', () => {
        it('loads the new content and the Markdown views with the query EmailEngine expects', async () => {
            fetchMock.mock.mockImplementation(async () => jsonResponse({ id: 'm1', text: { markdown: '# hi', removed: { quotes: true, signature: false } } }));
            const client = new EmailEngineClient({ apiUrl: 'http://ee.test', account: 'acct' });

            const markdown = await client.loadMessageBodyView('m1', 'markdown');
            assert.deepEqual(markdown, { markdown: '# hi', removed: { quotes: true, signature: false } });
            assert.match(fetchMock.mock.calls.at(-1).arguments[0], /\/v1\/account\/acct\/message\/m1\?textType=markdown$/);

            await client.loadMessageBodyView('m1', 'new');
            assert.match(fetchMock.mock.calls.at(-1).arguments[0], /\/message\/m1\?webSafeHtml=true&newContentOnly=true$/);

            await assert.rejects(client.loadMessageBodyView('m1', 'original'), /view must be/);
            client.destroy();
        });

        it('offers the views asked for, and opens the first one unless another is named', () => {
            const all = new EmailEngineClient({ apiUrl: 'http://ee.test', account: 'acct' });
            assert.deepEqual(all.bodyViews, ['original', 'new', 'markdown']);
            assert.equal(all.bodyView, 'original');
            all.destroy();

            const some = new EmailEngineClient({
                apiUrl: 'http://ee.test',
                account: 'acct',
                bodyViews: ['markdown', 'bogus', 'new', 'markdown'],
                defaultBodyView: 'new'
            });
            assert.deepEqual(some.bodyViews, ['markdown', 'new']);
            assert.equal(some.bodyView, 'new');
            some.destroy();

            const none = new EmailEngineClient({ apiUrl: 'http://ee.test', account: 'acct', bodyViews: ['bogus'], defaultBodyView: 'markdown' });
            assert.deepEqual(none.bodyViews, ['original']);
            assert.equal(none.bodyView, 'original');
            none.destroy();
        });

        it('says what the new content view removed', () => {
            const client = new EmailEngineClient({ apiUrl: 'http://ee.test', account: 'acct' });
            assert.equal(client._removedNote({ quotes: true, signature: true }), 'Quoted history and signature hidden.');
            assert.equal(client._removedNote({ quotes: true, signature: false }), 'Quoted history hidden.');
            assert.equal(client._removedNote({ quotes: false, signature: true }), 'Signature hidden.');
            assert.match(client._removedNote({ quotes: false, signature: false }), /^Nothing to hide/);
            assert.match(client._removedNote(undefined), /^Nothing to hide/);
            client.destroy();
        });
    });
});
