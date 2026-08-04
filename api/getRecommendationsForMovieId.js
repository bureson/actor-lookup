import { movieDbFetch, sendCached, sendError, CREDITS_TTL } from './_utils/movieDb.js';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return sendError(res, 405, 'Method not allowed');
  }

  const { movieId } = req.query;
  if (!/^\d+$/.test(movieId || '')) {
    return sendError(res, 400, 'Missing or invalid movieId');
  }

  try {
    const data = await movieDbFetch(`/movie/${movieId}/recommendations`);
    return sendCached(res, data, CREDITS_TTL);
  } catch (err) {
    return sendError(res, 500, err.message);
  }
}
