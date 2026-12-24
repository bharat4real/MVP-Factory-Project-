#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const appsDir = path.join(root, 'apps');
const distDir = path.join(root, 'dist');

fs.rmSync(distDir, { recursive: true, force: true });
fs.mkdirSync(distDir, { recursive: true });

const allEntries = fs
  .readdirSync(appsDir, { withFileTypes: true })
  .filter((d) => d.isDirectory())
  .map((d) => d.name)
  .sort();

const liveApps = allEntries.filter((name) => name !== '_template');
const built = [];

for (const slug of allEntries) {
  const src = path.join(appsDir, slug);
  const dest = path.join(distDir, slug);
  fs.cpSync(src, dest, { recursive: true });

  let title = slug;
  const manifestPath = path.join(src, 'manifest.json');
  if (fs.existsSync(manifestPath)) {
    try {
      const m = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
      if (m.name) title = m.name;
    } catch {}
  }
  built.push({ slug, title, isTemplate: slug === '_template' });
}

const listed = liveApps.length > 0 ? built.filter((b) => !b.isTemplate) : built;

const cards = listed
  .map(
    (item) => `
    <a class="card" href="./${item.slug}/">
      <strong>${item.title}</strong>
      <span>./${item.slug}/</span>
    </a>`
  )
  .join('\n');

const portalHtml = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>MVP Factory — Live Previews</title>
    <style>
      :root { color-scheme: light dark; }
      body {
        margin: 0;
        padding: 28px 16px;
        font-family: system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif;
        background: light-dark(#f8fafc, #0f172a);
        color: light-dark(#0f172a, #f8fafc);
      }
      main { max-width: 640px; margin: 0 auto; }
      h1 { font-size: 1.5rem; margin: 0 0 6px; }
      p { margin: 0 0 20px; color: light-dark(#475569, #94a3b8); font-size: 0.95rem; }
      .grid { display: grid; gap: 12px; }
      .card {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 12px;
        padding: 16px;
        border-radius: 12px;
        text-decoration: none;
        color: inherit;
        background: light-dark(#ffffff, #1e293b);
        border: 1px solid light-dark(#e2e8f0, #334155);
      }
      .card span { color: light-dark(#2563eb, #60a5fa); font-size: 0.85rem; }
    </style>
  </head>
  <body>
    <main>
      <h1>MVP Factory — Live Previews</h1>
      <p>${listed.length} build${listed.length === 1 ? '' : 's'} deployed automatically at ₹0 cost.</p>
      <div class="grid">
        ${cards}
      </div>
    </main>
  </body>
</html>
`;

fs.writeFileSync(path.join(distDir, 'index.html'), portalHtml, 'utf8');
fs.writeFileSync(path.join(distDir, '.nojekyll'), '', 'utf8');
fs.writeFileSync(
  path.join(distDir, 'apps.json'),
  JSON.stringify(listed.map((b) => b.slug), null, 2) + '\n',
  'utf8'
);

console.log(`Built dist/ portal with ${listed.length} app(s): ${listed.map((b) => b.slug).join(', ')}`);
