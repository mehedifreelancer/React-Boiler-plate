# ভাগ ২ · Mid {.part}

Selector, middleware, আর thunk দিয়ে async।

<div class="part-days"><div><b>Day 3</b>Selector + Middleware</div><div><b>Day 4</b>Thunk</div><div><b>Day 5</b>Thunk advanced</div></div>

# Day 3 · Selector + Middleware

<p class="subtitle">কী store এ রাখবে, কী হিসাব করবে। আর dispatch ও reducer এর মাঝে ঢোকা।</p>

<div class="goal">

**🎯 লক্ষ্য:** derived data · `createSelector` · middleware `store => next => action` · cart `localStorage` এ

</div>

## ৩.১ Derived data store এ রাখবে না

```js
{ items: [...], totalCount: 3, totalPrice: 1112.97 }   // ❌ প্রতিটা reducer এ total sync রাখতে হবে
{ items: [...] }                                       // ✅ total → selector এ হিসাব
```

**নিয়ম:** Store এ minimum data। Total, filtered/sorted list, "in stock?" → selector।

## ৩.২ যে selector re-render ঘটায়

```js
const selectCartSummary = (state) => ({ count: ..., total: ... });  // ❌ প্রতিবার নতুন object
```

`{} === {}` → `false`, তাই **প্রতিটা** action এ re-render। Console warning: *"Selector unknown returned a different result..."*। `.map`, `.filter`, `.sort` ও একই সমস্যা।

## ৩.৩ `createSelector` (memoize)

Input একই থাকলে আগের result (একই reference) ফেরত দেয়।

```js
import { createSlice, createSelector } from '@reduxjs/toolkit';

export const selectCartItems = (state) => state.cart.items;          // input: শুধু তুলে আনা

export const selectCartCount = createSelector(
  [selectCartItems],                                                 // inputs
  (items) => items.reduce((sum, item) => sum + item.quantity, 0)     // result fn: items বদলালে তবেই
);

export const selectCartTotal = createSelector(
  [selectCartItems],
  (items) => items.reduce((sum, item) => sum + item.price * item.quantity, 0)
);

export const selectCartSummary = createSelector(                     // selector এর selector
  [selectCartCount, selectCartTotal],
  (count, total) => ({ count, total })                               // object, কিন্তু নিরাপদ
);

export const selectQuantityInCart = createSelector(                  // argument সহ
  [selectCartItems, (state, productId) => productId],
  (items, productId) => items.find((i) => i.id === productId)?.quantity ?? 0
);
// useSelector((state) => selectQuantityInCart(state, product.id))
```

| Selector return করে | `createSelector` লাগবে? |
|---|---|
| State এর অংশ সরাসরি (`state.cart.items`) | না |
| Number/string, হিসাব সস্তা | সাধারণত না |
| নতুন object/array (`map`, `filter`, `{}`) | **হ্যাঁ** |
| ভারী হিসাব | **হ্যাঁ** |

**মাপো:** `Header.jsx` এ সাময়িক `console.log('Header render')` · অথবা React DevTools → Profiler → *Highlight updates*।

## ৩.৪ Middleware

Dispatch আর reducer এর মাঝের function chain।

<figure>
<svg viewBox="0 0 640 90" width="100%">
<defs><marker id="m3" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M2 1L8 5L2 9" fill="none" stroke="#3b35b8" stroke-width="1.6"/></marker></defs>
<rect x="5" y="15" width="105" height="50" rx="10" fill="#eeedfe" stroke="#3b35b8"/><text x="57" y="45" text-anchor="middle" font-size="12" font-weight="700" fill="#26215c">dispatch</text>
<line x1="112" y1="40" x2="132" y2="40" stroke="#3b35b8" stroke-width="1.4" marker-end="url(#m3)"/>
<rect x="135" y="15" width="110" height="50" rx="10" fill="#fdf3e1" stroke="#ba7517"/><text x="190" y="37" text-anchor="middle" font-size="12" font-weight="700" fill="#633806">thunk</text><text x="190" y="54" text-anchor="middle" font-size="9.5" fill="#854f0b">function? চালাও</text>
<line x1="247" y1="40" x2="267" y2="40" stroke="#3b35b8" stroke-width="1.4" marker-end="url(#m3)"/>
<rect x="270" y="15" width="110" height="50" rx="10" fill="#fdf3e1" stroke="#ba7517"/><text x="325" y="37" text-anchor="middle" font-size="12" font-weight="700" fill="#633806">logger</text><text x="325" y="54" text-anchor="middle" font-size="9.5" fill="#854f0b">console</text>
<line x1="382" y1="40" x2="402" y2="40" stroke="#3b35b8" stroke-width="1.4" marker-end="url(#m3)"/>
<rect x="405" y="15" width="110" height="50" rx="10" fill="#fdf3e1" stroke="#ba7517"/><text x="460" y="37" text-anchor="middle" font-size="12" font-weight="700" fill="#633806">persist</text><text x="460" y="54" text-anchor="middle" font-size="9.5" fill="#854f0b">localStorage</text>
<line x1="517" y1="40" x2="537" y2="40" stroke="#3b35b8" stroke-width="1.4" marker-end="url(#m3)"/>
<rect x="540" y="15" width="95" height="50" rx="10" fill="#e1f5ee" stroke="#0f6e56"/><text x="587" y="45" text-anchor="middle" font-size="12" font-weight="700" fill="#04342c">reducer</text>
</svg>
<figcaption>ছবি ৩.১: প্রতিটা middleware <code>next(action)</code> দিয়ে পরের জনকে দেয়</figcaption>
</figure>

```js
const myMiddleware = (store) => (next) => (action) => {
  // ১. reducer এর আগে: store.getState() = পুরনো state
  const result = next(action);       // ২. পরের middleware / reducer
  // ৩. reducer এর পরে: store.getState() = নতুন state
  return result;                     // return করো (thunk এর promise এভাবেই ফেরে)
};
```

`next` না ডাকলে action আটকে যায়।

<span class="file">src/store/middleware.js</span>

```js
export const logger = (store) => (next) => (action) => {
  console.group(action.type);
  console.log('আগে :', store.getState());
  const result = next(action);
  console.log('পরে :', store.getState());
  console.groupEnd();
  return result;
};
```

## ৩.৫ Cart → `localStorage` (middleware দিয়ে)

<span class="file">src/store/persist.js</span>

```js
const KEY = 'redux-shop:cart';

export function loadCart() {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? JSON.parse(raw) : undefined;
  } catch {
    return undefined;
  }
}

export function saveCart(cart) {
  try {
    localStorage.setItem(KEY, JSON.stringify(cart));
  } catch {
    // storage full / private mode
  }
}

export const cartPersistMiddleware = (store) => (next) => (action) => {
  const result = next(action);                  // আগে reducer
  if (action.type.startsWith('cart/')) saveCart(store.getState().cart);
  return result;
};
```

<span class="file">src/store/index.js</span>

```js
const savedCart = loadCart();

export const store = configureStore({
  reducer: { cart: cartReducer },
  preloadedState: savedCart ? { cart: savedCart } : undefined,     // শুরুর state
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(logger, cartPersistMiddleware),  // default রেখে যোগ
});
```

⚠️ `middleware: [logger]` লিখলে thunk সহ default middleware মুছে যায়।

**বিকল্প:** RTK এর `createListenerMiddleware` + `isAnyOf(addToCart, ...)` → `effect: (action, api) => saveCart(api.getState().cart)`।

<div class="exercise">

**✍️ Exercise 3** · (১) Count/total `createSelector` এ, `selectCartSummary` যোগ · (২) একবার memo ছাড়া লিখে warning আর re-render দেখো · (৩) Logger · (৪) Persist → refresh, DevTools → Application → Local Storage · (৫) **চ্যালেঞ্জ:** ১০ item এর বেশি হলে `addToCart` আটকানোর middleware

</div>

<div class="done">

**✅ Done when** · Search এ টাইপ করলে Header render হয় না · Warning নেই · Refresh এ cart থাকে · Logger আগে/পরে দেখায়

</div>

<div class="quiz">

**🧠 Quiz 3** · (১) Derived data কী? (২) Object return করা selector কেন re-render ঘটায়? (৩) Middleware এ `next` এর আগে/পরে `getState()` এর পার্থক্য? (৪) Persist reducer এ না middleware এ কেন?

</div>

# Day 4 · Async + Thunk

<p class="subtitle">Reducer এ API call নিষেধ। Thunk = যে function dispatch করা যায়।</p>

<div class="goal">

**🎯 লক্ষ্য:** request status · thunk কীভাবে কাজ করে · হাতে thunk → `createAsyncThunk` · `extraReducers` · `useProducts`, `useProduct` Redux এ

</div>

**Branch:** `git checkout -b 02-thunk 01-rtk`

## ৪.১ Request status

| status | কখন | UI |
|---|---|---|
| `'idle'` | শুরু | কিছু না |
| `'loading'` | pending | Loader |
| `'succeeded'` | fulfilled | Data |
| `'failed'` | rejected | Error box |

একটা `status` string রাখো, `isLoading` + `isError` boolean না (অসম্ভব combination এড়াতে)।

## ৪.২ Thunk = function dispatch

```js
const thunk = (store) => (next) => (action) =>
  typeof action === 'function'
    ? action(store.dispatch, store.getState)   // function → চালাও, dispatch + getState দাও
    : next(action);                            // object → সামনে
```

<figure>
<svg viewBox="0 0 640 120" width="100%">
<defs><marker id="t4" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M2 1L8 5L2 9" fill="none" stroke="#5b6275" stroke-width="1.6"/></marker></defs>
<rect x="5" y="10" width="135" height="50" rx="10" fill="#eeedfe" stroke="#3b35b8"/><text x="72" y="32" text-anchor="middle" font-size="12" font-weight="700" fill="#26215c">hook</text><text x="72" y="49" text-anchor="middle" font-size="9" fill="#534ab7">dispatch(fetchProducts())</text>
<line x1="142" y1="35" x2="158" y2="35" stroke="#5b6275" marker-end="url(#t4)"/>
<rect x="160" y="10" width="130" height="50" rx="10" fill="#fdf3e1" stroke="#c26b0a"/><text x="225" y="32" text-anchor="middle" font-size="12" font-weight="700" fill="#633806">thunk mw</text><text x="225" y="49" text-anchor="middle" font-size="9" fill="#854f0b">function চালায়</text>
<line x1="292" y1="35" x2="308" y2="35" stroke="#5b6275" marker-end="url(#t4)"/>
<rect x="310" y="10" width="150" height="50" rx="10" fill="#e1f5ee" stroke="#0f6e56"/><text x="385" y="32" text-anchor="middle" font-size="12" font-weight="700" fill="#04342c">dispatch(pending)</text><text x="385" y="49" text-anchor="middle" font-size="9" fill="#0f6e56">status = loading</text>
<line x1="462" y1="35" x2="478" y2="35" stroke="#5b6275" marker-end="url(#t4)"/>
<rect x="480" y="10" width="155" height="50" rx="10" fill="#fff" stroke="#888780"/><text x="557" y="32" text-anchor="middle" font-size="12" font-weight="700" fill="#444441">await API</text><text x="557" y="49" text-anchor="middle" font-size="9" fill="#5f5e5a">DummyJSON</text>
<path d="M557 62 L557 90 L462 90" fill="none" stroke="#5b6275" marker-end="url(#t4)"/>
<rect x="260" y="70" width="200" height="40" rx="10" fill="#e1f5ee" stroke="#0f6e56"/><text x="360" y="95" text-anchor="middle" font-size="11" font-weight="700" fill="#04342c">dispatch(fulfilled / rejected)</text>
</svg>
<figcaption>ছবি ৪.১: Thunk flow</figcaption>
</figure>

## ৪.৩ হাতে লেখা thunk (ভেতরটা বোঝার জন্য)

```js
// slice reducers: productsLoading, productsLoaded, productsFailed
export const loadProducts = () => async (dispatch, getState) => {
  dispatch(productsLoading());
  try {
    const data = await getProducts();
    dispatch(productsLoaded(data.products));
  } catch (err) {
    dispatch(productsFailed(err.message));
  }
};
// dispatch(loadProducts())  ← loadProducts() একটা function return করে
```

## ৪.৪ `createAsyncThunk` + `extraReducers`

<span class="file">src/store/slices/productsSlice.js</span>

```js
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { getProducts, searchProducts, getProductById } from '../../api/productsApi';

export const fetchProducts = createAsyncThunk(
  'products/fetchList',                         // → pending / fulfilled / rejected
  async ({ search = '' } = {}) => {
    const query = search.trim();
    const data = query ? await searchProducts(query) : await getProducts();
    return data.products;                       // = fulfilled এর payload
  }
);

export const fetchProductById = createAsyncThunk(
  'products/fetchById',
  async (id) => getProductById(id)
);

const initialState = {
  items: [], status: 'idle', error: null,
  selected: null, detailStatus: 'idle', detailError: null,
};

const productsSlice = createSlice({
  name: 'products',
  initialState,
  reducers: {},
  extraReducers: (builder) => {                 // বাইরের (thunk এর) action শোনে
    builder
      .addCase(fetchProducts.pending, (state) => { state.status = 'loading'; state.error = null; })
      .addCase(fetchProducts.fulfilled, (state, action) => { state.status = 'succeeded'; state.items = action.payload; })
      .addCase(fetchProducts.rejected, (state, action) => { state.status = 'failed'; state.error = action.error.message; })
      .addCase(fetchProductById.pending, (state) => { state.detailStatus = 'loading'; state.detailError = null; state.selected = null; })
      .addCase(fetchProductById.fulfilled, (state, action) => { state.detailStatus = 'succeeded'; state.selected = action.payload; })
      .addCase(fetchProductById.rejected, (state, action) => { state.detailStatus = 'failed'; state.detailError = action.error.message; });
  },
});

export const selectProducts = (state) => state.products.items;
export const selectProductsStatus = (state) => state.products.status;
export const selectProductsError = (state) => state.products.error;
export default productsSlice.reducer;
```

| Action | কখন | পাওয়া যায় |
|---|---|---|
| `.../pending` | শুরুতে | `meta.arg`, `meta.requestId` |
| `.../fulfilled` | `return` | `payload` = return value |
| `.../rejected` | `throw` | `error.message` (বা `payload`, Day 5) |

`thunkAPI` (২য় argument): `{ dispatch, getState, signal, rejectWithValue }`

Store: `reducer: { cart: cartReducer, products: productsReducer }`

## ৪.৫ Hook (Dispatch level)

<span class="file">src/hooks/useProducts.js</span>

```js
export default function useProducts({ search = '' } = {}) {
  const dispatch = useDispatch();
  const products = useSelector(selectProducts);
  const status = useSelector(selectProductsStatus);
  const error = useSelector(selectProductsError);

  useEffect(() => {
    dispatch(fetchProducts({ search }));
  }, [dispatch, search]);

  return { products, status, error };
}
```

<span class="file">src/hooks/useProduct.js</span>

```js
export default function useProduct(id) {
  const dispatch = useDispatch();
  const product = useSelector((state) => state.products.selected);
  const status = useSelector((state) => state.products.detailStatus);
  const error = useSelector((state) => state.products.detailError);

  useEffect(() => {
    dispatch(fetchProductById(id));
  }, [dispatch, id]);

  return { product, status, error };
}
```

Dev mode এ request ২বার = React StrictMode, স্বাভাবিক। Slow test: DevTools Network → *Slow 3G*, বা payload creator এ `await delay(1500)`।

<div class="exercise">

**✍️ Exercise 4** · (১) আগে হাতে লেখা `loadProducts` · (২) তারপর `createAsyncThunk`, DevTools এ `meta` দেখো · (৩) `useProduct` · (৪) Slow 3G তে দ্রুত `phone` লেখো: শেষে কি কখনো `ph` এর result আসে? (race condition → Day 5)

</div>

<div class="done">

**✅ Done when** · List Redux থেকে (`state.products.items`) · Slow এ loader, offline এ error · Product page Redux দিয়ে · Cart আগের মতো

</div>

| ❌ ভুল | ✅ ঠিক |
|---|---|
| Payload creator এ `return` নেই | `return data.products` |
| `catch (e) { console.log(e) }` → fulfilled হয়ে যায় | Throw হতে দাও বা `rejectWithValue` |
| Thunk case `reducers` এ | `extraReducers` এ |
| `dispatch(fetchProducts)` | `dispatch(fetchProducts())` |

<div class="quiz">

**🧠 Quiz 4** · (১) Thunk middleware কীভাবে thunk চেনে? (২) `createAsyncThunk` কোন ৩টা action বানায়? (৩) `reducers` বনাম `extraReducers`? (৪) Error গিলে ফেললে কী হয়?

</div>

# Day 5 · Thunk advanced

<p class="subtitle">Race condition, abort, debounce, cache, সুন্দর error, checkout।</p>

<div class="goal">

**🎯 লক্ষ্য:** `requestId` · `.abort()` + `signal` · debounce · `condition` · `rejectWithValue` · `getState` + `.unwrap()`

</div>

## ৫.১ Race condition

`"ph"` (ধীর, ৯০০ms) আর `"phone"` (দ্রুত, ৩০০ms) → `ph` পরে এসে `phone` এর result মুছে দেয়।

**Fix ১: `requestId`** (initialState এ `currentRequestId: null`)

```js
.addCase(fetchProducts.pending, (state, action) => {
  state.status = 'loading';
  state.error = null;
  state.currentRequestId = action.meta.requestId;            // সর্বশেষ
})
.addCase(fetchProducts.fulfilled, (state, action) => {
  if (action.meta.requestId !== state.currentRequestId) return;  // পুরনো → বাদ
  state.status = 'succeeded';
  state.items = action.payload;
})
.addCase(fetchProducts.rejected, (state, action) => {
  if (action.meta.aborted) return;                           // আমরাই বাতিল করেছি
  if (action.meta.requestId !== state.currentRequestId) return;
  state.status = 'failed';
  state.error = action.payload ?? action.error.message;
})
```

**Fix ২: abort** · `dispatch(thunk())` এর promise এ `.abort()` আছে। Fetch থামাতে API তে `signal`:

```js
// api/client.js
export async function apiGet(path, params, { signal } = {}) {
  // ...
  const res = await fetch(url, { signal });
}
// api/productsApi.js: প্রতিটা function শেষে options নেবে
export const getProducts = ({ limit = 30, skip = 0 } = {}, options) =>
  apiGet('/products', { limit, skip, select: PRODUCT_FIELDS }, options);
export const searchProducts = (query, { limit = 30 } = {}, options) =>
  apiGet('/products/search', { q: query, limit, select: PRODUCT_FIELDS }, options);
export const getProductById = (id, options) => apiGet(`/products/${id}`, undefined, options);

// thunk
export const fetchProducts = createAsyncThunk('products/fetchList',
  async ({ search = '' } = {}, { signal }) => {
    const query = search.trim();
    const data = query ? await searchProducts(query, {}, { signal }) : await getProducts({}, { signal });
    return data.products;
  });
```

## ৫.২ Debounce + abort (hook এ)

```js
useEffect(() => {
  let promise;
  const timer = setTimeout(() => {
    promise = dispatch(fetchProducts({ search }));
  }, 300);
  return () => {
    clearTimeout(timer);       // ৩০০ms এর আগে টাইপ → বাতিল
    promise?.abort();          // চলমান request বাতিল
  };
}, [dispatch, search]);
```

৩ স্তর: **debounce** (কম request) + **abort** (পুরনো বাতিল) + **requestId** (safety)। Saga তে এটা ১ লাইন (Day 7)।

## ৫.৩ `condition`: cache থাকলে request না

```js
// initialState এ byId: {}
.addCase(fetchProducts.fulfilled, (state, action) => {
  // ...আগের মতো
  action.payload.forEach((p) => { state.byId[p.id] = p; });
})
.addCase(fetchProductById.fulfilled, (state, action) => {
  state.detailStatus = 'succeeded';
  state.byId[action.payload.id] = action.payload;
})

export const fetchProductById = createAsyncThunk(
  'products/fetchById',
  async (id, { signal }) => getProductById(id, { signal }),
  { condition: (id, { getState }) => !getState().products.byId[id] }  // false → চলবেই না
);
```

```js
// useProduct
const product = useSelector((state) => state.products.byId[id]) ?? null;
const detailStatus = useSelector((state) => state.products.detailStatus);
useEffect(() => {
  const promise = dispatch(fetchProductById(id));
  return () => promise.abort();
}, [dispatch, id]);
return { product, status: product ? 'succeeded' : detailStatus, error };
```

## ৫.৪ `rejectWithValue`: user-friendly error

```js
async (id, { signal, rejectWithValue }) => {
  try {
    return await getProductById(id, { signal });
  } catch (err) {
    if (err.name === 'AbortError') throw err;
    return rejectWithValue(
      err.message.includes('404') ? 'এই product টা খুঁজে পাওয়া যায়নি' : 'Network সমস্যা, আবার চেষ্টা করুন'
    );
  }
}
// reducer: state.detailError = action.payload ?? action.error.message;
```

## ৫.৫ Checkout: `getState` + `dispatch` + `.unwrap()`

```js
// api/client.js
export async function apiPost(path, body, { signal } = {}) {
  const res = await fetch(BASE_URL + path, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal,
  });
  if (!res.ok) throw new Error(`Request failed (${res.status}): ${path}`);
  return res.json();
}
// api/cartApi.js
export const createOrder = (items) =>
  apiPost('/carts/add', { userId: 1, products: items.map(({ id, quantity }) => ({ id, quantity })) });

// cartSlice.js
export const checkout = createAsyncThunk('cart/checkout',
  async (_, { getState, dispatch, rejectWithValue }) => {
    const items = selectCartItems(getState());          // অন্য state পড়া
    if (items.length === 0) return rejectWithValue('Cart খালি!');
    try {
      const order = await createOrder(items);
      dispatch(clearCart());                            // অন্য action পাঠানো
      return order;
    } catch {
      return rejectWithValue('Order দেওয়া গেল না');
    }
  });

// useCart:   checkout: () => dispatch(checkout()).unwrap(),
// CartPage:
try { const order = await checkout(); alert(`Order #${order.id} সফল`); }
catch (message) { alert(message); }
```

`.unwrap()`: fulfilled → payload, rejected → **throw**। ছাড়া `await dispatch(...)` কখনো throw করে না। (`CartSummary` এ `onCheckout` prop যোগ করে button এ দাও।)

## ৫.৬ TypeScript (রেফারেন্স)

```ts
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
export const useAppDispatch = useDispatch.withTypes<AppDispatch>();
export const useAppSelector = useSelector.withTypes<RootState>();
export const createAppAsyncThunk = createAsyncThunk.withTypes<{ state: RootState; rejectValue: string }>();
// reducer: addToCart(state, action: PayloadAction<{ product: Product; quantity: number }>)
```

<div class="exercise">

**✍️ Exercise 5** · (১) `requestId` → Slow 3G race আবার · (২) `signal` + `.abort()` → Network এ *(canceled)* · (৩) Debounce → request গোনো · (৪) `byId` + `condition` · (৫) `/products/99999` → বাংলা error · (৬) **চ্যালেঞ্জ:** checkout + `checkoutStatus` দিয়ে button disable

</div>

<div class="done">

**✅ Done when** · শেষ result সবসময় শেষ শব্দের · পুরনো request canceled · Home থেকে product খুললে request নেই · Checkout এর পরে cart খালি + order id

</div>

| ❌ ভুল | ✅ ঠিক |
|---|---|
| Abort কে error দেখানো | `if (action.meta.aborted) return` |
| `rejectWithValue(...)` return ছাড়া | `return rejectWithValue(...)` |
| `await dispatch(thunk())` এ try/catch | `.unwrap()` দাও |
| Cleanup এ শুধু `clearTimeout` | `promise?.abort()` ও |

<div class="quiz">

**🧠 Quiz 5** · (১) `requestId` race কীভাবে ঠেকায়? (২) `.abort()` এর পরে কোন action, কীভাবে চিনবে? (৩) `condition` false হলে কী হয়? (৪) `rejectWithValue` এর value কোথায়? (৫) `.unwrap()` কী করে?

</div>
