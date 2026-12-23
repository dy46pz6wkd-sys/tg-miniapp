// api/_dates.js
export function today_str() {
  return new Date().toISOString().slice(0, 10);
}

export function yesterday_str() {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return d.toISOString().slice(0, 10);
}
