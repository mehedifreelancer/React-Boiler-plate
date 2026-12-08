# Learning path

Every stage keeps the hook contracts from the README the same. You only edit
`src/hooks/*` and `src/store/*`. If you find yourself editing a component, stop —
the change belongs in a hook or the store.

## Branches

```
boilerplate (tag)
 └─ 01-rtk            cart slice
     ├─ 02-thunk      + products via createAsyncThunk
     ├─ 03-saga       + products via redux-saga (instead of thunk)
     └─ 04-rtk-query  + products via createApi (optional)
```

```bash
git checkout -b 01-rtk boilerplate
# finish stage 1, commit
git checkout -b 02-thunk 01-rtk
# ...later, saga starts from the same cart-only base:
git checkout -b 03-saga 01-rtk
```

This way you can compare thunk vs saga with `git diff 02-thunk 03-saga -- src/store src/hooks`.

---

## Stage 1 — Redux Toolkit basics (cart)

**Learn:** `configureStore`, `createSlice`, actions, immutable updates with Immer,
`useSelector`, `useDispatch`, selectors, `createSelector`.

1. Create `src/store/slices/cartSlice.js`
   - state: `{ items: [] }` where item = `{ id, title, price, thumbnail, stock, quantity }`
   - reducers: `addToCart({ product, quantity })`, `removeFromCart(id)`,
     `updateQuantity({ id, quantity })`, `clearCart()`
   - `addToCart` on an existing item increases its quantity (never above `stock`)
   - export selectors: `selectCartItems`, and with `createSelector`: `selectCartCount`, `selectCartTotal`
2. In `src/store/index.js` remove the placeholder reducer and add `cart: cartReducer`.
3. Rewrite `src/hooks/useCart.js` with `useSelector` / `useDispatch`. Keep the same return shape.

**Done when**
- Header badge updates when you click "Add to cart" on Home and on the product page.
- `/cart` shows items; +/−, remove and "Clear cart" work; totals are right.
- Redux DevTools shows `cart/addToCart` etc. and you can time-travel.

**Bonus:** persist the cart to `localStorage` (load it as `preloadedState`, save in `store.subscribe`).
Why is writing to localStorage inside a reducer a bad idea?

---

## Stage 2 — createAsyncThunk (products)

**Learn:** async thunks, `pending/fulfilled/rejected`, `extraReducers` with `builder`,
`rejectWithValue`, `condition`, request status pattern.

1. Create `src/store/slices/productsSlice.js`
   - state: `{ items: [], status: 'idle', error: null, selected: null, detailStatus: 'idle', detailError: null }`
   - `fetchProducts({ search })` → calls `searchProducts` or `getProducts` from `src/api/productsApi.js`
   - `fetchProductById(id)` → calls `getProductById`
   - handle all three states of both thunks in `extraReducers`
2. Register `products` in the store.
3. Rewrite `useProducts` and `useProduct` to dispatch the thunks and read state with `useSelector`.

**Done when**
- DevTools shows `products/fetchProducts/pending` → `.../fulfilled`.
- Turn off wifi (or change `BASE_URL` in `api/client.js`) → `rejected` and the error box shows.
- Fast typing in search: old responses never overwrite newer ones.
  (Hint: thunks return a promise with `.abort()` — call it in the `useEffect` cleanup.)

**Bonus:** use `condition` so `fetchProductById` skips the request when the product is already in `items`.
Use `delay()` from `productsApi.js` to slow requests down and watch the loader.

---

## Stage 3 — redux-saga (products, replacing thunk)

**Learn:** generator functions, `createSagaMiddleware`, effects `takeLatest`, `takeEvery`,
`call`, `put`, `select`, `debounce`, `all`, `fork`, cancellation.

1. `src/store/slices/productsSlice.js` with plain reducers (no thunks):
   `productsRequested({ search })`, `productsSucceeded(products)`, `productsFailed(error)`,
   and the same three for the detail page.
2. `src/store/sagas/productsSaga.js`
   - worker `fetchProductsWorker(action)`: `yield call(api, ...)` → `yield put(productsSucceeded(...))`, try/catch → `productsFailed`
   - watcher with `takeLatest(productsRequested.type, fetchProductsWorker)`
3. `src/store/sagas/rootSaga.js` with `yield all([...])`.
4. In `src/store/index.js` add the saga middleware (see TODO there; you can turn thunk off with
   `getDefaultMiddleware({ thunk: false })`) and `sagaMiddleware.run(rootSaga)`.
5. Hooks: dispatch `productsRequested({ search })`. Remove the `setTimeout` debounce from the hook —
   swap `takeLatest` for `debounce(300, ...)` in the saga instead.

**Done when**
- Same behaviour as Stage 2, but components and hook return values didn't change.
- Typing "phone" fast sends only one request (check the Network tab).
- `git diff 02-thunk 03-saga -- src/store src/hooks` reads like a clean side-by-side lesson.

**Bonus:** use `select` to read the cart inside a saga and log a warning when adding more than `stock`.

---

## Stage 4 (optional) — RTK Query

**Learn:** `createApi`, `fetchBaseQuery`, generated hooks, caching, `keepUnusedDataFor`.

1. `src/store/productsApi.js` with `getProducts`, `searchProducts`, `getProductById` endpoints
   (base URL `https://dummyjson.com`).
2. Add `[productsApi.reducerPath]` reducer and its middleware to the store.
3. `useProducts` / `useProduct` become thin wrappers around the generated hooks,
   mapping `isLoading/isError/data` to `{ products, status, error }`.

**Done when** going Home → Product → Home again doesn't refetch (cache hit).
