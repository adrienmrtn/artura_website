// One lesson of the catalog, for the web lessons of /learn/ (src/scripts/learn.ts). Static, generated at build.
import type { APIRoute } from 'astro';
import catalog from '../../../data/catalog.json';

export function getStaticPaths() {
  return catalog.artworks.map((a) => ({ params: { slug: a.slug } }));
}

export const GET: APIRoute = ({ params }) => {
  const a = catalog.artworks.find((x) => x.slug === params.slug)!;
  const credit = [a.imageAuthor, a.license].filter(Boolean).join(', ');
  return new Response(JSON.stringify({
    slug: a.slug, title: a.title, artist: a.artist, year: a.year, museum: a.museum, focus: a.focus,
    image: { large: a.image.large, thumb: a.image.thumb, width: a.image.width, height: a.image.height },
    lesson: a.lesson, quiz: a.quiz, facts: a.facts, credit,
  }), { headers: { 'Content-Type': 'application/json' } });
};
