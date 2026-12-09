# Redux Shop — practice boilerplate

A small e-commerce app (product list, product page, cart) with the UI already finished,
so you can spend all your time on state management:
**Redux Toolkit → createAsyncThunk → redux-saga → (optional) RTK Query**.

No React Context is used anywhere. Products come from [DummyJSON](https://dummyjson.com/docs/products).

## Run

```bash
nvm use          # uses Node 22 from .nvmrc (Node 20+ required)
npm install
npm run dev      # http://localhost:5173
```

Install the **Redux DevTools** browser extension — it works automatically with `configureStore`.

## The one rule: UI only talks to hooks

Pages never import Redux. They call these hooks, and **only the hooks + `src/store/` change between stages**:

| Hook | Returns | Used by |
|---|---|---|
| `useProducts({ search })` | `{ products, status, error }` | HomePage |
| `useProduct(id)` | `{ product, status, error }` | ProductPage |
| `useCart()` | `{ items, totalCount, totalPrice, addToCart, removeFromCart, updateQuantity, clearCart }` | Header, ProductPage, CartPage, CheckoutPage |
| `useAuth()` | `{ user, status, error, registered, signIn, signUp, signOut, clearError }` | SignInPage, SignUpPage, CheckoutPage |
| `useCheckout()` | `{ status, error, order, placeOrder, resetCheckout }` | CheckoutPage |

`status` is always one of `'idle' | 'loading' | 'succeeded' | 'failed'`.

In this boilerplate, `useProducts`/`useProduct` use plain `useState` + `useEffect`, and `useCart`, `useAuth`,
`useCheckout` are stubs (they only log a TODO warning). That is your starting point. Each stub's comment
lists what the Redux version must do.

Pages react to **state** (`user`, `registered`, `order`, `status`, `error`), not to a returned promise,
so the same pages work with thunk **and** saga.

| Route | Page | Notes |
|---|---|---|
| `/signin` | SignInPage | Real DummyJSON test login: `emilys` / `emilyspass` (`api/authApi.js` → `login`) |
| `/signup` | SignUpPage | `register` → DummyJSON echoes the user back (it is not saved) |
| `/checkout` | CheckoutPage | Contact + shipping form, delivery/payment options, product listing, totals (`utils/orderTotals.js`), `api/ordersApi.js` → `createOrder` |

Form typing stays in local state (`hooks/useForm.js`); validation is pure functions in `utils/validation.js`.

## Folder map

```
src/
  api/          client.js (apiGet, apiPost), productsApi.js, authApi.js (login, register), ordersApi.js (createOrder)
  store/        index.js (configureStore, placeholder reducer)
    slices/     ← your createSlice files go here
    sagas/      ← your sagas go here (stage 3)
  hooks/        useProducts, useProduct, useCart, useAuth, useCheckout  ← the only UI ↔ state seam
                useForm (local form state, not Redux)
  components/   presentational, props only — don't need to touch
  pages/        HomePage, ProductPage, CartPage, CheckoutPage, SignInPage, SignUpPage, NotFoundPage
  styles/       index.css
  utils/        format.js, validation.js, orderTotals.js
```

## Learning stages

See **[docs/LEARNING_PATH.md](docs/LEARNING_PATH.md)** for exercises and "done when" checks.

Full 7-day course in Bangla (printable PDF), two editions:

- JavaScript: **[docs/Redux-Course-Bangla.pdf](docs/Redux-Course-Bangla.pdf)** (sources: `docs/course/chapters/*.md`)
- TypeScript: **[docs/Redux-Course-Bangla-TS.pdf](docs/Redux-Course-Bangla-TS.pdf)** (sources: `docs/course/chapters-ts/*.md`)

Rebuild with `cd docs/course && npm install && npm run build` (both), or `npm run build:js` / `npm run build:ts`
(needs `google-chrome` and `pdftotext`).

Each stage lives on its own git branch, started from the untouched boilerplate:

```bash
git checkout -b 01-rtk boilerplate
```
