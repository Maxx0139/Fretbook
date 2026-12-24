// All communication with the backend lives here
async function api(path, { method = 'GET', body } = {}) {
  const form = body instanceof FormData;
  const res = await fetch('/api' + path, { method,
    headers: { Authorization: 'Bearer ' + localStorage.token, ...(body && !form && { 'Content-Type': 'application/json' }) },
    body: form ? body : body && JSON.stringify(body) });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Something went wrong.');
  return data;
}
async function get(path) {
  const res = await fetch('/api' + path, { headers: { Authorization: 'Bearer ' + localStorage.token } });
  return res.ok ? res.blob() : null;
}
