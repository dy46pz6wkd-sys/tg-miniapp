// api/game.js
import { get_user_from_req } from './_auth.js';
import { get_user, save_user, add_points } from './_db.js';
import { GAME_CONFIG } from './_data.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  let user;
  try { user = get_user_from_req(req); } catch (e) { return res.status(401).json({ error: e.message }); }

  const u = get_user(user.id);
  const { hits } = req.body || {};

  if (typeof hits !== 'number' || hits < 0 || hits > GAME_CONFIG.max_hits) {
    return res.status(400).json({ error: 'Некорректный результат' });
  }

  const earned = hits * GAME_CONFIG.points_per_hit;
  add_points(u, earned);
  u.games_played += 1;
  save_user(user.id, u);

  return res.status(200).json({
    ok: true,
    points: u.points,
    level: u.level,
    earned,
    games_played: u.games_played
  });
}
