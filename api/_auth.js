import crypto from 'node:crypto';

const BOT_TOKEN = process.env.BOT_TOKEN;

export function verify_init_data(init_data) {
  const params = new URLSearchParams(init_data);
  const hash = params.get('hash');
  if (!hash) throw new Error('hash отсутствует');
  params.delete('hash');

  const data_check_string = [...params.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([k, v]) => `${k}=${v}`)
    .join('\n');

  const secret_key = crypto
    .createHmac('sha256', 'WebAppData')
    .update(BOT_TOKEN)
    .digest();

  const calculated = crypto
    .createHmac('sha256', secret_key)
    .update(data_check_string)
    .digest('hex');

  if (calculated !== hash) throw new Error('Подпись initData не совпадает');

  const auth_date = Number(params.get('auth_date'));
  if (!auth_date || Date.now() / 1000 - auth_date > 3600) {
    throw new Error('initData просрочен');
  }

  return params;
}

export function get_user_from_req(req) {
  const initData = req.headers['x-telegram-init-data'] || (req.body && req.body.initData);
  if (!initData) throw new Error('initData отсутствует');
  const params = verify_init_data(initData);
  const user = JSON.parse(params.get('user') || '{}');
  if (!user.id) throw new Error('нет user.id');
  return user;
}
