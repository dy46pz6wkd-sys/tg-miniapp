import { validate } from '@tma.js/init-data-node';

const BOT_TOKEN = process.env.BOT_TOKEN;

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { initData } = req.body || {};

  if (!initData) {
    return res.status(400).json({ error: 'initData отсутствует' });
  }

  try {
    // validate возвращает объект с полем user, но в некоторых версиях
    // может бросать исключение или возвращать кортеж — берём с запасом
    const parsed = validate(initData, BOT_TOKEN, { expiresIn: 3600 });

    const data = parsed && parsed.user ? parsed : (parsed && parsed[0]) || parsed;

    if (!data || !data.user) {
      return res.status(401).json({ error: 'Не удалось разобрать данные пользователя' });
    }

    res.status(200).json({
      ok: true,
      user: {
        id: data.user.id,
        first_name: data.user.first_name,
        last_name: data.user.last_name,
        username: data.user.username,
        language_code: data.user.language_code
      },
      auth_date: data.auth_date
    });
  } catch (err) {
    res.status(401).json({ error: err.message });
  }
}
