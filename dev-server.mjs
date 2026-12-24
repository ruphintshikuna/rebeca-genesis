import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { POST } from './api/chat.js';

const port = Number(process.env.PORT) || 3000;

createServer(async (req, res) => {
  try {
    if (req.url === '/api/chat' && req.method === 'POST') {
      const chunks = [];
      for await (const chunk of req) chunks.push(chunk);
      const response = await POST(
        new Request(`http://localhost${req.url}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: Buffer.concat(chunks),
        }),
      );
      res.writeHead(response.status, { 'Content-Type': 'application/json' });
      res.end(await response.text());
      return;
    }
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(await readFile(new URL('./index.html', import.meta.url)));
  } catch (error) {
    console.error(error);
    res.writeHead(500).end();
  }
}).listen(port, () => console.log(`Dev server on http://localhost:${port}`));
