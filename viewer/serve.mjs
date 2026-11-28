// Static file server for the asset viewer.
// Serves the repository root so the viewer can fetch ../assets/ files.
// Adds GET /api/archetypes returning the CityJSON archetype library as JSON.
import { createServer } from 'node:http';
import { readFile, readdir } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const repoRoot = fileURLToPath(new URL('..', import.meta.url));
const archetypesDir = join(repoRoot, 'assets', 'typology', 'archetypes');
const port = Number(process.env.PORT || 8080);

const contentTypes = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.cityjson': 'application/json; charset=utf-8',
  '.gml': 'application/gml+xml; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8',
};

async function listArchetypes() {
  const files = (await readdir(archetypesDir)).filter((f) => f.endsWith('.cityjson'));
  const items = [];
  for (const file of files) {
    const raw = await readFile(join(archetypesDir, file), 'utf8');
    const data = JSON.parse(raw);
    const firstObject = Object.values(data.CityObjects ?? {})[0] ?? {};
    items.push({
      id: file.replace(/\.cityjson$/, ''),
      file,
      url: `/assets/typology/archetypes/${file}`,
      title: data.metadata?.title ?? file,
      tabulaCode: firstObject.attributes?.tabulaCode ?? null,
      objectCount: Object.keys(data.CityObjects ?? {}).length,
    });
  }
  items.sort((a, b) => a.id.localeCompare(b.id));
  return items;
}

createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://localhost');
    if (url.pathname === '/api/archetypes') {
      res.writeHead(200, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' });
      res.end(JSON.stringify(await listArchetypes()));
      return;
    }
    let path = normalize(join(repoRoot, decodeURIComponent(url.pathname)));
    if (!path.startsWith(repoRoot)) {
      res.writeHead(403).end('Forbidden');
      return;
    }
    if (path === repoRoot) path = join(repoRoot, 'viewer', 'index.html');
    else if (path.endsWith('/')) path = join(path, 'index.html');
    const body = await readFile(path);
    res.writeHead(200, {
      'content-type': contentTypes[extname(path)] ?? 'application/octet-stream',
      'cache-control': 'no-store',
    });
    res.end(body);
  } catch {
    res.writeHead(404).end('Not found');
  }
}).listen(port, () => {
  console.log(`Asset viewer: http://localhost:${port}/viewer/`);
});
