// api/profile.js
import { get_user_from_req } from './_auth.js';
import { get_user } from './_db.js';
import { ACHIEVEMENTS } from './_data.js';

export default async function handler(req, res) {
  let user;
  try { user = get_user_from_req(req); } catch (e) { return res.status(401).json({ error: e.message }); }

  const u = get_user(user.id);
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });

  const unlocked = ACHIEVEMENTS.filter(a => {
    if (a.condition.includes('quests_completed')) return u.quests_completed.length >= 1;
    if (a.condition.includes('total_points')) return u.points >= 100;
    if (a.condition.includes('streak')) return u.streak_best >= 7;
    return false;
  });

  return res.status(200).json({
    ok: true,
    points: u.points,
    level: u.level,
    streak: u.streak,
    streak_best: u.streak_best,
    games_played: u.games_played,
    quests_completed: u.quests_completed.length,
    invited_count: u.invited_count,
    ref_earned: u.ref_earned,
    ref_code: u.ref_code,
    achievements: unlocked
  });
}
