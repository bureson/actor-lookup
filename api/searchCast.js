import { movieDbFetch, sendCached, sendError, SEARCH_TTL } from './_utils/movieDb.js';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return sendError(res, 405, 'Method not allowed');
  }

  const { search } = req.query;
  if (!search) {
    return sendError(res, 400, 'Missing search');
  }

  try {
    const data = await movieDbFetch('/search/person', { query: search });
    return sendCached(res, data, SEARCH_TTL);
  } catch (err) {
    return sendError(res, 500, err.message);
  }
}
