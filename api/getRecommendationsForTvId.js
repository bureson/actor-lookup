import { movieDbFetch, sendCached, sendError, CREDITS_TTL } from './_utils/movieDb.js';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return sendError(res, 405, 'Method not allowed');
  }

  const { tvId } = req.query;
  if (!/^\d+$/.test(tvId || '')) {
    return sendError(res, 400, 'Missing or invalid tvId');
  }

  try {
    const data = await movieDbFetch(`/tv/${tvId}/recommendations`);
    return sendCached(res, data, CREDITS_TTL);
  } catch (err) {
    return sendError(res, 500, err.message);
  }
}
