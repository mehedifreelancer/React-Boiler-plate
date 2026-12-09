import { apiPost } from './client';

/**
 * DummyJSON auth (https://dummyjson.com/docs/auth).
 * Test account that really works:  username "emilys" / password "emilyspass"
 *
 * login → { id, username, email, firstName, lastName, gender, image, accessToken, refreshToken }
 * Wrong username/password → throws Error("Invalid credentials").
 */
export function login({ username, password }) {
  return apiPost('/auth/login', { username, password, expiresInMins: 60 });
}

/**
 * DummyJSON does not really save new users. /users/add echoes the user back
 * with a new id, which is enough to practise the sign-up flow.
 * register → { id, firstName, lastName, email, username, ... }
 */
export function register({ firstName, lastName, email, username, password }) {
  return apiPost('/users/add', { firstName, lastName, email, username, password });
}
