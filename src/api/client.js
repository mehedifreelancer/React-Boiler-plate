// Small fetch wrapper. Every API function goes through here.
// Throws an Error on network failure or non-2xx status, so thunks/sagas
// can catch it and put the message into state.

const BASE_URL = 'https://dummyjson.com';

export async function apiGet(path, params) {
  const url = new URL(BASE_URL + path);
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        url.searchParams.set(key, value);
      }
    });
  }

  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Request failed (${res.status}): ${path}`);
  }
  return res.json();
}

export async function apiPost(path, body, { token } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(BASE_URL + path, {
    method: 'POST',
    headers,
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    // DummyJSON sends { message } on 400/401, e.g. "Invalid credentials"
    const data = await res.json().catch(() => null);
    throw new Error(data?.message || `Request failed (${res.status}): ${path}`);
  }
  return res.json();
}
