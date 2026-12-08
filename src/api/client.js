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
