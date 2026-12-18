// The list of lessons and movements, for the library of /learn/ (src/scripts/learn.ts).
import type { APIRoute } from 'astro';
import catalog from '../../data/catalog.json';

export const GET: APIRoute = () => new Response(JSON.stringify({
  movements: [...catalog.movements].sort((a, b) => a.order - b.order).map((m) => ({ id: m.id, name: m.name, period: m.period })),
  lessons: catalog.artworks.map((a) => ({ slug: a.slug, title: a.title, artist: a.artist, year: a.year, movement: a.movementId, thumb: a.image.thumb })),
}), { headers: { 'Content-Type': 'application/json' } });
