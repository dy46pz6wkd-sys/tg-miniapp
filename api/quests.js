// api/quests.js
import { get_user_from_req } from './_auth.js';
import { get_user, save_user, add_points } from './_db.js';
import { QUESTS } from './_data.js';

function is_quest_done(u, quest) {
  if (quest.type === 'once') return u.quests_completed.includes(quest.id);
  if (quest.type === 'daily') {
    const today = new Date().toISOString().slice(0, 10);
    const p = u.quest_progress[quest.id];
    return p && p.last_ts && new Date(p.last_ts).toISOString().slice(0, 10) === today;
  }
  return false;
}

export default async function handler(req, res) {
  let user;
  try { user = get_user_from_req(req); } catch (e) { return res.status(401).json({ error: e.message }); }

  const u = get_user(user.id);

  if (req.method === 'GET') {
    const list = QUESTS.map(q => ({
      ...q,
      done: is_quest_done(u, q)
    }));
    return res.status(200).json({ ok: true, quests: list, points: u.points, level: u.level });
  }

  if (req.method === 'POST') {
    const { quest_id } = req.body || {};
    const quest = QUESTS.find(q => q.id === quest_id);
    if (!quest) return res.status(404).json({ error: 'Квест не найден' });
    if (is_quest_done(u, quest)) return res.status(400).json({ error: 'Уже выполнено' });

    add_points(u, quest.reward);
    if (quest.type === 'once') u.quests_completed.push(quest.id);
    if (quest.type === 'daily') {
      u.quest_progress[quest.id] = { count: 1, last_ts: Date.now() };
    }
    save_user(user.id, u);

    return res.status(200).json({
      ok: true,
      points: u.points,
      level: u.level,
      reward: quest.reward
    });
  }

  return res.status(405).json({ error: 'Method not allowed' });
}
