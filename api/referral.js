// api/referral.js
import { get_user_from_req } from './_auth.js';
import { get_user, save_user, find_by_ref_code } from './_db.js';

const BOT_USERNAME = process.env.BOT_USERNAME || 'y_miniapp_bot';
const WELCOME_BONUS = 10;

export default async function handler(req, res) {
  let tg_user;
  try { tg_user = get_user_from_req(req); } catch (e) { return res.status(401).json({ error: e.message }); }

  const u = get_user(tg_user.id);

  if (req.method === 'GET') {
    const link = `https://t.me/${BOT_USERNAME}?start=ref_${u.ref_code}`;
    return res.status(200).json({
      ok: true,
      ref_code: u.ref_code,
      link,
      invited_count: u.invited_count,
      ref_earned: u.ref_earned,
      referred_by: u.referred_by
    });
  }

  if (req.method === 'POST') {
    const { ref_code } = req.body || {};
    if (!ref_code) return res.status(400).json({ error: 'ref_code отсутствует' });
    if (u.referred_by) return res.status(400).json({ error: 'Реферер уже установлен' });
    if (u.ref_code === ref_code) return res.status(400).json({ error: 'Нельзя пригласить себя' });

    const found = find_by_ref_code(ref_code);
    if (!found) return res.status(404).json({ error: 'Реф-код не найден' });
    if (found.id === tg_user.id) return res.status(400).json({ error: 'Нельзя пригласить себя' });

    u.referred_by = found.id;
    const referrer = get_user(found.id);
    referrer.invited_count += 1;
    save_user(found.id, referrer);

    u.points += WELCOME_BONUS;
    save_user(tg_user.id, u);

    return res.status(200).json({
      ok: true,
      referred_by: found.id,
      welcome_bonus: WELCOME_BONUS,
      points: u.points
    });
  }

  return res.status(405).json({ error: 'Method not allowed' });
}
