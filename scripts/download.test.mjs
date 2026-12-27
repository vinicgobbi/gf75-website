import assert from 'node:assert/strict';
import { beforeEach, describe, it, mock } from 'node:test';
import { download } from './lib/download.mjs';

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
