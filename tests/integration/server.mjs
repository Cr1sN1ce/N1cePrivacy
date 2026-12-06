import { readFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { root } from '../../scripts/project.mjs';

export async function serveFixture(port = 0) {
  const results = [];
  const requests = [];
  const fixture = root + 'tests/fixtures/';
  const server = createServer(async (request, response) => {
    const url = new URL(request.url, 'http://127.0.0.1');
    requests.push(request.method + ' ' + url.pathname);
    if (request.method === 'POST' && url.pathname === '/result') {
      try {
        let body = '';
        for await (const chunk of request) {
          body += chunk;
          if (body.length > 8192) throw new Error('Probe result is too large');
        }
        results.push({ params: url.searchParams, value: JSON.parse(body) });
        response.writeHead(204).end();
      } catch {
        response.writeHead(400).end();
      }
      return;
    }
    if (request.method !== 'GET') {
      response.writeHead(405).end();
      return;
    }
    if (url.pathname === '/') {
      response.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' }).end(readFileSync(fixture + 'index.html'));
    } else if (url.pathname === '/probe.js') {
      response.writeHead(200, { 'Content-Type': 'text/javascript; charset=utf-8' }).end(readFileSync(fixture + 'probe.js'));
    } else if (url.pathname === '/favicon.ico') {
      response.writeHead(204).end();
    } else {
      response.writeHead(404).end();
    }
  });
  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(port, '127.0.0.1', resolve);
  });
  return { server, results, requests, url: 'http://127.0.0.1:' + server.address().port };
}

if (process.argv.includes('--manual')) {
  console.log((await serveFixture(8765)).url);
}
