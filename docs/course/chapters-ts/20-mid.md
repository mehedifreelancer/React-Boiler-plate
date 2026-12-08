# ভাগ ২ · Mid {.part}

Selector, middleware, আর thunk দিয়ে async।

<div class="part-days"><div><b>Day 3</b>Selector + Middleware</div><div><b>Day 4</b>Thunk</div><div><b>Day 5</b>Thunk advanced</div></div>

# Day 3 · Selector + Middleware

<p class="subtitle">কী store এ রাখবে, কী হিসাব করবে। আর dispatch ও reducer এর মাঝে ঢোকা।</p>

<div class="goal">

**🎯 লক্ষ্য:** derived data · `createSelector` · typed middleware `store => next => action` · cart `localStorage` এ · `RootState` এর circular type fix

</div>

## ৩.১ Derived data store এ রাখবে না

```ts
{ items: [...], totalCount: 3, totalPrice: 1112.97 }   // ❌ প্রতিটা reducer এ total sync রাখতে হবে
{ items: [...] }                                       // ✅ total → selector এ হিসাব
```

**নিয়ম:** Store এ minimum data। Total, filtered/sorted list, "in stock?" → selector।

## ৩.২ যে selector re-render ঘটায়

```ts
const selectCartSummary = (state: RootState) => ({ count: ..., total: ... });  // ❌ প্রতিবার নতুন object
```

`{} === {}` → `false`, তাই **প্রতিটা** action এ re-render। Console warning: *"Selector unknown returned a different result..."*। `.map`, `.filter`, `.sort` ও একই সমস্যা।

## ৩.৩ `createSelector` (memoize)

Input একই থাকলে আগের result (একই reference) ফেরত দেয়।

```ts
import { createSlice, createSelector, type PayloadAction } from '@reduxjs/toolkit';

export const selectCartItems = (state: RootState) => state.cart.items;  // input: শুধু তুলে আনা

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
  [selectCartItems, (_state: RootState, productId: number) => productId],
  (items, productId) => items.find((i) => i.id === productId)?.quantity ?? 0
);
// useAppSelector((state) => selectQuantityInCart(state, product.id))
```

TS এ শুধু **input selector** এর parameter এ type লাগে। Result function এর `items`, `count`, `total` এর type `createSelector` নিজে বের করে।

| Selector return করে | `createSelector` লাগবে? |
|---|---|
| State এর অংশ সরাসরি (`state.cart.items`) | না |
| Number/string, হিসাব সস্তা | সাধারণত না |
| নতুন object/array (`map`, `filter`, `{}`) | **হ্যাঁ** |
| ভারী হিসাব | **হ্যাঁ** |

**মাপো:** `Header.tsx` এ সাময়িক `console.log('Header render')` · অথবা React DevTools → Profiler → *Highlight updates*।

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

```ts
const myMiddleware: Middleware<{}, RootState> = (store) => (next) => (action) => {
  // ১. reducer এর আগে: store.getState() = পুরনো state
  const result = next(action);       // ২. পরের middleware / reducer
  // ৩. reducer এর পরে: store.getState() = নতুন state
  return result;                     // return করো (thunk এর promise এভাবেই ফেরে)
};
```

`next` না ডাকলে action আটকে যায়। `Middleware<{}, RootState>`: প্রথম `{}` = dispatch এ বাড়তি কিছু নেই, দ্বিতীয়টা `getState()` এর type।

**TS এ `action` এর type `unknown`** (thunk function ও এই পথে আসে)। তাই `action.type` পড়ার আগে `isAction()` দিয়ে check করো।

<span class="file">src/store/middleware.ts</span>

```ts
import { isAction, type Middleware } from '@reduxjs/toolkit';
import type { RootState } from './index';

export const logger: Middleware<{}, RootState> = (store) => (next) => (action) => {
  if (!isAction(action)) return next(action);   // thunk function হলে সোজা পাঠাও
  console.group(action.type);
  console.log('আগে :', store.getState());
  const result = next(action);
  console.log('পরে :', store.getState());
  console.groupEnd();
  return result;
};
```

## ৩.৫ Cart → `localStorage` (middleware দিয়ে)

<span class="file">src/store/persist.ts</span>

```ts
import { isAction, type Middleware } from '@reduxjs/toolkit';
import type { CartState } from './slices/cartSlice';
import type { RootState } from './index';

const KEY = 'redux-shop:cart';

export function loadCart(): CartState | undefined {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as CartState) : undefined;   // JSON.parse = any, তাই type বলে দাও
  } catch {
    return undefined;
  }
}

export function saveCart(cart: CartState): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(cart));
  } catch {
    // storage full / private mode
  }
}

export const cartPersistMiddleware: Middleware<{}, RootState> = (store) => (next) => (action) => {
  const result = next(action);                  // আগে reducer
  if (isAction(action) && action.type.startsWith('cart/')) saveCart(store.getState().cart);
  return result;
};
```

**⚠️ TS এর ফাঁদ: circular type।** Day 2 এর `RootState = ReturnType<typeof store.getState>` রেখে typed middleware যোগ করলে:

```text
'store' implicitly has type 'any' because it ... is referenced directly or indirectly in its own initializer.
Type alias 'RootState' circularly references itself.
```

কারণ: store এর type → middleware এর type → `RootState` → store এর type। **Fix:** `RootState` store থেকে না, **reducer** থেকে নাও।

<span class="file">src/store/index.ts</span>

```ts
import { combineReducers, configureStore } from '@reduxjs/toolkit';
import cartReducer from './slices/cartSlice';
import { logger } from './middleware';
import { loadCart, cartPersistMiddleware } from './persist';

const rootReducer = combineReducers({ cart: cartReducer });
export type RootState = ReturnType<typeof rootReducer>;          // reducer থেকে, store থেকে না

const savedCart = loadCart();

export const store = configureStore({
  reducer: rootReducer,
  preloadedState: savedCart ? { cart: savedCart } : undefined,     // শুরুর state
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(logger, cartPersistMiddleware),  // default রেখে যোগ
});

export type AppDispatch = typeof store.dispatch;
```

⚠️ `middleware: [logger]` লিখলে thunk সহ default middleware মুছে যায়। এখন থেকে নতুন slice → `combineReducers({ ... })` এ যোগ করবে।

**বিকল্প:** RTK এর `createListenerMiddleware` + `isAnyOf(addToCart, ...)` → `effect: (action, api) => saveCart(api.getState().cart)`।

<div class="exercise">

**✍️ Exercise 3** · (১) Count/total `createSelector` এ, `selectCartSummary` যোগ · (২) একবার memo ছাড়া লিখে warning আর re-render দেখো · (৩) Logger · (৪) Persist → refresh, DevTools → Application → Local Storage · (৫) **চ্যালেঞ্জ:** ১০ item এর বেশি হলে `addToCart` আটকানোর middleware

</div>

<div class="done">

**✅ Done when** · Search এ টাইপ করলে Header render হয় না · Warning নেই · Refresh এ cart থাকে · Logger আগে/পরে দেখায় · `tsc` এ circular error নেই

</div>

<div class="quiz">

**🧠 Quiz 3** · (১) Derived data কী? (২) Object return করা selector কেন re-render ঘটায়? (৩) Middleware এ `next` এর আগে/পরে `getState()` এর পার্থক্য? (৪) Persist reducer এ না middleware এ কেন? (৫) Middleware এ `action` এর type `unknown` কেন?

</div>

# Day 4 · Async + Thunk

<p class="subtitle">Reducer এ API call নিষেধ। Thunk = যে function dispatch করা যায়।</p>

<div class="goal">

**🎯 লক্ষ্য:** request status · thunk কীভাবে কাজ করে · হাতে thunk → `createAppAsyncThunk` · `extraReducers` · `useProducts`, `useProduct` Redux এ

</div>

**Branch:** `git checkout -b 02-thunk 01-rtk`

## ৪.১ Request status

| status | কখন | UI |
|---|---|---|
| `'idle'` | শুরু | কিছু না |
| `'loading'` | pending | Loader |
| `'succeeded'` | fulfilled | Data |
| `'failed'` | rejected | Error box |

একটা `status` রাখো, `isLoading` + `isError` boolean না (অসম্ভব combination এড়াতে)। Type: `src/types.ts` এর `Status = 'idle' | 'loading' | 'succeeded' | 'failed'`, string literal union, তাই `'loding'` typo TS ধরে।

## ৪.২ Thunk = function dispatch

```ts
const thunk: Middleware = (store) => (next) => (action) =>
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

```ts
// store/index.ts
export type AppThunk<R = void> = ThunkAction<R, RootState, unknown, UnknownAction>;

// utils/error.ts — catch এর err হলো unknown, তাই message বের করার helper
export const errorMessage = (err: unknown) => (err instanceof Error ? err.message : String(err));

// slice reducers: productsLoading, productsLoaded (PayloadAction<Product[]>), productsFailed (PayloadAction<string>)
export const loadProducts = (): AppThunk<Promise<void>> => async (dispatch) => {
  dispatch(productsLoading());
  try {
    const data = await getProducts();            // ProductsResponse (api থেকে typed)
    dispatch(productsLoaded(data.products));
  } catch (err) {
    dispatch(productsFailed(errorMessage(err)));
  }
};
// dispatch(loadProducts())  ← loadProducts() একটা function return করে
```

## ৪.৪ `createAppAsyncThunk` + `extraReducers`

প্রতিটা thunk এ `{ state: RootState; rejectValue: string }` লিখতে না হয়, তাই একবার pre-typed version বানাও:

<span class="file">src/store/createAppAsyncThunk.ts</span>

```ts
import { createAsyncThunk } from '@reduxjs/toolkit';
import type { AppDispatch, RootState } from './index';

export const createAppAsyncThunk = createAsyncThunk.withTypes<{
  state: RootState;        // getState() এর type
  dispatch: AppDispatch;
  rejectValue: string;     // rejectWithValue(...) এর type (Day 5)
}>();
```

<span class="file">src/store/slices/productsSlice.ts</span>

```ts
import { createSlice } from '@reduxjs/toolkit';
import { createAppAsyncThunk } from '../createAppAsyncThunk';
import { getProducts, searchProducts, getProductById } from '../../api/productsApi';
import type { Product, Status } from '../../types';
import type { RootState } from '../index';

export const fetchProducts = createAppAsyncThunk(
  'products/fetchList',                         // → pending / fulfilled / rejected
  async ({ search }: { search: string }) => {   // arg type এখানেই
    const query = search.trim();
    const data = query ? await searchProducts(query) : await getProducts();
    return data.products;                       // = fulfilled এর payload: Product[]
  }
);

export const fetchProductById = createAppAsyncThunk(
  'products/fetchById',
  async (id: number) => getProductById(id)      // payload: Product
);

interface ProductsState {
  items: Product[];
  status: Status;
  error: string | null;
  selected: Product | null;
  detailStatus: Status;
  detailError: string | null;
}

const initialState: ProductsState = {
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
      .addCase(fetchProducts.rejected, (state, action) => { state.status = 'failed'; state.error = action.error.message ?? 'Unknown error'; })
      .addCase(fetchProductById.pending, (state) => { state.detailStatus = 'loading'; state.detailError = null; state.selected = null; })
      .addCase(fetchProductById.fulfilled, (state, action) => { state.detailStatus = 'succeeded'; state.selected = action.payload; })
      .addCase(fetchProductById.rejected, (state, action) => { state.detailStatus = 'failed'; state.detailError = action.error.message ?? 'Unknown error'; });
  },
});

export const selectProducts = (state: RootState) => state.products.items;
export const selectProductsStatus = (state: RootState) => state.products.status;
export const selectProductsError = (state: RootState) => state.products.error;
export default productsSlice.reducer;
```

| Action | কখন | পাওয়া যায় |
|---|---|---|
| `.../pending` | শুরুতে | `meta.arg`, `meta.requestId` |
| `.../fulfilled` | `return` | `payload` = return value |
| `.../rejected` | `throw` | `error.message` (বা `payload`, Day 5) |

`thunkAPI` (২য় argument): `{ dispatch, getState, signal, rejectWithValue }`, সব typed।

`extraReducers` এর `action.payload` আলাদা করে type করতে হয় না: `fetchProducts.fulfilled` → `Product[]`, `fetchProductById.fulfilled` → `Product`। `action.error.message` হলো `string | undefined`, তাই `?? 'Unknown error'`।

Store: `combineReducers({ cart: cartReducer, products: productsReducer })`

## ৪.৫ Hook (Dispatch level)

<span class="file">src/hooks/useProducts.ts</span>

```ts
export default function useProducts({ search = '' }: { search?: string } = {}) {
  const dispatch = useAppDispatch();
  const products = useAppSelector(selectProducts);
  const status = useAppSelector(selectProductsStatus);
  const error = useAppSelector(selectProductsError);

  useEffect(() => {
    dispatch(fetchProducts({ search }));
  }, [dispatch, search]);

  return { products, status, error };
}
```

<span class="file">src/hooks/useProduct.ts</span>

```ts
export default function useProduct(id: number) {      // ProductPage: useProduct(Number(id))
  const dispatch = useAppDispatch();
  const product = useAppSelector((state) => state.products.selected);
  const status = useAppSelector((state) => state.products.detailStatus);
  const error = useAppSelector((state) => state.products.detailError);

  useEffect(() => {
    dispatch(fetchProductById(id));
  }, [dispatch, id]);

  return { product, status, error };
}
```

সাধারণ `useDispatch()` দিয়ে `dispatch(fetchProducts(...))` করলে TS error: *AsyncThunkAction ... is not assignable to parameter of type 'UnknownAction'*। কারণ untyped dispatch thunk চেনে না → `useAppDispatch`।

Dev mode এ request ২বার = React StrictMode, স্বাভাবিক। Slow test: DevTools Network → *Slow 3G*, বা payload creator এ `await delay(1500)`।

<div class="exercise">

**✍️ Exercise 4** · (১) আগে হাতে লেখা `loadProducts` · (২) তারপর `createAppAsyncThunk`, DevTools এ `meta` দেখো, editor এ `action.payload` এর উপর hover করে type দেখো · (৩) `useProduct` · (৪) Slow 3G তে দ্রুত `phone` লেখো: শেষে কি কখনো `ph` এর result আসে? (race condition → Day 5)

</div>

<div class="done">

**✅ Done when** · List Redux থেকে (`state.products.items`) · Slow এ loader, offline এ error · Product page Redux দিয়ে · Cart আগের মতো

</div>

| ❌ ভুল | ✅ ঠিক |
|---|---|
| Payload creator এ `return` নেই | `return data.products` |
| `catch (e) { console.log(e) }` → fulfilled হয়ে যায় | Throw হতে দাও বা `rejectWithValue` |
| Thunk case `reducers` এ | `extraReducers` এ |
| `dispatch(fetchProducts)` | `dispatch(fetchProducts({ search }))` |
| `catch (err) { err.message }` → *'err' is of type 'unknown'* | `errorMessage(err)` |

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

```ts
// ProductsState এ: currentRequestId: string | null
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
  state.error = action.payload ?? action.error.message ?? 'Unknown error';  // payload: string | undefined
})
```

**Fix ২: abort** · `dispatch(thunk())` এর promise এ `.abort()` আছে। Fetch থামাতে API তে `signal`:

```ts
// api/client.ts
export interface RequestOptions { signal?: AbortSignal }
export async function apiGet<T>(path: string, params?: Params, { signal }: RequestOptions = {}): Promise<T> {
  // ...
  const res = await fetch(url, { signal });
}
// api/productsApi.ts: প্রতিটা function শেষে options নেবে
export const getProducts = ({ limit = 30, skip = 0 } = {}, options?: RequestOptions) =>
  apiGet<ProductsResponse>('/products', { limit, skip, select: PRODUCT_FIELDS }, options);
export const searchProducts = (query: string, { limit = 30 } = {}, options?: RequestOptions) =>
  apiGet<ProductsResponse>('/products/search', { q: query, limit, select: PRODUCT_FIELDS }, options);
export const getProductById = (id: number, options?: RequestOptions) =>
  apiGet<Product>(`/products/${id}`, undefined, options);

// thunk
export const fetchProducts = createAppAsyncThunk('products/fetchList',
  async ({ search }: { search: string }, { signal }) => {
    const query = search.trim();
    const data = query ? await searchProducts(query, {}, { signal }) : await getProducts({}, { signal });
    return data.products;
  });
```

## ৫.২ Debounce + abort (hook এ)

```ts
useEffect(() => {
  let promise: { abort: () => void } | undefined;   // dispatch(thunk) এর return এ abort আছে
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

```ts
// ProductsState: selected বাদ, যোগ: byId: Record<number, Product>  (initialState এ byId: {})
.addCase(fetchProducts.fulfilled, (state, action) => {
  // ...আগের মতো
  action.payload.forEach((p) => { state.byId[p.id] = p; });
})
.addCase(fetchProductById.fulfilled, (state, action) => {
  state.detailStatus = 'succeeded';
  state.byId[action.payload.id] = action.payload;
})

export const fetchProductById = createAppAsyncThunk(
  'products/fetchById',
  async (id: number, { signal }) => getProductById(id, { signal }),
  { condition: (id, { getState }) => !getState().products.byId[id] }  // false → চলবেই না
);
```

`condition` এর `id` আর `getState()` নিজেই typed (`number`, `RootState`), কারণ `createAppAsyncThunk`।

```ts
// useProduct
const product = useAppSelector((state) => state.products.byId[id]) ?? null;
const detailStatus = useAppSelector((state) => state.products.detailStatus);
useEffect(() => {
  const promise = dispatch(fetchProductById(id));
  return () => promise.abort();
}, [dispatch, id]);
return { product, status: product ? 'succeeded' : detailStatus, error };
```

## ৫.৪ `rejectWithValue`: user-friendly error

```ts
async (id: number, { signal, rejectWithValue }) => {
  try {
    return await getProductById(id, { signal });
  } catch (err) {
    if (signal.aborted) throw err;                 // abort হলে error দেখাব না
    return rejectWithValue(                        // শুধু string নেবে (rejectValue: string)
      errorMessage(err).includes('404') ? 'এই product টা খুঁজে পাওয়া যায়নি' : 'Network সমস্যা, আবার চেষ্টা করুন'
    );
  }
}
// reducer: state.detailError = action.payload ?? action.error.message ?? 'Unknown error';
```

## ৫.৫ Checkout: `getState` + `dispatch` + `.unwrap()`

```ts
// api/client.ts
export async function apiPost<T>(path: string, body: unknown, { signal }: RequestOptions = {}): Promise<T> {
  const res = await fetch(BASE_URL + path, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal,
  });
  if (!res.ok) throw new Error(`Request failed (${res.status}): ${path}`);
  return res.json() as Promise<T>;
}
// api/cartApi.ts
export interface Order { id: number; total: number; totalProducts: number }
export const createOrder = (items: CartItem[]) =>
  apiPost<Order>('/carts/add', { userId: 1, products: items.map(({ id, quantity }) => ({ id, quantity })) });

// cartSlice.ts (slice এর নিচে, clearCart এর পরে)
export const checkout = createAppAsyncThunk('cart/checkout',
  async (_, { getState, dispatch, rejectWithValue }) => {   // arg নেই → checkout() (TS: void)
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

// useCart:   checkout: () => dispatch(checkout()).unwrap(),   // Promise<Order>
// CartPage.tsx:
try { const order = await checkout(); alert(`Order #${order.id} সফল`); }   // order: Order
catch (message) { alert(message); }                                          // message: unknown
```

`.unwrap()`: fulfilled → payload, rejected → **throw**। ছাড়া `await dispatch(...)` কখনো throw করে না। (`CartSummary` এ `onCheckout` prop যোগ করে button এ দাও।)

## ৫.৬ Thunk এর type কোথা থেকে আসে

```ts
createAppAsyncThunk('x/do', async (arg: Arg, thunkAPI) => result)
//                                   ↑ Arg                  ↑ Returned
// → dispatch(x(arg))            : arg এর type check
// → x.fulfilled.payload         : Returned
// → x.rejected.payload          : string | undefined   (rejectValue)
// → dispatch(x(arg)).unwrap()   : Promise<Returned>
```

| লিখতে হয় | Infer হয় |
|---|---|
| Payload creator এর `arg` | `fulfilled` payload, `.unwrap()` এর result |
| `rejectValue` (একবার, `createAppAsyncThunk` এ) | `thunkAPI` এর সব কিছু, `condition` এর argument |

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
