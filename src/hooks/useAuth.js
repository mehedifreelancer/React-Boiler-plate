/**
 * Signed-in user, shared by Header, SignInPage, SignUpPage and CheckoutPage.
 *
 * Contract:
 *   useAuth() → {
 *     user: User | null,          // { id, username, email, firstName, lastName, image, accessToken }
 *     status: 'idle' | 'loading' | 'succeeded' | 'failed',
 *     error: string | null,       // e.g. "Invalid credentials"
 *     registered: User | null,    // set after a successful signUp → SignUpPage shows "Account created"
 *     signIn({ username, password, remember }),   // → api/authApi.js login()
 *     signUp({ firstName, lastName, email, username, password }),  // → register()
 *     signOut(),
 *     clearError(),
 *   }
 *
 * ─────────────────────────────────────────────────────────────
 * BOILERPLATE VERSION: a stub. Nobody is ever signed in.
 *
 * TODO (Redux): an `auth` reducer/slice with { user, status, error }.
 *   Pages react to STATE (user / registered / status / error), not to a returned
 *   promise — so the same pages work with thunk AND saga.
 *   - signIn: async (thunk or saga) → pending → call login() → fulfilled/rejected
 *   - remember: true → save user to localStorage (middleware), load it as preloadedState
 *   - signUp: async → register() → registered = new user (DummyJSON does not keep it,
 *     so sign in with the test account emilys / emilyspass afterwards)
 *   - signOut: plain action, clears user (and localStorage)
 *   - Header: show user.firstName + "Sign out" when user !== null
 * ─────────────────────────────────────────────────────────────
 */

const todo = (name) => (...args) => {
  console.warn(`[useAuth] ${name}() is not implemented yet — Redux TODO.`, ...args);
  return Promise.resolve();
};

export default function useAuth() {
  return {
    user: null,
    status: 'idle',
    error: null,
    registered: null,
    signIn: todo('signIn'),
    signUp: todo('signUp'),
    signOut: todo('signOut'),
    clearError: () => {},
  };
}
