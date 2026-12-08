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

## The one rule: UI only talks to 3 hooks

Pages never import Redux. They call these hooks, and **only the hooks + `src/store/` change between stages**:

| Hook | Returns | Used by |
|---|---|---|
| `useProducts({ search })` | `{ products, status, error }` | HomePage |
| `useProduct(id)` | `{ product, status, error }` | ProductPage |
| `useCart()` | `{ items, totalCount, totalPrice, addToCart, removeFromCart, updateQuantity, clearCart }` | Header, ProductPage, CartPage |

`status` is always one of `'idle' | 'loading' | 'succeeded' | 'failed'`.

In this boilerplate, `useProducts`/`useProduct` use plain `useState` + `useEffect`, and `useCart` is a stub
(it only logs a TODO warning, so the cart stays empty). That is your starting point.

## Folder map

```
src/
  api/          client.js (fetch wrapper), productsApi.js (getProducts, searchProducts, getProductById)
  store/        index.js (configureStore, placeholder reducer)
    slices/     ← your createSlice files go here
    sagas/      ← your sagas go here (stage 3)
  hooks/        useProducts, useProduct, useCart  ← the only UI ↔ state seam
  components/   presentational, props only — don't need to touch
  pages/        HomePage, ProductPage, CartPage, NotFoundPage
  styles/       index.css
  utils/        format.js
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
