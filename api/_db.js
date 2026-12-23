// api/_db.js
const store = globalThis.__questflow || (globalThis.__questflow = {
  users: new Map()
});

function gen_ref_code() {
  return Math.random().toString(36).slice(2, 8).toUpperCase();
}

export function get_user(user_id) {
  if (!store.users.has(user_id)) {
    store.users.set(user_id, {
      points: 0,
      level: 1,
      streak: 0,
      streak_last_date: null,
      streak_best: 0,
      quests_completed: [],
      quest_progress: {},
      achievements: [],
      games_played: 0,

      ref_code: gen_ref_code(),
      referred_by: null,
      invited_count: 0,
      ref_earned: 0
    });
  }
  return store.users.get(user_id);
}

export function save_user(user_id, data) {
  store.users.set(user_id, data);
}

export function add_points(u, amount, { ref_eligible = true } = {}) {
  u.points += amount;
  u.level = Math.floor(u.points / 100) + 1;

  if (ref_eligible && u.referred_by && amount > 0) {
    const bonus = Math.floor(amount * 0.10);
    if (bonus > 0) {
      const ref = get_user(u.referred_by);
      ref.points += bonus;
      ref.level = Math.floor(ref.points / 100) + 1;
      ref.ref_earned += bonus;
      save_user(u.referred_by, ref);
    }
  }
  return u;
}

export function find_by_ref_code(code) {
  for (const [id, u] of store.users.entries()) {
    if (u.ref_code === code) return { id, user: u };
  }
  return null;
}
