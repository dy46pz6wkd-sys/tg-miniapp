import crypto from 'node:crypto';

const BOT_TOKEN = process.env.BOT_TOKEN;

function verify_init_data(init_data, bot_token) {
  const params = new URLSearchParams(init_data);
  const hash = params.get('hash');
  if (!hash) throw new Error('hash отсутствует');

  params.delete('hash');

  // Сортируем ключи по алфавиту и склеиваем "key=value" через \n
  const data_check_string = [...params.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([k, v]) => `${k}=${v}`)
    .join('\n');

  // Секретный ключ = HMAC-SHA256("WebAppData", bot_token)
  const secret_key = crypto
    .createHmac('sha256', 'WebAppData')
    .update(bot_token)
    .digest();

  // Подпись = HMAC-SHA256(secret_key, data_check_string)
  const calculated = crypto
    .createHmac('sha256', secret_key)
    .update(data_check_string)
    .digest('hex');

  if (calculated !== hash) {
    throw new Error('Подпись initData не совпадает');
  }

  // Проверяем срок действия (1 час)
  const auth_date = Number(params.get('auth_date'));
  if (!auth_date || Date.now() / 1000 - auth_date > 3600) {
    throw new Error('initData просрочен');
  }

  return params;
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { initData } = req.body || {};
  if (!initData) {
    return res.status(400).json({ error: 'initData отсутствует' });
  }

  try {
    const params = verify_init_data(initData, BOT_TOKEN);
    const user = JSON.parse(params.get('user') || '{}');

    if (!user.id) {
      return res.status(401).json({ error: 'Пользователь не найден в initData' });
    }

    res.status(200).json({
      ok: true,
      user: {
        id: user.id,
        first_name: user.first_name,
        last_name: user.last_name,
        username: user.username,
        language_code: user.language_code
      },
      auth_date: Number(params.get('auth_date'))
    });
  } catch (err) {
    res.status(401).json({ error: err.message });
  }
}
