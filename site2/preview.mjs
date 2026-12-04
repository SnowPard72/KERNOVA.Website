import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';

const html = 'text/html; charset=utf-8';
const markdown = 'text/plain; charset=utf-8';
const files = new Map([
  ['/site/', ['index.html', html]],
  ['/site/styles.css', ['styles.css', 'text/css; charset=utf-8']],
  ['/site/app.js', ['app.js', 'text/javascript; charset=utf-8']],
  ['/site/snow.js', ['snow.js', 'text/javascript; charset=utf-8']],
  ['/site/assets/snow-leopard-hero.webp', ['assets/snow-leopard-hero.webp', 'image/webp']],
  ...[
    'ARCHITETTURA/00-FONDAMENTI/00-INDICE-GENERALE.md', 'ARCHITETTURA/90-ARCHIVIO/_INDEX/A001-07-NEXT-ARCHITECTURE-PHASES.md',
    'ARCHITETTURA/03-TARGET-STUDIO/A001-02-STUDIO-MASTER-ARCHITECTURE-VISION.md',
    'ARCHITETTURA/90-ARCHIVIO/docs/10-HARDWARE-ROADMAP.md', 'ARCHITETTURA/90-ARCHIVIO/docs/09-BENCHMARK-PLAN.md',
    'ARCHITETTURA/14-DIAGRAMMI/SCHEMI-ARCHITETTURA/M7-C11.CUDA.COLLAUDO.md',
    'ARCHITETTURA/14-DIAGRAMMI/SCHEMI-ARCHITETTURA/C01-UPLOAD-CAS-STUDIO.md',
    'ARCHITETTURA/14-DIAGRAMMI/SCHEMI-ARCHITETTURA/F04-CONFRONTO-APERTURA-STUDIO.md',
  ].map(file => ['/' + file, ['../' + file, markdown]]),
  ...['M7-C11.CUDA.COLLAUDO.png', 'C01-UPLOAD-CAS-STUDIO.png', 'F04-CONFRONTO-APERTURA-STUDIO.png']
    .map(file => ['/ARCHITETTURA/14-DIAGRAMMI/SCHEMI-ARCHITETTURA/' + file,
      ['../../ARCHITETTURA/50-PRESENTAZIONE/DIAGRAMMI/SCHEMI-ARCHITETTURA/' + file, 'image/png']]),
]);

createServer(async (request, response) => {
  const url = new URL(request.url, 'http://127.0.0.1');
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    response.writeHead(405, { Allow: 'GET, HEAD' }).end();
    return;
  }
  if (url.pathname === '/' || url.pathname === '/site') {
    response.writeHead(302, { Location: '/site/' }).end();
    return;
  }
  const file = files.get(url.pathname);
  if (!file) {
    response.writeHead(404).end('Pagina non disponibile');
    return;
  }
  try {
    const bytes = await readFile(new URL(file[0], import.meta.url));
    response.writeHead(200, { 'Content-Type': file[1], 'X-Content-Type-Options': 'nosniff' });
    response.end(request.method === 'HEAD' ? undefined : bytes);
  } catch {
    response.writeHead(404).end('File non disponibile');
  }
}).listen(8080, '127.0.0.1', () => process.stdout.write('http://127.0.0.1:8080/site/\n'));
