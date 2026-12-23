// api/streak.js
import { get_user_from_req } from './_auth.js';
import { get_user, save_user, add_points } from './_db.js';
import { today_str, yesterday_str } from './_dates.js';

const BASE_REWARD = 5;
const MAX_STREAK_REWARD = 7;
const MILESTONE_BONUS = { 3: 15, 7: 50, 14: 100, 30: 300 };

export function process_daily_login(user_id) {
  const u = get_user(user_id);
  const today = today_str();
  const yesterday = yesterday_str();

  if (u.streak_last_date === today) {
    return { already: true, streak: u.streak, reward: 0, user: u };
  }

  if (u.streak_last_date === yesterday) {
    u.streak += 1;
  } else {
    u.streak = 1;
  }

  u.streak_last_date = today;
  if (u.streak > u.streak_best) u.streak_best = u.streak;

  const base = BASE_REWARD * Math.min(u.streak, MAX_STREAK_REWARD);
  const milestone = MILESTONE_BONUS[u.streak] || 0;
  const reward = base + milestone;

  add_points(u, reward, { ref_eligible: false });
  save_user(user_id, u);

  return {
    already: false,
    streak: u.streak,
    best: u.streak_best,
    reward,
    milestone,
    user: u
  };
}

export default async function handler(req, res) {
  let user;
  try { user = get_user_from_req(req); } catch (e) { return res.status(401).json({ error: e.message }); }

  const result = process_daily_login(user.id);
  return res.status(200).json({
    ok: true,
    already_claimed: result.already,
    streak: result.streak,
    best: result.best,
    reward: result.reward,
    milestone: result.milestone || 0,
    points: result.user.points,
    level: result.user.level
  });
}
