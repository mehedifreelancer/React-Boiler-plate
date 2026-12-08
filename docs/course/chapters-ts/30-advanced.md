# ভাগ ৩ · Advanced {.part}

Redux-Saga: generator, effect, complex async flow। শেষে কোনটা কখন।

<div class="part-days"><div><b>Day 6</b>Saga basics</div><div><b>Day 7</b>Saga advanced + তুলনা</div></div>

# Day 6 · Saga basics

<p class="subtitle">Component শুধু plain action dispatch করে। Async পুরোটা saga তে।</p>

<div class="goal">

**🎯 লক্ষ্য:** কেন saga · generator (`Generator<Y, R, N>`) · effect (`call`, `put`, `take*`, `all`, `fork`) · `SagaIterator` · SSDP + Saga setup · product list saga দিয়ে

</div>

**Branch:** `git checkout -b 03-saga 01-rtk` (thunk থেকে না, যাতে পরে তুলনা করা যায়)

## ৬.১ Thunk বনাম Saga: মূল পার্থক্য

| | Thunk | Saga |
|---|---|---|
| Component dispatch করে | **function** | **plain object** |
| Async code থাকে | Thunk এর ভেতরে (slice file) | আলাদা saga file এ |
| Style | `async/await`, imperative | `function*` + `yield` effect, declarative |
| Cancel / debounce / polling | হাতে (Day 5 এর ৩ স্তর) | Built-in effect |
| Test | `fetch` mock লাগে | Mock ছাড়া, ধাপে ধাপে |
| Setup | Default | `redux-saga` middleware যোগ |
| TS | Arg/result নিজে infer | `yield` এর result `any`, type নিজে লিখতে হয় |

<figure>
<svg viewBox="0 0 640 200" width="100%">
<defs><marker id="s6" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M2 1L8 5L2 9" fill="none" stroke="#5b6275" stroke-width="1.6"/></marker></defs>
<rect x="5" y="15" width="140" height="50" rx="10" fill="#eeedfe" stroke="#3b35b8"/><text x="75" y="36" text-anchor="middle" font-size="12" font-weight="700" fill="#26215c">hook</text><text x="75" y="53" text-anchor="middle" font-size="9" fill="#534ab7">productsRequested()</text>
<line x1="147" y1="40" x2="183" y2="40" stroke="#5b6275" marker-end="url(#s6)"/>
<rect x="185" y="15" width="120" height="50" rx="10" fill="#fff" stroke="#888780"/><text x="245" y="36" text-anchor="middle" font-size="12" font-weight="700" fill="#444441">plain action</text><text x="245" y="53" text-anchor="middle" font-size="9" fill="#5f5e5a">{ type, payload }</text>
<line x1="307" y1="32" x2="378" y2="24" stroke="#5b6275" marker-end="url(#s6)"/><line x1="307" y1="50" x2="378" y2="80" stroke="#5b6275" marker-end="url(#s6)"/>
<rect x="380" y="5" width="255" height="38" rx="10" fill="#e1f5ee" stroke="#0f6e56"/><text x="507" y="29" text-anchor="middle" font-size="11" font-weight="700" fill="#04342c">slice reducer → status = 'loading'</text>
<rect x="380" y="60" width="255" height="38" rx="10" fill="#eef6e4" stroke="#6b9e3a"/><text x="507" y="84" text-anchor="middle" font-size="11" font-weight="700" fill="#27500a">watcher: takeLatest → worker চালাও</text>
<line x1="507" y1="100" x2="507" y2="116" stroke="#5b6275" marker-end="url(#s6)"/>
<rect x="380" y="118" width="255" height="38" rx="10" fill="#eef6e4" stroke="#6b9e3a"/><text x="507" y="142" text-anchor="middle" font-size="11" font-weight="700" fill="#27500a">worker: yield call(api) → yield put(...)</text>
<line x1="378" y1="137" x2="312" y2="137" stroke="#5b6275" marker-end="url(#s6)"/>
<rect x="185" y="118" width="125" height="38" rx="10" fill="#fff" stroke="#888780"/><text x="247" y="142" text-anchor="middle" font-size="11" fill="#444441">API</text>
<path d="M507 158 L507 185 L150 185 L150 68" fill="none" stroke="#0f6e56" stroke-dasharray="4 3" marker-end="url(#s6)"/>
<text x="330" y="180" text-anchor="middle" font-size="10" fill="#0f6e56">put(productsSucceeded) → reducer → useAppSelector → UI</text>
</svg>
<figcaption>ছবি ৬.১: একটা plain action যায় reducer আর saga দুই জায়গাতেই</figcaption>
</figure>

## ৬.২ Generator: pause/resume function

```ts
function* cook(): Generator<string, string, string> {   // <yield করে, return করে, next() এ পায়>
  console.log('১. ভাত বসালাম');
  const rice = yield 'অপেক্ষা';        // থামে, 'অপেক্ষা' বাইরে দেয়
  console.log('৩. পেলাম:', rice);       // .next('ঝরঝরে ভাত') এর value
  return 'শেষ';
}
const g = cook();                // কিছু চলেনি, generator object পেলাম
g.next();                        // ১. ভাত বসালাম → { value: 'অপেক্ষা', done: false }
g.next('ঝরঝরে ভাত');            // ৩. পেলাম: ঝরঝরে ভাত → { value: 'শেষ', done: true }
```

- `function*` call → code চলে না, generator object
- `.next()` → পরের `yield` পর্যন্ত চলে থামে
- `.next(x)` → থেমে থাকা `yield` এর ফল = `x`
- Saga তে `.next()` তুমি ডাকো না, **saga middleware** ডাকে (API এর উত্তর দিয়ে)

## ৬.৩ Effect = instruction object

```ts
call(getProducts)
// → { '@@redux-saga/IO': true, combinator: false, type: 'CALL',
//     payload: { context: null, fn: getProducts, args: [] } }
```

`call()` API call **করে না**, শুধু বর্ণনা বানায়। `yield` করলে middleware চালায়। তাই test এ শুধু object মেলালেই হয়।

| Effect | কাজ |
|---|---|
| `call(fn, ...args)` | Function call, promise এর জন্য অপেক্ষা (blocking) |
| `put(action)` | Dispatch |
| `takeEvery(type, saga)` | প্রতিটা action এ worker |
| `takeLatest(type, saga)` | নতুন এলে আগেরটা cancel |
| `takeLeading(type, saga)` | চলাকালীন নতুনগুলো ignore |
| `all([...])` | একাধিক effect একসাথে |
| `fork(saga)` | Saga চালু করো, অপেক্ষা না করে (root saga তে) |

<figure>
<svg viewBox="0 0 640 150" width="100%">
<text x="10" y="22" font-size="11" font-weight="700" fill="#444441">action:</text>
<circle cx="150" cy="18" r="8" fill="#eeedfe" stroke="#3b35b8"/><text x="150" y="22" text-anchor="middle" font-size="9" fill="#26215c">1</text>
<circle cx="220" cy="18" r="8" fill="#eeedfe" stroke="#3b35b8"/><text x="220" y="22" text-anchor="middle" font-size="9" fill="#26215c">2</text>
<circle cx="290" cy="18" r="8" fill="#eeedfe" stroke="#3b35b8"/><text x="290" y="22" text-anchor="middle" font-size="9" fill="#26215c">3</text>
<text x="10" y="58" font-size="11" font-weight="700" fill="#27500a">takeEvery</text>
<rect x="150" y="40" width="150" height="9" rx="2" fill="#eef6e4" stroke="#6b9e3a"/><rect x="220" y="52" width="150" height="9" rx="2" fill="#eef6e4" stroke="#6b9e3a"/><rect x="290" y="64" width="150" height="9" rx="2" fill="#eef6e4" stroke="#6b9e3a"/>
<text x="460" y="60" font-size="10" fill="#3b6d11">৩টাই চলে</text>
<text x="10" y="100" font-size="11" font-weight="700" fill="#27500a">takeLatest</text>
<rect x="150" y="92" width="70" height="9" rx="2" fill="#fcebeb" stroke="#a32d2d"/><rect x="220" y="92" width="70" height="9" rx="2" fill="#fcebeb" stroke="#a32d2d"/><rect x="290" y="92" width="150" height="9" rx="2" fill="#e1f5ee" stroke="#0f6e56"/>
<text x="460" y="100" font-size="10" fill="#0f6e56">শুধু ৩ (১,২ cancel) → search</text>
<text x="10" y="135" font-size="11" font-weight="700" fill="#27500a">takeLeading</text>
<rect x="150" y="127" width="150" height="9" rx="2" fill="#e1f5ee" stroke="#0f6e56"/>
<text x="460" y="135" font-size="10" fill="#0f6e56">শুধু ১ (২,৩ ignore) → checkout</text>
</svg>
<figcaption>ছবি ৬.২: একসাথে ৩টা action এলে</figcaption>
</figure>

## ৬.৪ SSDP + Saga: ধাপে ধাপে

<div class="step"><span class="n">S</span><span class="t">Slice: plain action</span></div>

<span class="file">src/store/slices/productsSlice.ts</span>

```ts
import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { Product, Status } from '../../types';
import type { RootState } from '../index';

interface ProductsState {
  items: Product[]; status: Status; error: string | null;
  byId: Record<number, Product>; detailStatus: Status; detailError: string | null;
}

const initialState: ProductsState = {
  items: [], status: 'idle', error: null,
  byId: {}, detailStatus: 'idle', detailError: null,
};

const productsSlice = createSlice({
  name: 'products',
  initialState,
  reducers: {
    // payload reducer এ লাগে না, কিন্তু type দিতে হবে → saga পড়বে
    productsRequested(state, _action: PayloadAction<{ search: string }>) { state.status = 'loading'; state.error = null; },
    productsSucceeded(state, action: PayloadAction<Product[]>) {
      state.status = 'succeeded';
      state.items = action.payload;
      action.payload.forEach((p) => { state.byId[p.id] = p; });
    },
    productsFailed(state, action: PayloadAction<string>) { state.status = 'failed'; state.error = action.payload; },
    productDetailRequested(state, _action: PayloadAction<number>) { state.detailStatus = 'loading'; state.detailError = null; },
    productDetailSucceeded(state, action: PayloadAction<Product>) { state.detailStatus = 'succeeded'; state.byId[action.payload.id] = action.payload; },
    productDetailFailed(state, action: PayloadAction<string>) { state.detailStatus = 'failed'; state.detailError = action.payload; },
  },
});

export const {
  productsRequested, productsSucceeded, productsFailed,
  productDetailRequested, productDetailSucceeded, productDetailFailed,
} = productsSlice.actions;
export const selectProducts = (state: RootState) => state.products.items;
export const selectProductsStatus = (state: RootState) => state.products.status;
export const selectProductsError = (state: RootState) => state.products.error;
export default productsSlice.reducer;
```

`_action`: ব্যবহার না হলেও `PayloadAction<T>` দিতে হয়, নইলে `productsRequested()` এর payload type হারায়। `_` দিলে *unused parameter* error আসে না।

<div class="step"><span class="n">+</span><span class="t">Saga: worker + watcher (নতুন layer)</span></div>

<span class="file">src/store/sagas/productsSaga.ts</span>

```ts
import { call, put, takeLatest, all } from 'redux-saga/effects';
import type { SagaIterator } from 'redux-saga';
import type { PayloadAction } from '@reduxjs/toolkit';
import { getProducts, searchProducts, getProductById } from '../../api/productsApi';
import { errorMessage } from '../../utils/error';
import type { Product, ProductsResponse } from '../../types';
import {
  productsRequested, productsSucceeded, productsFailed,
  productDetailRequested, productDetailSucceeded, productDetailFailed,
} from '../slices/productsSlice';

export function* fetchProductsWorker(action: PayloadAction<{ search: string }>): SagaIterator {  // worker
  try {
    const query = action.payload.search.trim();
    const data: ProductsResponse = query          // yield এর result any → type নিজে দাও
      ? yield call(searchProducts, query)
      : yield call(getProducts);
    yield put(productsSucceeded(data.products));
  } catch (err) {
    yield put(productsFailed(errorMessage(err)));
  }
}

function* fetchProductDetailWorker(action: PayloadAction<number>): SagaIterator {
  try {
    const product: Product = yield call(getProductById, action.payload);
    yield put(productDetailSucceeded(product));
  } catch (err) {
    yield put(productDetailFailed(errorMessage(err)));
  }
}

export function* productsSaga(): SagaIterator {         // watcher: action শোনে
  yield all([
    takeLatest(productsRequested.type, fetchProductsWorker),
    takeLatest(productDetailRequested.type, fetchProductDetailWorker),
  ]);
}
```

**TS এ saga এর ৩ নিয়ম:**

| কী | কেন |
|---|---|
| Return type `SagaIterator` | Generator এর ভেতরের `yield` effect কিনা TS চেক করে |
| `const x: T = yield call(...)` | `yield` এর result TS জানে না (`any`), তাই নিজে বলো |
| `call(fn, ...args)` | `fn` এর argument এর type চেক হয়: `call(getProductById, 'x')` → error |

<span class="file">src/store/sagas/rootSaga.ts</span>

```ts
import { all, fork } from 'redux-saga/effects';
import type { SagaIterator } from 'redux-saga';
import { productsSaga } from './productsSaga';

export default function* rootSaga(): SagaIterator {
  yield all([fork(productsSaga)]);       // TS এ all([productsSaga()]) → type error, fork দাও
}
```

<div class="step"><span class="n">S</span><span class="t">Store: saga middleware</span></div>

<span class="file">src/store/index.ts</span>

```ts
import { combineReducers, configureStore } from '@reduxjs/toolkit';
import createSagaMiddleware from 'redux-saga';
import rootSaga from './sagas/rootSaga';
// + cartReducer, productsReducer, logger, persist imports

const rootReducer = combineReducers({ cart: cartReducer, products: productsReducer });
export type RootState = ReturnType<typeof rootReducer>;

const sagaMiddleware = createSagaMiddleware();
const savedCart = loadCart();

export const store = configureStore({
  reducer: rootReducer,
  preloadedState: savedCart ? { cart: savedCart } : undefined,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({ thunk: false }).concat(logger, cartPersistMiddleware, sagaMiddleware),
});

sagaMiddleware.run(rootSaga);   // store এর পরে

export type AppDispatch = typeof store.dispatch;   // thunk নেই, শুধু plain action
```

`createAppAsyncThunk.ts` এই branch এ লাগবে না, মুছে দাও। `thunk: false` দিলে `AppDispatch` এ thunk dispatch এর type ও থাকে না, ভুল করে thunk dispatch করলে TS ধরবে।

<div class="step"><span class="n">D</span><span class="t">Dispatch: plain action</span></div>

```ts
// useProducts
useEffect(() => {
  dispatch(productsRequested({ search }));
}, [dispatch, search]);

// useProduct(id: number)
const product = useAppSelector((state) => state.products.byId[id]) ?? null;
useEffect(() => {
  dispatch(productDetailRequested(id));
}, [dispatch, id]);
return { product, status: product ? 'succeeded' : detailStatus, error };
```

<div class="step"><span class="n">P</span><span class="t">Provider: একই, কিছু বদলাবে না</span></div>

Hook এ কোনো `async`, `.abort()`, `setTimeout` নেই। `takeLatest` নিজেই race ঠেকায়: দ্রুত `ph → pho → phone` দিলে ৩টা API call যায়, কিন্তু শুধু `phone` এর result `put` হয় (Node এ test করা)।

`takeLatest(productsRequested, ...)` (action creator সরাসরি) ও কাজ করে, তবে `.type` লিখলে পরিষ্কার।

<div class="exercise">

**✍️ Exercise 6** · (১) `playground/day6-generator.ts`: ১–৫ yield করা `Generator<number>`, `for...of` দিয়ে চালাও (`npx tsx`) · (২) উপরের SSDP + Saga setup · (৩) Slow 3G তে দ্রুত `phone`: Network এ কয়টা request, result ঠিক? · (৪) `takeEvery` দিয়ে একই test · (৫) **চ্যালেঞ্জ:** `select` effect খুঁজে product detail cache

</div>

<div class="done">

**✅ Done when** · Home + product page saga দিয়ে, `thunk: false` · `requestId` ছাড়াই race নেই · Cart আগের মতো · `takeEvery` বনাম `takeLatest` নিজে দেখেছ

</div>

| ❌ ভুল | ✅ ঠিক |
|---|---|
| `call(getProducts)` এর আগে `yield` নেই | `yield call(getProducts)` |
| `call(getProducts())` | `call(getProducts)` / `call(searchProducts, q)` |
| Worker এ `try/catch` নেই → **পুরো root saga মরে যায়** | প্রতিটা worker এ `try/catch` |
| `run()` store এর আগে | `configureStore` এর পরে |
| `function` | `function*` |
| `const data = yield call(...)` → `data: any` | `const data: ProductsResponse = yield call(...)` |
| `all([productsSaga()])` → *not assignable to StrictEffect* | `all([fork(productsSaga)])` |

<div class="quiz">

**🧠 Quiz 6** · (১) `.next('x')` এর `'x'` কোথায় যায়? (২) `yield call(fn)` বনাম `yield fn()`? (৩) Search আর checkout এ কোন `take*`? (৪) Worker এ error না ধরলে কী হয়? (৫) `yield call(...)` এর result এ type নিজে লিখতে হয় কেন?

</div>

# Day 7 · Saga advanced + তুলনা

<p class="subtitle">debounce, select, race, retry, cancel, polling, takeLeading, test। শেষে কোনটা কখন।</p>

<div class="goal">

**🎯 লক্ষ্য:** Advanced effect গুলো boilerplate এ ব্যবহার · saga test · Thunk / Saga / RTK Query সিদ্ধান্ত

</div>

## ৭.১ Effect রেফারেন্স (আজকের সব)

| Effect | কাজ | এখানে ব্যবহার |
|---|---|---|
| `debounce(ms, type, saga)` | চুপ থাকলে তবে চালাও | Search |
| `delay(ms)` | অপেক্ষা | Debounce, polling |
| `select(selector)` | State পড়া | Cache, checkout |
| `race({ a, b })` | যে আগে জেতে, বাকি cancel | Timeout |
| `retry(n, ms, fn, ...args)` | ব্যর্থ হলে আবার | Flaky API |
| `cancelled()` | `finally` তে: cancel হয়েছি? | Fetch abort |
| `take(type)` | Action না আসা পর্যন্ত থামো | Polling start/stop |
| `fork(saga)` | Non-blocking চালু | Polling task |
| `cancel(task)` | Fork করা task বন্ধ | Polling stop |
| `takeLeading` | চলাকালীন ignore | Checkout |

## ৭.২ Search: debounce + cancel

```ts
// A: শুধু debounce → ৫ অক্ষরে ১টা request
debounce(300, productsRequested.type, fetchProductsWorker)

// B: takeLatest + delay → debounce + চলমান request ও cancel (সবচেয়ে নিরাপদ)
function* debouncedSearch(action: PayloadAction<{ search: string }>): SagaIterator {
  yield delay(300);
  yield call(fetchProductsWorker, action);
}
takeLatest(productsRequested.type, debouncedSearch)
```

A তে worker শুরু হয়ে গেলে নতুন action সেটা cancel করে না। B তে `takeLatest` delay বা API call, যেখানেই থাকুক, cancel করে। Hook থেকে `setTimeout` সরাও।

## ৭.৩ `cancelled()`: fetch সত্যিই থামাও

(Day 5.১ এর মতো API তে `signal` লাগবে)

```ts
export function* fetchProductsWorker(action: ReturnType<typeof productsRequested>): SagaIterator {
  const controller = new AbortController();
  try {
    const query = action.payload.search.trim();
    const options = { signal: controller.signal };
    const data: ProductsResponse = query
      ? yield call(searchProducts, query, {}, options)
      : yield call(getProducts, {}, options);
    yield put(productsSucceeded(data.products));
  } catch (err) {
    yield put(productsFailed(errorMessage(err)));
  } finally {
    if (yield cancelled()) controller.abort();    // saga cancel → fetch cancel
  }
}
```

`ReturnType<typeof productsRequested>` = `PayloadAction<{ search: string }>`, slice থেকে সরাসরি নেওয়া। Payload বদলালে worker নিজে update হয়।

## ৭.৪ `select` + `race` + `retry`: product detail

```ts
function* fetchProductDetailWorker(action: PayloadAction<number>): SagaIterator {
  const id = action.payload;
  const cached: Product | undefined = yield select((state: RootState) => state.products.byId[id]);  // cache
  if (cached) {
    yield put(productDetailSucceeded(cached));
    return;
  }
  try {
    const { product, timeout }: { product?: Product; timeout?: true } = yield race({  // timeout
      product: retry(3, 1000, getProductById, id),                     // ৩ বার চেষ্টা
      timeout: delay(8000),
    });
    if (timeout || !product) throw new Error('সার্ভার উত্তর দেয়নি');
    yield put(productDetailSucceeded(product));
  } catch (err) {
    yield put(productDetailFailed(errorMessage(err)));
  }
}
```

`race` এর result এ শুধু জেতা key থাকে, তাই দুটোই optional (`?`)।

## ৭.৫ Polling: `take` → `fork` → `take` → `cancel`

```ts
// slice (ProductsState এ lastSearch: string যোগ)
productsRequested(state, action: PayloadAction<{ search: string; silent?: boolean }>) {
  if (!action.payload.silent) state.status = 'loading';   // polling এ loader না
  state.error = null;
  state.lastSearch = action.payload.search;
},
pollingStarted() {},
pollingStopped() {},

// saga
function* pollProducts(): SagaIterator {
  while (true) {
    yield delay(30000);
    const search: string = yield select((state: RootState) => state.products.lastSearch);
    yield put(productsRequested({ search, silent: true }));
  }
}

export function* watchPolling(): SagaIterator {
  while (true) {
    yield take(pollingStarted.type);            // শুরু হওয়ার অপেক্ষা
    const task: Task = yield fork(pollProducts); // পেছনে চালু (call দিলে আটকে যেত); Task: 'redux-saga' থেকে
    yield take(pollingStopped.type);            // বন্ধের অপেক্ষা
    yield cancel(task);
  }
}

// useProducts
useEffect(() => {
  dispatch(pollingStarted());
  return () => { dispatch(pollingStopped()); };   // cleanup কিছু return করবে না, তাই { }
}, [dispatch]);

// rootSaga: yield all([fork(productsSaga), fork(watchPolling)])
```

`while (true)` নিরাপদ: প্রতিটা `yield` এ generator থামে।

## ৭.৬ Checkout: `takeLeading` + `select`

```ts
// slices/checkoutSlice.ts
interface CheckoutState { status: Status; order: Order | null; error: string | null }
// reducers: checkoutRequested(), checkoutSucceeded(PayloadAction<Order>), checkoutFailed(PayloadAction<string>)
// store: combineReducers({ cart, products, checkout: checkoutReducer })

function* checkoutWorker(): SagaIterator {
  const items: CartItem[] = yield select(selectCartItems);
  if (items.length === 0) {
    yield put(checkoutFailed('Cart খালি!'));
    return;
  }
  try {
    const order: Order = yield call(createOrder, items);
    yield put(checkoutSucceeded(order));
    yield put(clearCart());
  } catch {
    yield put(checkoutFailed('Order দেওয়া গেল না'));
  }
}

export function* checkoutSaga(): SagaIterator {
  yield takeLeading(checkoutRequested.type, checkoutWorker);   // double-click এ ১টাই order
}
```

Saga তে `dispatch` promise দেয় না, তাই `.unwrap()` নেই। Result পড়ো state থেকে: `useAppSelector((s) => s.checkout)`।

## ৭.৭ Saga test (Vitest)

```bash
npm i -D vitest@3
```

<span class="file">src/store/sagas/productsSaga.test.ts</span>

```ts
import { describe, it, expect } from 'vitest';
import { call, put } from 'redux-saga/effects';
import { fetchProductsWorker } from './productsSaga';
import { searchProducts } from '../../api/productsApi';
import { productsRequested, productsSucceeded, productsFailed } from '../slices/productsSlice';
import type { ProductsResponse } from '../../types';

describe('fetchProductsWorker', () => {
  it('search → call API → put succeeded', () => {
    const gen = fetchProductsWorker(productsRequested({ search: 'phone' }));
    expect(gen.next().value).toEqual(call(searchProducts, 'phone'));
    const fake = { products: [{ id: 1, title: 'iPhone' }] } as ProductsResponse;  // test এ partial data
    expect(gen.next(fake).value).toEqual(put(productsSucceeded(fake.products)));
    expect(gen.next().done).toBe(true);
  });

  it('API fail → put failed', () => {
    const gen = fetchProductsWorker(productsRequested({ search: 'phone' }));
    gen.next();
    expect(gen.throw!(new Error('Network down')).value).toEqual(put(productsFailed('Network down')));
  });
});
```

`gen.throw!`: `SagaIterator` এর type এ `throw` optional, `!` দিয়ে বলছি আছে। Vitest TS নিজেই চালায়, আলাদা setup লাগে না।

`npx vitest run` · কোনো fetch mock নেই। (এটা Day 6 এর worker এর test। ৭.৩ এর `signal` version এ `call(...)` এর argument ও মেলাতে হবে।)

## ৭.৮ RTK Query (এক নজরে)

```ts
import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import type { Product, ProductsResponse } from '../types';

export const shopApi = createApi({
  reducerPath: 'shopApi',
  baseQuery: fetchBaseQuery({ baseUrl: 'https://dummyjson.com' }),
  endpoints: (build) => ({
    getProducts: build.query<Product[], string>({          // <result, arg>
      query: (search) => (search ? `/products/search?q=${encodeURIComponent(search)}` : '/products'),
      transformResponse: (res: ProductsResponse) => res.products,
    }),
    getProductById: build.query<Product, number>({ query: (id) => `/products/${id}` }),
  }),
});
export const { useGetProductsQuery, useGetProductByIdQuery } = shopApi;
// Store: reducer এ [shopApi.reducerPath]: shopApi.reducer, middleware এ .concat(shopApi.middleware)

// useProducts: data এর type Product[], হাতে কিছু লিখতে হয় না
const { data = [], isFetching, isError } = useGetProductsQuery(search.trim(), { pollingInterval: 30000 });
return { products: data, status: isError ? 'failed' : isFetching ? 'loading' : 'succeeded', error: isError ? 'Error' : null };
```

⚠️ RTK Query ভেতরে thunk ব্যবহার করে → `thunk: false` saga store এ চলবে না। আলাদা branch: `04-rtk-query` (`01-rtk` থেকে)।

<div class="exercise">

**✍️ Exercise 7** · (১) Search: debounce, তারপর `takeLatest + delay`, request গোনো · (২) `cancelled()` → *(canceled)* দেখো · (৩) Detail: `select` + `race` · (৪) Polling (test এ ৫ সেকেন্ড), Cart page এ গেলে থামে? · (৫) Checkout এ ৫ click → কয়টা POST? · (৬) Vitest চালাও, cache path এর test নিজে লেখো

</div>

<div class="done">

**✅ Done when** · দ্রুত টাইপে ১টা request · Polling শুধু Home এ · ৫ click এ ১টা POST · `npx vitest run` সবুজ · `git diff 02-thunk 03-saga -- src/store src/hooks` ব্যাখ্যা করতে পারো

</div>

| ❌ ভুল | ✅ ঠিক |
|---|---|
| Polling এ `call(pollProducts)` → কখনো stop এ পৌঁছায় না | `fork` |
| `if (cancelled())` | `if (yield cancelled())` |
| Saga result promise এ খোঁজা | State থেকে পড়ো |
| RTK Query + `thunk: false` | আলাদা branch |

<div class="quiz">

**🧠 Quiz 7** · (১) `debounce` বনাম `takeLatest + delay`, কোনটা race পুরো ঠেকায়? (২) `race` এ হেরে যাওয়া task এর কী হয়? (৩) `fork` বনাম `call`? (৪) Saga তে checkout এর result component কীভাবে জানে?

</div>
