# ভাগ ৩ · Advanced {.part}

Redux-Saga: generator এর জাদু, effect এর ভাষা, আর জটিল async flow সহজে লেখা। শেষে সব পদ্ধতির তুলনা।

<div class="part-days"><div><b>Day 6</b>Saga basics</div><div><b>Day 7</b>Saga advanced + তুলনা</div></div>

# Day 6 · Redux-Saga এর শুরু

<p class="subtitle">Component শুধু বলবে "কী চাই"। কীভাবে, কখন, কতবার, সেটা ঠিক করবে একজন আলাদা ম্যানেজার।</p>

<div class="goal">

**🎯 আজকের লক্ষ্য**

- Thunk থাকতে saga কেন, বোঝা
- Generator function (`function*`, `yield`, `.next()`) নিজের হাতে চালানো
- Effect কী, আর `call`, `put`, `takeEvery`, `takeLatest`, `all` ব্যবহার
- Saga middleware store এ জোড়া, আর product list saga দিয়ে চালানো
- `takeEvery`, `takeLatest`, `takeLeading` এর পার্থক্য

</div>

<div class="tip">

**💡 Branch:** Saga শুরু করুন cart এর branch থেকে, thunk এর থেকে না: `git checkout -b 03-saga 01-rtk`। তাহলে শেষে thunk আর saga পাশাপাশি তুলনা করতে পারবেন।

</div>

## ৬.১ Thunk এর সীমা

Thunk সহজ আর বেশিরভাগ app এর জন্য যথেষ্ট। কিন্তু Day 5 এ দেখেছেন, শুধু "শেষ search এর result দেখাও" করতে লেগেছে debounce + abort + requestId, তিন জায়গায় code। আরো জটিল চাহিদা ভাবুন:

- "Login হওয়ার **পরে** cart sync করো, logout হলে sync **বন্ধ** করো"
- "প্রতি ৩০ সেকেন্ডে stock refresh করো, কিন্তু শুধু Home page খোলা থাকলে"
- "API ৫ সেকেন্ডে উত্তর না দিলে timeout দেখাও"
- "ব্যর্থ হলে ৩ বার চেষ্টা করো, মাঝে ১ সেকেন্ড বিরতি"

Thunk এ এগুলো সব লেখা যায়, কিন্তু code জট পাকিয়ে যায়, আর test করতে fetch mock করতে হয়। Saga এই ধরনের **flow** লেখার জন্য বানানো।

## ৬.২ Saga এর ধারণা: রান্নাঘরের ম্যানেজার

<div class="analogy">

**👨‍🍳 উদাহরণ দিয়ে বুঝি: রেস্টুরেন্ট**

Thunk এর জগতে ওয়েটার নিজেই রান্নাঘরে ঢুকে রান্না করে আসে (component যে thunk dispatch করে, সেই thunk ই API call করে)।

Saga এর জগতে ওয়েটার শুধু একটা **অর্ডার slip** (সাধারণ action) কাউন্টারে রাখে, ব্যস। রান্নাঘরে একজন **ম্যানেজার** (saga) সারাক্ষণ কাউন্টারের দিকে তাকিয়ে আছেন। নতুন slip দেখলেই তিনি ঠিক করেন: কোন বাবুর্চি রান্না করবে, আগের একই অর্ডার বাতিল হবে কিনা, একটু অপেক্ষা করবেন কিনা। রান্না শেষে তিনি আরেকটা slip পাঠান: "খাবার তৈরি"।

ওয়েটার রান্না জানে না। ম্যানেজার ওয়েটারকে চেনে না। দুজনের যোগাযোগ শুধু slip দিয়ে।

</div>

<figure>
<svg viewBox="0 0 640 250" width="100%">
<defs><marker id="a62" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M2 1L8 5L2 9" fill="none" stroke="#5b6275" stroke-width="1.6"/></marker></defs>
<rect x="10" y="20" width="150" height="52" rx="10" fill="#eeedfe" stroke="#3b35b8"/><text x="85" y="42" text-anchor="middle" font-size="13" font-weight="700" fill="#26215c">useProducts</text><text x="85" y="60" text-anchor="middle" font-size="10" fill="#534ab7">productsRequested()</text>
<line x1="162" y1="46" x2="218" y2="46" stroke="#5b6275" marker-end="url(#a62)"/>
<rect x="220" y="20" width="130" height="52" rx="10" fill="#fff" stroke="#888780"/><text x="285" y="42" text-anchor="middle" font-size="13" font-weight="700" fill="#444441">plain action</text><text x="285" y="60" text-anchor="middle" font-size="10" fill="#5f5e5a">{ type, payload }</text>
<line x1="352" y1="38" x2="438" y2="30" stroke="#5b6275" marker-end="url(#a62)"/><line x1="352" y1="56" x2="438" y2="90" stroke="#5b6275" marker-end="url(#a62)"/>
<rect x="440" y="8" width="190" height="44" rx="10" fill="#e1f5ee" stroke="#0f6e56"/><text x="535" y="28" text-anchor="middle" font-size="13" font-weight="700" fill="#04342c">reducer</text><text x="535" y="44" text-anchor="middle" font-size="10" fill="#0f6e56">status = 'loading'</text>
<rect x="440" y="68" width="190" height="44" rx="10" fill="#f5ecfb" stroke="#6b2d8f"/><text x="535" y="88" text-anchor="middle" font-size="13" font-weight="700" fill="#3c1655">watcher saga</text><text x="535" y="104" text-anchor="middle" font-size="10" fill="#6b2d8f">takeLatest শুনছে</text>
<line x1="535" y1="114" x2="535" y2="138" stroke="#5b6275" marker-end="url(#a62)"/>
<rect x="440" y="140" width="190" height="44" rx="10" fill="#f5ecfb" stroke="#6b2d8f"/><text x="535" y="160" text-anchor="middle" font-size="13" font-weight="700" fill="#3c1655">worker saga</text><text x="535" y="176" text-anchor="middle" font-size="10" fill="#6b2d8f">yield call(getProducts)</text>
<line x1="438" y1="162" x2="352" y2="162" stroke="#5b6275" marker-end="url(#a62)"/>
<rect x="220" y="140" width="130" height="44" rx="10" fill="#fff" stroke="#888780"/><text x="285" y="167" text-anchor="middle" font-size="12" fill="#444441">DummyJSON API</text>
<path d="M535 186 L535 222 L352 222" fill="none" stroke="#0f6e56" stroke-dasharray="4 3" marker-end="url(#a62)"/>
<rect x="160" y="202" width="190" height="40" rx="10" fill="#e1f5ee" stroke="#0f6e56"/><text x="255" y="226" text-anchor="middle" font-size="12" fill="#04342c">put(productsSucceeded)</text>
<path d="M158 222 L85 222 L85 76" fill="none" stroke="#0f6e56" stroke-dasharray="4 3" marker-end="url(#a62)"/>
<text x="120" y="150" text-anchor="middle" font-size="10" fill="#0f6e56">reducer → UI</text>
</svg>
<figcaption>ছবি ৬.১: একটা plain action দুই জায়গায় যায়: reducer এ আর saga তে</figcaption>
</figure>

**মূল পার্থক্য:** Thunk এ component একটা **function** dispatch করে। Saga তে component শুধু **plain object** dispatch করে। Async কাজ পুরোপুরি component থেকে আলাদা।

## ৬.৩ Generator: বুকমার্ক দেওয়া function

Saga লেখা হয় generator function দিয়ে। আগে এটা আলাদাভাবে বুঝে নিই।

<div class="analogy">

**📖 উদাহরণ দিয়ে বুঝি: বইয়ের বুকমার্ক**

সাধারণ function হলো এক বসায় পুরো বই পড়ে শেষ করা। Generator হলো বুকমার্ক দিয়ে পড়া: একটু পড়লেন (`yield`), বন্ধ করলেন, অন্য কাজে গেলেন, আবার **ঠিক সেখান থেকেই** শুরু করলেন (`.next()`)। আর ফিরে আসার সময় সাথে কিছু নিয়েও আসতে পারেন।

</div>

`playground/day6-generator.js` বানিয়ে চালান:

```js
function* rannaKori() {
  console.log('১. চুলায় ভাত বসালাম');
  const bhat = yield 'ভাত হওয়ার অপেক্ষা';     // এখানে থামবে
  console.log('৩. পেলাম:', bhat);
  yield 'তরকারি রান্না';                       // আবার থামবে
  return 'খাবার তৈরি!';
}

const g = rannaKori();          // কিছুই চলেনি এখনো! শুধু একটা generator object
console.log(g.next());          // ১. চুলায় ভাত বসালাম
                                // → { value: 'ভাত হওয়ার অপেক্ষা', done: false }
console.log('২. (বাইরে অন্য কাজ করছি...)');
console.log(g.next('ঝরঝরে ভাত')); // ৩. পেলাম: ঝরঝরে ভাত
                                // → { value: 'তরকারি রান্না', done: false }
console.log(g.next());          // → { value: 'খাবার তৈরি!', done: true }
```

তিনটা জিনিস মনে রাখুন:

1. `function*` call করলে code চলে না, একটা **generator object** আসে
2. `.next()` চালালে পরের `yield` পর্যন্ত চলে **থামে**, আর `yield` এর ডান পাশের value দেয়
3. `.next(x)` এ যা পাঠাবেন, থেমে থাকা `yield` এক্সপ্রেশন সেই `x` হয়ে যায়

Saga তে আপনি `.next()` ডাকেন না। **Saga middleware** ডাকে। আপনি `yield call(getProducts)` লিখলে middleware API call করে, উত্তর এলে `.next(উত্তর)` দিয়ে আপনার function আবার চালু করে। তাই code দেখতে sync, কিন্তু চলে async।

## ৬.৪ Effect: রেসিপি, রান্না না

Saga তে `yield getProducts()` লেখেন না। লেখেন `yield call(getProducts)`। পার্থক্য কী?

```js
import { call } from 'redux-saga/effects';

console.log(call(getProducts));
// → { '@@redux-saga/IO': true, combinator: false, type: 'CALL',
//     payload: { context: null, fn: getProducts, args: [] } }
```

`call()` API call **করে না**। এটা শুধু একটা **বর্ণনা** (plain object) বানায়: "এই function টা এই argument দিয়ে call করো"। সেই বর্ণনা `yield` করলে middleware আসল কাজটা করে। এই বর্ণনাগুলোকে বলে **effect**।

<div class="analogy">

**📝 উদাহরণ দিয়ে বুঝি: রেসিপি**

Effect হলো রেসিপির কাগজ, রান্না না। "২ কাপ চাল ধুয়ে নিন" লেখা কাগজ থেকে ভাত হয় না, কেউ সেটা পড়ে রান্না করলে তবেই হয়। লাভটা হলো: রেসিপি ঠিক আছে কিনা, সেটা রান্না না করেই পড়ে যাচাই করা যায়। Saga test করাও তাই সহজ (Day 7)।

</div>

আজকের দরকারি effect গুলো:

| Effect | কাজ | উদাহরণ |
|---|---|---|
| `call(fn, ...args)` | Function call করো, promise হলে অপেক্ষা করো | `yield call(searchProducts, 'phone')` |
| `put(action)` | Action dispatch করো | `yield put(productsSucceeded(list))` |
| `takeEvery(type, saga)` | প্রতিটা action এ worker চালাও | গুরুত্বহীন log, analytics |
| `takeLatest(type, saga)` | নতুন action এলে আগের worker বাতিল | Search, page load |
| `takeLeading(type, saga)` | চলমান worker শেষ না হলে নতুন গুলো উপেক্ষা | Checkout, payment button |
| `all([...])` | একসাথে কয়েকটা saga চালাও | Root saga |

## ৬.৫ Saga দিয়ে product list

### ধাপ ১: Slice এ সাধারণ action

Saga তে `createAsyncThunk` লাগে না। শুধু plain action আর reducer। `src/store/slices/productsSlice.js`:

```js
import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  items: [],
  status: 'idle',
  error: null,
  byId: {},
  detailStatus: 'idle',
  detailError: null,
};

const productsSlice = createSlice({
  name: 'products',
  initialState,
  reducers: {
    // payload: { search }. Reducer search ব্যবহার করে না, কিন্তু saga করবে
    productsRequested(state) {
      state.status = 'loading';
      state.error = null;
    },
    productsSucceeded(state, action) {
      state.status = 'succeeded';
      state.items = action.payload;
      action.payload.forEach((p) => { state.byId[p.id] = p; });
    },
    productsFailed(state, action) {
      state.status = 'failed';
      state.error = action.payload;
    },
    // payload: id
    productDetailRequested(state) {
      state.detailStatus = 'loading';
      state.detailError = null;
    },
    productDetailSucceeded(state, action) {
      state.detailStatus = 'succeeded';
      state.byId[action.payload.id] = action.payload;
    },
    productDetailFailed(state, action) {
      state.detailStatus = 'failed';
      state.detailError = action.payload;
    },
  },
});

export const {
  productsRequested, productsSucceeded, productsFailed,
  productDetailRequested, productDetailSucceeded, productDetailFailed,
} = productsSlice.actions;

export const selectProducts = (state) => state.products.items;
export const selectProductsStatus = (state) => state.products.status;
export const selectProductsError = (state) => state.products.error;

export default productsSlice.reducer;
```

Thunk এর নামকরণ ছিল `pending / fulfilled / rejected`। Saga তে প্রচলিত নাম `requested / succeeded / failed`। নিয়ম একটাই: নাম যেন ঘটনা বোঝায়।

### ধাপ ২: Worker আর watcher saga

`src/store/sagas/productsSaga.js`:

```js
import { call, put, takeLatest, all } from 'redux-saga/effects';
import { getProducts, searchProducts, getProductById } from '../../api/productsApi';
import {
  productsRequested, productsSucceeded, productsFailed,
  productDetailRequested, productDetailSucceeded, productDetailFailed,
} from '../slices/productsSlice';

// ── Worker: আসল কাজ করে ──
function* fetchProductsWorker(action) {
  try {
    const query = (action.payload?.search ?? '').trim();
    const data = query
      ? yield call(searchProducts, query)
      : yield call(getProducts);
    yield put(productsSucceeded(data.products));
  } catch (err) {
    yield put(productsFailed(err.message));
  }
}

function* fetchProductDetailWorker(action) {
  try {
    const product = yield call(getProductById, action.payload);
    yield put(productDetailSucceeded(product));
  } catch (err) {
    yield put(productDetailFailed(err.message));
  }
}

// ── Watcher: action এর জন্য অপেক্ষা করে, worker চালায় ──
export function* productsSaga() {
  yield all([
    takeLatest(productsRequested.type, fetchProductsWorker),
    takeLatest(productDetailRequested.type, fetchProductDetailWorker),
  ]);
}
```

`src/store/sagas/rootSaga.js`:

```js
import { all } from 'redux-saga/effects';
import { productsSaga } from './productsSaga';

export default function* rootSaga() {
  yield all([
    productsSaga(),
    // পরে আরো saga এখানে: cartSaga(), authSaga() ...
  ]);
}
```

### ধাপ ৩: Store এ saga middleware

```js
import { configureStore } from '@reduxjs/toolkit';
import createSagaMiddleware from 'redux-saga';
import cartReducer from './slices/cartSlice';
import productsReducer from './slices/productsSlice';
import rootSaga from './sagas/rootSaga';
import { logger } from './middleware';
import { loadCart, cartPersistMiddleware } from './persist';

const sagaMiddleware = createSagaMiddleware();
const savedCart = loadCart();

export const store = configureStore({
  reducer: { cart: cartReducer, products: productsReducer },
  preloadedState: savedCart ? { cart: savedCart } : undefined,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({ thunk: false })          // thunk লাগবে না
      .concat(logger, cartPersistMiddleware, sagaMiddleware),
});

sagaMiddleware.run(rootSaga);    // store তৈরির পরে saga চালু করুন
```

<div class="warn">

**⚠️ ক্রম গুরুত্বপূর্ণ:** `sagaMiddleware.run()` অবশ্যই `configureStore` এর **পরে**। আগে ডাকলে error: *"Before running a Saga, you must mount the Saga middleware on the Store"*।

</div>

### ধাপ ৪: Hook থেকে plain action

`src/hooks/useProducts.js`:

```js
export default function useProducts({ search = '' } = {}) {
  const dispatch = useDispatch();
  const products = useSelector(selectProducts);
  const status = useSelector(selectProductsStatus);
  const error = useSelector(selectProductsError);

  useEffect(() => {
    dispatch(productsRequested({ search }));
  }, [dispatch, search]);

  return { products, status, error };
}
```

`src/hooks/useProduct.js`:

```js
export default function useProduct(id) {
  const dispatch = useDispatch();
  const product = useSelector((state) => state.products.byId[id]) ?? null;
  const detailStatus = useSelector((state) => state.products.detailStatus);
  const error = useSelector((state) => state.products.detailError);

  useEffect(() => {
    dispatch(productDetailRequested(id));
  }, [dispatch, id]);

  return { product, status: product ? 'succeeded' : detailStatus, error };
}
```

Hook গুলো দেখুন: কোনো `async`, কোনো `.abort()`, কোনো `setTimeout` নেই। শুধু "এটা চাই"।

## ৬.৬ `takeEvery`, `takeLatest`, `takeLeading`

তিনটাই "action এলে worker চালাও", পার্থক্য শুধু **একসাথে অনেক action এলে** কী হয়:

<figure>
<svg viewBox="0 0 640 230" width="100%">
<text x="12" y="30" font-size="12" font-weight="700" fill="#444441">action:</text>
<circle cx="150" cy="26" r="9" fill="#eeedfe" stroke="#3b35b8"/><text x="150" y="30" text-anchor="middle" font-size="10" fill="#26215c">1</text>
<circle cx="230" cy="26" r="9" fill="#eeedfe" stroke="#3b35b8"/><text x="230" y="30" text-anchor="middle" font-size="10" fill="#26215c">2</text>
<circle cx="310" cy="26" r="9" fill="#eeedfe" stroke="#3b35b8"/><text x="310" y="30" text-anchor="middle" font-size="10" fill="#26215c">3</text>
<text x="12" y="80" font-size="12" font-weight="700" fill="#3c1655">takeEvery</text>
<rect x="150" y="60" width="160" height="12" rx="3" fill="#f5ecfb" stroke="#6b2d8f"/><rect x="230" y="76" width="160" height="12" rx="3" fill="#f5ecfb" stroke="#6b2d8f"/><rect x="310" y="92" width="160" height="12" rx="3" fill="#f5ecfb" stroke="#6b2d8f"/>
<text x="485" y="85" font-size="11" fill="#6b2d8f">৩টাই শেষ পর্যন্ত চলে</text>
<text x="12" y="140" font-size="12" font-weight="700" fill="#3c1655">takeLatest</text>
<rect x="150" y="128" width="80" height="12" rx="3" fill="#fcebeb" stroke="#a32d2d"/><text x="190" y="138" text-anchor="middle" font-size="9" fill="#791f1f">বাতিল</text>
<rect x="230" y="128" width="80" height="12" rx="3" fill="#fcebeb" stroke="#a32d2d"/><text x="270" y="138" text-anchor="middle" font-size="9" fill="#791f1f">বাতিল</text>
<rect x="310" y="128" width="160" height="12" rx="3" fill="#e1f5ee" stroke="#0f6e56"/>
<text x="485" y="139" font-size="11" fill="#0f6e56">শুধু ৩ নম্বর জেতে</text>
<text x="12" y="195" font-size="12" font-weight="700" fill="#3c1655">takeLeading</text>
<rect x="150" y="183" width="160" height="12" rx="3" fill="#e1f5ee" stroke="#0f6e56"/>
<text x="230" y="215" text-anchor="middle" font-size="9" fill="#a32d2d">২: উপেক্ষা</text><text x="310" y="215" text-anchor="middle" font-size="9" fill="#a32d2d">৩: উপেক্ষা</text>
<text x="485" y="194" font-size="11" fill="#0f6e56">শুধু ১ নম্বর চলে</text>
</svg>
<figcaption>ছবি ৬.২: একই সময়ে ৩টা action এলে তিন effect এর আচরণ</figcaption>
</figure>

| Effect | কখন ব্যবহার | Shop এ উদাহরণ |
|---|---|---|
| `takeEvery` | প্রতিটা ঘটনা গুরুত্বপূর্ণ, ক্রম কম গুরুত্বপূর্ণ | প্রতিটা "add to cart" analytics এ পাঠানো |
| `takeLatest` | শুধু সর্বশেষ চাহিদা গুরুত্বপূর্ণ | Search, product page load |
| `takeLeading` | প্রথমটা শেষ হওয়ার আগে নতুন চাহিদা অর্থহীন | Checkout বা payment button এ double-click |

Day 5 এ race ঠেকাতে লেগেছিল `requestId`। এখানে `takeLatest` নিজেই আগের worker **বাতিল** করে দেয়, তাই পুরনো উত্তর কখনো `put` হয় না। Node এ আমি এটা চালিয়ে দেখেছি: দ্রুত `ph`, `pho`, `phone` পাঠালে ৩টা API call ই যায়, কিন্তু screen এ শুধু `phone` এর result আসে।

<div class="tip">

**💡 `.type` কেন লিখি?** `takeLatest(productsRequested.type, ...)` লেখা হয়েছে। RTK এর action creator সরাসরি দিলেও (`takeLatest(productsRequested, ...)`) কাজ করে, কারণ এর `toString()` type দেয়। তবে `.type` লিখলে পড়া সহজ, আর কোন string এ মিলছে তা স্পষ্ট।

</div>

## ৬.৭ আজকের কাজ

<div class="exercise">

**✍️ Exercise 6.1:** `playground/day6-generator.js` চালান। তারপর নিজে একটা generator লিখুন যেটা ১ থেকে ৫ পর্যন্ত সংখ্যা `yield` করে, আর `for...of` দিয়ে loop চালান।

**✍️ Exercise 6.2:** ৬.৫ এর ধাপ ১-৪ করে product list আর product page saga দিয়ে চালান। Redux DevTools এ action গুলোর ক্রম দেখুন।

**✍️ Exercise 6.3:** Slow 3G তে দ্রুত `phone` টাইপ করুন। Network tab এ কয়টা request গেল? Screen এ কি সবসময় ঠিক result? (Day 5 এর সাথে তুলনা করুন)

**✍️ Exercise 6.4:** `takeLatest` এর জায়গায় `takeEvery` দিয়ে আবার 6.3 করুন। কী পার্থক্য দেখলেন?

**✍️ Exercise 6.5 (চ্যালেঞ্জ):** Product page saga তে cache যোগ করুন: product আগেই `byId` তে থাকলে API call করবেন না। (Hint: state পড়তে `select` effect লাগবে, যেটা Day 7 এর বিষয়। নিজে খুঁজে দেখুন!)

</div>

<div class="done">

**✅ কাজ শেষ হয়েছে বুঝবেন যখন:**

- Home আর product page saga দিয়ে চলে, thunk বন্ধ (`thunk: false`)
- দ্রুত টাইপ করলেও শেষ result সবসময় শেষ শব্দের, `requestId` ছাড়াই
- Cart আগের মতোই কাজ করে, refresh এও থাকে
- `takeEvery` আর `takeLatest` এর পার্থক্য নিজের চোখে দেখেছেন

</div>

<div class="warn">

**⚠️ সাধারণ ভুল**

- **`yield` ভুলে যাওয়া:** `call(getProducts)` লিখে `yield` না দিলে কিছুই হয় না, শুধু একটা object তৈরি হয়ে পড়ে থাকে
- **`call(getProducts())`:** ভেতরে `()` দিলে আপনি নিজেই function call করে ফেললেন, saga না। লিখুন `call(getProducts)` বা `call(searchProducts, q)`
- **Worker এ `try/catch` না দেওয়া:** Worker এ uncaught error হলে সেটা উপরে উঠে watcher আর **পুরো root saga মেরে ফেলে**। তারপর আর কোনো saga কাজ করবে না!
- **`sagaMiddleware.run()` store এর আগে:** error দেবে
- **Saga তে `function` লেখা, `function*` না:** `yield` তখন syntax error

</div>

<div class="quiz">

**🧠 Quiz: Day 6**

1. Generator এ `.next('x')` দিলে `'x'` কোথায় যায়?
2. `yield call(getProducts)` আর `yield getProducts()` এর মধ্যে পার্থক্য কী? Saga তে প্রথমটা কেন ভালো?
3. Search এর জন্য `takeEvery`, `takeLatest`, `takeLeading` এর মধ্যে কোনটা, আর কেন? Checkout এর জন্য কোনটা?
4. Worker saga তে `try/catch` না দিলে কী বিপদ হতে পারে?
5. Thunk এ component কী dispatch করে, আর saga তে কী dispatch করে?

</div>
