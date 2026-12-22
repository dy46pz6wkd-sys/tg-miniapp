import { createSecretKey, validate } from '@tma.js/init-data';

const BOT_TOKEN = process.env.BOT_TOKEN;
const secretKey = await createSecretKey(BOT_TOKEN);

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { initData } = req.body || {};

  if (!initData) {
    return res.status(400).json({ error: 'initData отсутствует' });
  }

  try {
    const parsed = await validate(initData, secretKey, { expiresIn: 3600 });
    res.status(200).json({
      ok: true,
      user: {
        id: parsed.user.id,
        first_name: parsed.user.first_name,
        last_name: parsed.user.last_name,
        username: parsed.user.username,
        language_code: parsed.user.language_code
      },
      auth_date: parsed.auth_date
    });
  } catch (err) {
    res.status(401).json({ error: err.message });
  }
}
