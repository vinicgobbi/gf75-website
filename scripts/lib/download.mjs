import { setTimeout as sleep } from 'node:timers/promises';

const DELAYS = [1_000, 3_000, 9_000];

/**
 * Baixa um arquivo. Tenta de novo nas falhas passageiras: rede, limite de acessos (429) e erros
 * do servidor (5xx). As demais, como um arquivo que não existe, falham na hora.
 */
export async function download(url, headers = {}, delays = DELAYS) {
  for (let attempt = 0; ; attempt++) {
    const { body, error, temporary } = await request(url, headers);
    if (!error) return body;
    if (!temporary || attempt >= delays.length) throw Object.assign(error, { temporary });
    console.warn(`${error.message}; nova tentativa em ${delays[attempt] / 1000} s`);
    await sleep(delays[attempt]);
  }
}

/**
 * Baixa um arquivo de um repositório público, em uma tag. Se o servidor de arquivos do GitHub
 * continuar falhando, o que acontece nas máquinas do GitHub Actions, recorre à API.
 */
export async function downloadFromRepo(repo, tag, path, auth = {}, delays = DELAYS) {
  try {
    return await download(`https://raw.githubusercontent.com/${repo}/${tag}/${path}`, {}, delays);
  } catch (error) {
    if (!error.temporary) throw error;
    console.warn(`${error.message}; tentando pela API`);
    return download(
      `https://api.github.com/repos/${repo}/contents/${path}?ref=${tag}`,
      { ...auth, Accept: 'application/vnd.github.raw+json' },
      delays,
    );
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
