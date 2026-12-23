import { getCollection } from 'astro:content';
import { rooms } from '../data/rooms';
import type { APIRoute } from 'astro';
export const GET: APIRoute = async ({ site }) => {
  const urls = [
    '/',
    ...(await getCollection('projects')).map(({ id }) => '/' + id + '.html'),
    ...rooms.map(([id]) => '/lab/' + id + '.html'),
  ];
  return new Response(
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
      urls.map((path) => '<url><loc>' + new URL(path, site) + '</loc></url>').join('') +
      '</urlset>',
    { headers: { 'Content-Type': 'application/xml' } },
  );
};
