import assert from 'node:assert/strict';
import { beforeEach, describe, it, mock } from 'node:test';
import { download, downloadFromRepo } from './lib/download.mjs';

const URL = 'https://example.com/file';
const NO_WAIT = [0, 0, 0];

/** Simula as respostas, em ordem: um status HTTP ou um erro de rede. */
function respondWith(...results) {
  return mock.method(globalThis, 'fetch', async () => {
    const result = results.shift();
    if (result instanceof Error) throw result;
    return new Response(result === 200 ? 'ok' : 'erro', { status: result });
  });
}

describe('download', () => {
  beforeEach(() => {
    mock.restoreAll();
    mock.method(console, 'warn', () => undefined);
  });

  it('tenta de novo depois de falhas passageiras', async () => {
    const fetch = respondWith(503, 429, new TypeError('rede'), 200);

    assert.equal(`${await download(URL, {}, NO_WAIT)}`, 'ok');
    assert.equal(fetch.mock.callCount(), 4);
  });

  it('desiste depois da última tentativa', async () => {
    const fetch = respondWith(503, 503, 503, 503, 200);

    await assert.rejects(download(URL, {}, NO_WAIT), /respondeu 503/);
    assert.equal(fetch.mock.callCount(), 4);
  });

  it('não insiste quando o arquivo não existe', async () => {
    const fetch = respondWith(404, 200);

    await assert.rejects(download(URL, {}, NO_WAIT), /respondeu 404/);
    assert.equal(fetch.mock.callCount(), 1);
  });
});

describe('downloadFromRepo', () => {
  const AUTH = { Authorization: 'Bearer teste' };
  const get = () => downloadFromRepo('dono/repo', 'v1.0.0', 'a.png', AUTH, NO_WAIT);

  beforeEach(() => {
    mock.restoreAll();
    mock.method(console, 'warn', () => undefined);
  });

  it('recorre à API quando o servidor de arquivos falha, e só a ela envia o token', async () => {
    const fetch = respondWith(503, 503, 503, 503, 200);

    assert.equal(`${await get()}`, 'ok');

    const calls = fetch.mock.calls.map(({ arguments: [url, { headers }] }) => [url, headers]);
    assert.equal(calls[0][0], 'https://raw.githubusercontent.com/dono/repo/v1.0.0/a.png');
    assert.equal(calls[0][1].Authorization, undefined);
    assert.equal(calls[4][0], 'https://api.github.com/repos/dono/repo/contents/a.png?ref=v1.0.0');
    assert.equal(calls[4][1].Authorization, AUTH.Authorization);
  });

  it('não recorre à API quando o arquivo não existe', async () => {
    const fetch = respondWith(404, 200);

    await assert.rejects(get(), /respondeu 404/);
    assert.equal(fetch.mock.callCount(), 1);
  });
});
