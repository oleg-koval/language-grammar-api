const { createServer } = require('node:http');
const { afterEach, beforeEach, describe, it } = require('node:test');
const assert = require('node:assert/strict');
const LanguageToolClient = require('../lib/index');

describe('HTTP behaviour', () => {
  let server;
  let requests;
  let reply;
  let client;

  beforeEach(async () => {
    requests = [];
    reply = { status: 200, body: '{"ok":true}' };
    server = createServer((req, res) => {
      const { pathname, searchParams } = new URL(req.url, 'http://localhost');
      requests.push({
        method: req.method,
        path: pathname,
        params: Object.fromEntries(searchParams),
        accept: req.headers.accept,
      });
      if (reply === 'drop') return req.socket.destroy();
      res.writeHead(reply.status, reply.headers);
      return res.end(reply.body);
    });
    await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
    client = new LanguageToolClient({ endpoint: `http://127.0.0.1:${server.address().port}/api/v2` });
  });

  afterEach(() => {
    server.closeAllConnections();
    server.close();
  });

  it('gets the languages', async () => {
    reply.body = '[{"code":"en"}]';
    assert.deepEqual(await client.languages(), [{ code: 'en' }]);
    assert.deepEqual(requests, [{ method: 'GET', path: '/api/v2/languages', params: {}, accept: 'application/json' }]);
  });

  it('posts the text to check as query parameters, leaving out undefined ones', async () => {
    const params = { text: 'Tom & Jérôme + 100% "ok"?\n', language: 'en-US' };
    assert.deepEqual(await client.check({ ...params, motherTongue: undefined }), { ok: true });
    assert.deepEqual(requests, [{ method: 'POST', path: '/api/v2/check', params, accept: 'application/json' }]);
  });

  [400, 500].forEach(status => {
    it(`resolves check() with the body of a ${status}`, async () => {
      reply = { status, body: 'Error: Missing parameter' };
      assert.equal(await client.check({}), 'Error: Missing parameter');
    });
  });

  it('rejects an unexpected status without retrying', async () => {
    reply = { status: 503, body: 'busy' };
    await assert.rejects(client.languages(), {
      name: 'UnexpectedStatusCodeError',
      message: /^Unexpected status code: 503, Body: busy, Options: \{.*"url":"\/languages"/,
    });
    assert.equal(requests.length, 1);
  });

  it('does not follow a redirected check()', async () => {
    reply = { status: 302, headers: { location: '/elsewhere' } };
    await assert.rejects(client.check({ text: 'a' }), /Unexpected status code: 302/);
    assert.equal(requests.length, 1);
  });

  it('resolves an empty body as undefined', async () => {
    reply.body = '';
    assert.equal(await client.languages(), undefined);
  });

  it('rejects when the connection drops, without retrying', async () => {
    reply = 'drop';
    await assert.rejects(client.languages());
    assert.equal(requests.length, 1);
  });
});
