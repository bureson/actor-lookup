import { movieDbFetch, sendCached, sendError, CREDITS_TTL } from './_utils/movieDb.js';

// biography and birthday only live on the person details endpoint — search
// results carry name and photo at most
export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return sendError(res, 405, 'Method not allowed');
  }

  const { personId } = req.query;
  if (!/^\d+$/.test(personId || '')) {
    return sendError(res, 400, 'Missing or invalid personId');
  }

  try {
    const data = await movieDbFetch(`/person/${personId}`);
    return sendCached(res, data, CREDITS_TTL);
  } catch (err) {
    return sendError(res, 500, err.message);
  }
}
