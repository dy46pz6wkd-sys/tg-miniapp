// api/_data.js
export const QUESTS = [
  {
    id: 'q_first_open',
    title: 'Первый шаг',
    description: 'Открой приложение',
    reward: 10,
    type: 'once'
  },
  {
    id: 'q_daily_login',
    title: 'Ежедневный вход',
    description: 'Заходи каждый день',
    reward: 5,
    type: 'daily'
  },
  {
    id: 'q_invite_friend',
    title: 'Пригласи друга',
    description: 'Отправь ссылку другу',
    reward: 25,
    type: 'once'
  },
  {
    id: 'q_play_3_games',
    title: 'Игрок',
    description: 'Сыграй 3 мини-игры',
    reward: 15,
    type: 'once'
  },
  {
    id: 'q_3_days_streak',
    title: 'Постоянство',
    description: 'Заходи 3 дня подряд',
    reward: 30,
    type: 'once'
  }
];

export const ACHIEVEMENTS = [
  { id: 'a_first_quest', title: 'Новичок', condition: 'quests_completed >= 1' },
  { id: 'a_10_quests', title: 'Активист', condition: 'quests_completed >= 10' },
  { id: 'a_100_points', title: 'Сотня', condition: 'total_points >= 100' },
  { id: 'a_streak_7', title: 'Неделя', condition: 'streak >= 7' }
];

export const GAME_CONFIG = {
  name: 'Реакция',
  duration_ms: 3000,
  points_per_hit: 5,
  max_hits: 20
};
