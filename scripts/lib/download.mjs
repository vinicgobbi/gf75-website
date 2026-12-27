import { setTimeout as sleep } from 'node:timers/promises';

// Cerca de um minuto no total: as falhas do GitHub costumam durar mais que alguns segundos.
const DELAYS = [1_000, 3_000, 9_000, 20_000, 30_000];

/**
 * Baixa um arquivo. Tenta de novo nas falhas passageiras: rede, limite de acessos (429) e erros
 * do servidor (5xx). As demais, como um arquivo que não existe, falham na hora.
 */
export async function download(url, headers = {}, delays = DELAYS) {
  for (let attempt = 0; ; attempt++) {
    const { body, error, temporary } = await request(url, headers);
    if (!error) return body;
    if (!temporary || attempt >= delays.length) throw error;
    console.warn(`${error.message}; nova tentativa em ${delays[attempt] / 1000} s`);
    await sleep(delays[attempt]);
  }
}

async function request(url, headers) {
  try {
    const response = await fetch(url, {
      headers: { 'User-Agent': 'gf75-website-build', ...headers },
      signal: AbortSignal.timeout(30_000),
    });
    if (response.ok) return { body: Buffer.from(await response.arrayBuffer()) };
    return {
      error: new Error(`${url} respondeu ${response.status}`),
      temporary: response.status === 429 || response.status >= 500,
    };
  } catch (cause) {
    return { error: new Error(`Falha ao baixar ${url}`, { cause }), temporary: true };
  }
}
