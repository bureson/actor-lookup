import { movieDbFetch, sendCached, sendError, SEARCH_TTL } from './_utils/movieDb.js';

// movies and people in one request — used while the mode is still undecided and
// the UI needs both lists; once a mode is picked, searchMovie/searchCast are tighter
export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return sendError(res, 405, 'Method not allowed');
  }

  const { search } = req.query;
  if (!search) {
    return sendError(res, 400, 'Missing search');
  }

  try {
    const data = await movieDbFetch('/search/multi', { query: search, include_adult: false });
    return sendCached(res, data, SEARCH_TTL);
  } catch (err) {
    return sendError(res, 500, err.message);
  }
}
