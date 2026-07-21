import { movieDbFetch, sendCached, sendError, CREDITS_TTL } from './_utils/movieDb.js';

// aggregate_credits, not credits: the plain endpoint returns only the latest
// season, which would drop anyone who left a long-running show
export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return sendError(res, 405, 'Method not allowed');
  }

  const { tvId } = req.query;
  if (!/^\d+$/.test(tvId || '')) {
    return sendError(res, 400, 'Missing or invalid tvId');
  }

  try {
    const data = await movieDbFetch(`/tv/${tvId}/aggregate_credits`);
    return sendCached(res, data, CREDITS_TTL);
  } catch (err) {
    return sendError(res, 500, err.message);
  }
}
