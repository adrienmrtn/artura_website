// Copies the app's catalog (lessons + image manifest + movements) into src/data/catalog.json.
// Usage: CATALOG_DIR=/path/to/artura/catalog npm run sync-catalog
// The generated file is committed, so the site builds without the app repository.
import fs from 'node:fs';
import path from 'node:path';

const dir = path.resolve(process.env.CATALOG_DIR || '../artura/catalog');
const out = path.resolve('src/data/catalog.json');

function parseCsv(text) {
  const rows = [];
  let row = [], field = '', quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') { field += '"'; i++; }
      else if (c === '"') quoted = false;
      else field += c;
    } else if (c === '"') quoted = true;
    else if (c === ',') { row.push(field); field = ''; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++;
      row.push(field); field = '';
      if (row.length > 1 || row[0] !== '') rows.push(row);
      row = [];
    } else field += c;
  }
  if (field !== '' || row.length) { row.push(field); rows.push(row); }
  const [head, ...body] = rows;
  return body.map((r) => Object.fromEntries(head.map((h, i) => [h, r[i] ?? ''])));
}

const decode = (s) => s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/\s+/g, ' ').trim();
const slugify = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const movements = parseCsv(fs.readFileSync(path.join(dir, 'movements.csv'), 'utf8')).map((m, i) => ({
  id: m.movement_id, slug: slugify(m.name), name: m.name, period: m.period, order: i
}));
const byMovement = new Map(movements.map((m) => [m.id, m]));

const manifest = parseCsv(fs.readFileSync(path.join(dir, 'images_manifest.csv'), 'utf8'));
const artworks = [];
for (const r of manifest) {
  const file = path.join(dir, 'lessons', r.slug + '.json');
  if (!fs.existsSync(file)) continue;
  if (!byMovement.has(r.movement_id)) throw new Error('Unknown movement ' + r.movement_id + ' for ' + r.slug);
  const l = JSON.parse(fs.readFileSync(file, 'utf8'));
  artworks.push({
    slug: r.slug,
    title: r.title,
    artist: r.artist,
    year: r.year,
    museum: r.museum,
    movementId: r.movement_id,
    kind: r.kind,
    image: {
      large: r.large_url, thumb: r.thumb_url, zoom: r.zoom_url,
      width: Number(r.zoom_width) || null, height: Number(r.zoom_height) || null
    },
    license: r.license,
    attributionRequired: r.attribution_required === 'yes',
    imageAuthor: decode(r.author),
    credit: decode(r.credit),
    commonsPage: r.commons_page,
    wikidata: r.wikidata_qid,
    sitelinks: Number(r.wikidata_sitelinks) || 0,
    teaser: l.teaser,
    focus: l.focus,
    lesson: l.lesson,
    quiz: l.quiz,
    facts: l.facts
  });
}

fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, JSON.stringify({ source: 'artura/catalog', movements, artworks }));
console.log(`catalog.json: ${movements.length} movements, ${artworks.length} artworks, ${(fs.statSync(out).size / 1e6).toFixed(1)} MB`);
