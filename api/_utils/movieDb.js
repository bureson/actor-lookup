import fetch from 'node-fetch';

const MOVIE_API_URL = 'https://api.themoviedb.org/3';

export const SEARCH_TTL = 3600;
export const CREDITS_TTL = 86400;

export async function movieDbFetch(path, queryParams = {}) {
  const url = new URL(`${MOVIE_API_URL}${path}`);

  url.searchParams.set('api_key', process.env.MOVIEDB_API_KEY);
  Object.entries(queryParams).forEach(([key, value]) => url.searchParams.set(key, value));

  const response = await fetch(url.toString());
  if (!response.ok) {
    throw new Error('MovieDB request failed');
  }

  return response.json();
}

// the answer to "who was in movie X" is the same for everyone and barely changes,
// so let the CDN serve it: one MovieDB call per query globally, not per visitor
export function sendCached(res, data, maxAge) {
  res.setHeader(
    'Cache-Control',
    `public, max-age=60, s-maxage=${maxAge}, stale-while-revalidate=604800`
  );
  return res.status(200).json(data);
}

export function sendError(res, status, message) {
  res.setHeader('Cache-Control', 'no-store');
  return res.status(status).json({ error: message });
}
