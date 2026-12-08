# পরিশিষ্ট ক · এক পাতার cheat sheet {.appendix}

<p class="subtitle">Print করে টেবিলের পাশে রাখুন।</p>

### Redux Toolkit

```js
// Slice
const slice = createSlice({
  name: 'cart',
  initialState,
  reducers: { added(state, action) { state.items.push(action.payload); } },
  extraReducers: (builder) => builder.addCase(fetchX.fulfilled, (state, action) => {}),
});
export const { added } = slice.actions;   export default slice.reducer;

// Store
configureStore({
  reducer: { cart: cartReducer },
  preloadedState,
  middleware: (getDefault) => getDefault().concat(myMiddleware),
});

// Selector
const selectTotal = createSelector([selectItems], (items) => items.reduce(...));

// React
const value = useSelector(selectTotal);   const dispatch = useDispatch();
```

### Thunk

```js
const fetchX = createAsyncThunk('x/fetch',
  async (arg, { getState, dispatch, signal, rejectWithValue }) => { return data; },
  { condition: (arg, { getState }) => true /* false হলে চলবে না */ });

const promise = dispatch(fetchX(arg));   promise.abort();
const data = await dispatch(fetchX(arg)).unwrap();   // reject হলে throw
// reducer এ: action.meta.requestId, action.meta.arg, action.meta.aborted,
//            action.payload (rejectWithValue), action.error.message
```

### Redux-Saga effects

| Effect | Blocking? | এক লাইনে |
|---|---|---|
| `call(fn, ...args)` | হ্যাঁ | function চালাও, শেষ হওয়া পর্যন্ত অপেক্ষা |
| `put(action)` | না | dispatch |
| `select(selector)` | হ্যাঁ | state পড়ো |
| `take(type)` | হ্যাঁ | ওই action না আসা পর্যন্ত থামো |
| `fork(saga)` | না | পেছনে চালাও |
| `cancel(task)` | না | fork করা task বন্ধ |
| `cancelled()` | হ্যাঁ | `finally` তে: বাতিল হয়েছি কি? |
| `delay(ms)` | হ্যাঁ | অপেক্ষা |
| `race({ a, b })` | হ্যাঁ | যে আগে শেষ, সে জেতে, বাকিরা বাতিল |
| `all([...])` | হ্যাঁ | সব একসাথে, সব শেষ পর্যন্ত অপেক্ষা |
| `retry(n, ms, fn, ...args)` | হ্যাঁ | ব্যর্থ হলে আবার চেষ্টা |
| `takeEvery(type, saga)` | না | প্রতিটায় চালাও |
| `takeLatest(type, saga)` | না | আগেরটা বাতিল, শেষটা চালাও |
| `takeLeading(type, saga)` | না | চলাকালীন নতুনগুলো উপেক্ষা |
| `debounce(ms, type, saga)` | না | চুপ থাকলে তবেই চালাও |

```js
// Saga setup
const sagaMiddleware = createSagaMiddleware();
configureStore({ reducer, middleware: (g) => g({ thunk: false }).concat(sagaMiddleware) });
sagaMiddleware.run(rootSaga);
```

# পরিশিষ্ট খ · Error message আর সমাধান {.appendix}

<p class="subtitle">Console এ লাল লেখা দেখলে এখানে খুঁজুন।</p>

| Error message (সংক্ষেপে) | কারণ | সমাধান |
|---|---|---|
| *could not find react-redux context value; please ensure the component is wrapped in a &lt;Provider&gt;* | Component `Provider` এর বাইরে | `main.jsx` এ `<Provider store={store}>` আছে কিনা দেখুন |
| *Actions must be plain objects. Instead, the actual type was: 'function'* | Thunk dispatch করেছেন, কিন্তু thunk middleware নেই | `thunk: false` দিয়েছেন? অথবা `middleware: [..]` দিয়ে default মুছে ফেলেছেন? |
| *The slice reducer for key "cart" returned undefined during initialization* | Reducer `undefined` return করছে | `initialState` দিন, `default: return state` দিন |
| *An immer producer returned a new value and modified its draft* | Reducer এ draft বদলে আবার return | যেকোনো একটা করুন (Day 2, ২.৩) |
| *Cannot assign to read only property* বা *Invariant failed: A state mutation was detected* | `createSlice` এর বাইরে state mutate | Component বা selector এ state বদলাচ্ছেন? Copy করে বদলান |
| *A non-serializable value was detected in the state* | State বা action এ Date, Map, class, function | ISO string বা plain object রাখুন |
| *Selector unknown returned a different result when called with the same parameters* | Selector প্রতিবার নতুন object/array দেয় | `createSelector` ব্যবহার করুন (Day 3) |
| *Before running a Saga, you must mount the Saga middleware on the Store* | `run()` store তৈরির আগে | `sagaMiddleware.run()` কে `configureStore` এর পরে নিন |
| *uncaught at rootSaga ...* তারপর কোনো saga কাজ করে না | Worker এ error ধরা হয়নি, root saga মারা গেছে | প্রতিটা worker এ `try/catch` |
| Thunk সবসময় fulfilled, `payload` `undefined` | Payload creator এ `return` নেই, বা error গিলে ফেলেছেন | `return data` দিন, error throw হতে দিন বা `rejectWithValue` |
| UI update হয় না, কিন্তু DevTools এ action আছে | State mutate করে একই reference return | Immutable update (Day 1, ১.৭) |
| Request দুইবার যায় (শুধু development এ) | React StrictMode | স্বাভাবিক। Cleanup এ `.abort()` দিন |

# পরিশিষ্ট গ · Quiz এর উত্তর {.appendix}

<p class="subtitle">আগে নিজে উত্তর লিখুন, তারপর মিলিয়ে দেখুন।</p>

### Day 1

1. Action **কী ঘটেছে** তা বলে, state কীভাবে বদলাবে তা reducer ঠিক করে। তাই এক ঘটনায় একাধিক reducer সাড়া দিতে পারে। `'cart/added'` ভালো, কারণ এটা ঘটনা। `'ADD_ITEM_TO_ARRAY'` ভেতরের implementation বলে দেয়।
2. Reducer আর pure থাকে না: DevTools এর time-travel এ বারবার save হবে, test এ `localStorage` লাগবে, server-side এ crash করবে, আর একই input এ আলাদা ফল হতে পারে।
3. `push` একই array বদলায়, আর একই state object return হয়। Redux `prev === next` দেখে ভাবে কিছু বদলায়নি, তাই `useSelector` re-render করায় না।
4. **সবগুলো** reducer এর কাছে যায়। যার দরকার সে কাজ করে, বাকিরা নিজের state ফেরত দেয়।
5. এটা **unsubscribe** function, listener সরিয়ে দেয়। React এ component unmount হলে (`useEffect` এর cleanup এ) `useSelector` ভেতরে এটা call করে।

### Day 2

1. Draft হলো state এর একটা proxy (ফটোকপি)। এতে বদল করলে Immer সেগুলো লিখে রাখে, শেষে বদলানো অংশগুলো নতুন object এ বানিয়ে নতুন state দেয়। আসল state ছোঁয়া হয় না।
2. `'cart/addToCart'`, অর্থাৎ `name/reducerName`।
3. প্রতিটা dispatch এর পরে selector আবার চলে। নতুন ফল পুরনোটার সাথে `===` না মিললে re-render হয়। পুরো `state` নিলে যেকোনো বদলে নতুন reference, তাই সব action এ re-render।
4. Provider এর context এ যায় শুধু store object, যেটা কখনো বদলায় না। Context value না বদলালে context এর কারণে re-render হয় না। বদল জানানো হয় subscription দিয়ে, আর প্রতিটা `useSelector` নিজে ঠিক করে render করবে কিনা।
5. Redux DevTools, thunk middleware, আর development এ mutation ও serializability check।

### Day 3

1. যা অন্য state থেকে হিসাব করে পাওয়া যায়। `totalPrice` store এ রাখলে প্রতিটা cart reducer এ আপডেট করতে হবে। কোথাও ভুললে items আর total মিলবে না।
2. Arrow function প্রতিবার নতুন object বানায়, তাই `===` সবসময় `false`, ফলে প্রতিটা action এ re-render।
3. Input selector state থেকে কাঁচা data তোলে, কোনো হিসাব না করে। Result function শুধু input বদলালে চলে আর আসল হিসাব করে। Input একই থাকলে আগের ফল ফেরত আসে।
4. আগে ডাকলে পুরনো state পাবেন। পরে ডাকলে reducer চলার পরের নতুন state।
5. Reducer কে pure রাখতে হবে। Middleware dispatch আর reducer এর মাঝে থাকে, তাই side effect এর সঠিক জায়গা। আর reducer চলার পরে নতুন state পড়তে পারে।

### Day 4

1. `typeof action === 'function'` হলে thunk হিসেবে চালায়, object হলে `next` এ পাঠায়।
2. `products/fetchList/pending`, `products/fetchList/fulfilled`, `products/fetchList/rejected`।
3. `reducers` থেকে slice নিজের action creator বানায়। `extraReducers` অন্য জায়গায় বানানো action শোনে (যেমন thunk এর action, বা অন্য slice এর action), কোনো action creator বানায় না।
4. অসম্ভব combination তৈরি হতে পারে (`isLoading` আর `isError` দুটোই `true`)। প্রতিটা reducer এ একাধিক flag ঠিক রাখতে হয়। একটা `status` এ সবসময় একটাই অবস্থা।
5. Error থেমে যায়, payload creator `undefined` return করে, তাই thunk **fulfilled** হয় `payload: undefined` নিয়ে। UI ভাববে সফল, কিন্তু list খালি।

### Day 5

1. পরে পাঠানো request আগে শেষ হয়, আর আগের ধীর request পরে এসে নতুন result মুছে দেয়। প্রতিটা pending এ `requestId` মনে রাখুন। fulfilled/rejected এ id না মিললে উপেক্ষা করুন।
2. `rejected` dispatch হয়, যেখানে `action.meta.aborted === true` (আর `action.error.name === 'AbortError'`)। Reducer এ `if (action.meta.aborted) return;`।
3. Thunk চলে না, আর ডিফল্টভাবে কোনো action dispatch হয় না।
4. `action.payload` এ। `action.error` এ থাকে serialize করা আসল error (message, name, stack), আর `payload` এ থাকে আপনার নিজের দেওয়া value।
5. `await dispatch(checkout())` সবসময় একটা action দেয় (fulfilled বা rejected), কখনো throw করে না। `.unwrap()` fulfilled এ শুধু payload দেয়, আর rejected এ throw করে, তাই `try/catch` লেখা যায়।

### Day 6

1. থেমে থাকা `yield` এক্সপ্রেশনের ফল হয়ে যায়: `const x = yield ...` এ `x` হবে `'x'`।
2. `yield getProducts()` সাথে সাথে function চালিয়ে promise yield করে। `yield call(getProducts)` শুধু একটা বর্ণনা yield করে, middleware চালায়। দ্বিতীয়টা test করা যায় (`toEqual(call(...))`), আর cancellation ঠিকমতো কাজ করে।
3. Search এ `takeLatest`, কারণ শুধু শেষ লেখাটা গুরুত্বপূর্ণ। Checkout এ `takeLeading`, কারণ চলমান order শেষ না হলে নতুন click এ দ্বিতীয় order হওয়া উচিত না।
4. Error উপরে উঠে watcher আর root saga কে বন্ধ করে দেয়। তারপর app এর কোনো saga আর কাজ করে না।
5. Thunk এ একটা function (thunk) dispatch করে। Saga তে একটা plain object action dispatch করে।

### Day 7

1. `takeLatest + delay`। `debounce` worker শুরু হওয়ার পরে আসা action এ সেই worker বাতিল করে না। `takeLatest` নতুন action এলে আগের task (delay বা API call যেখানেই থাকুক) বাতিল করে।
2. স্বয়ংক্রিয়ভাবে বাতিল (cancel) হয়ে যায়। তার `finally` block চলে, যেখানে `yield cancelled()` `true` দেয়।
3. `call` blocking: শেষ না হওয়া পর্যন্ত পরের লাইনে যায় না। `fork` non-blocking: চালু করে সাথে সাথে এগিয়ে যায়। Polling অসীম loop, `call` দিলে কখনো শেষ হতো না, তাই `take(pollingStopped)` এ পৌঁছাতো না।
4. Component `checkoutRequested` dispatch করে, আর ফল জানে `state.checkout.status` আর `order` পড়ে। Thunk এ `.unwrap()` দিয়ে promise থেকে সরাসরি ফল পাওয়া যায়।
5. একটা যুক্তিসঙ্গত উত্তর: product list আর user profile এর জন্য **RTK Query** (server data, cache)। Chat এর জন্য **saga** (socket এর event, reconnect, cancel এর মতো দীর্ঘ flow), অথবা সহজ হলে listener middleware। একাধিক উত্তর ঠিক হতে পারে, যুক্তিটাই আসল।

### Exercise 1.1 এর একটা সমাধান

```js
function cartReducer(state = initialState, action) {
  switch (action.type) {
    case 'cart/added': {
      const { product, quantity } = action.payload;
      const exists = state.items.some((item) => item.id === product.id);
      return {
        ...state,
        items: exists
          ? state.items.map((item) =>
              item.id === product.id ? { ...item, quantity: item.quantity + quantity } : item
            )
          : [...state.items, { id: product.id, title: product.title, price: product.price, quantity }],
      };
    }
    case 'cart/removed':
      return { ...state, items: state.items.filter((item) => item.id !== action.payload) };
    case 'cart/quantityUpdated': {
      const { id, quantity } = action.payload;
      return {
        ...state,
        items: state.items.map((item) => (item.id === id ? { ...item, quantity } : item)),
      };
    }
    case 'cart/cleared':
      return { ...state, items: [] };
    default:
      return state;
  }
}
```

# পরিশিষ্ট ঘ · Interview এ যে প্রশ্নগুলো আসে {.appendix}

<p class="subtitle">৭ দিন শেষে এগুলোর উত্তর নিজের ভাষায় বলতে পারলে আপনি তৈরি।</p>

| প্রশ্ন | মূল কথা (সংক্ষেপে) |
|---|---|
| Redux এর ৩টা নীতি কী? | এক store, state read-only (শুধু action দিয়ে বদল), বদল pure reducer দিয়ে |
| Context API থাকতে Redux কেন? | Selective subscription (কম re-render), predictable বদল, DevTools, middleware, async এর নির্দিষ্ট জায়গা |
| Reducer কেন pure হতে হবে? | Predictable, test করা সহজ, time-travel সম্ভব, একই input এ একই output |
| Immer কীভাবে কাজ করে? | Proxy draft এ বদল লিখে রাখে, শেষে structural sharing দিয়ে নতুন immutable state বানায় |
| Middleware কী? উদাহরণ? | dispatch আর reducer এর মাঝে চলা function `store => next => action`। Logger, thunk, saga, persist |
| Thunk কীভাবে কাজ করে? | Middleware দেখে action function কিনা। হলে `dispatch, getState` দিয়ে চালায় |
| `createAsyncThunk` এর lifecycle? | pending → fulfilled / rejected। `requestId`, `abort`, `condition`, `rejectWithValue`, `unwrap` |
| Memoized selector কেন? | নতুন reference এড়িয়ে অপ্রয়োজনীয় re-render আর ভারী হিসাব কমানো |
| Saga আর thunk এর পার্থক্য? | Thunk: function dispatch, imperative, সহজ। Saga: plain action, generator আর declarative effect, জটিল flow, সহজ test |
| `takeEvery` বনাম `takeLatest` বনাম `takeLeading`? | সবগুলো চালাও / শেষটা জেতে / প্রথমটা জেতে |
| `call` বনাম `fork`? | Blocking বনাম non-blocking |
| Saga কীভাবে test করেন? | Generator এ `.next()` দিয়ে ধাপে ধাপে, yield হওয়া effect object মিলিয়ে, mock ছাড়া |
| Race condition কীভাবে সামলাবেন? | Thunk এ `requestId` বা `abort`, saga তে `takeLatest`, RTK Query তে built-in |
| RTK Query কখন? | Server data আনা, cache, refetch, polling। Client state এর জন্য slice |
| Store এ কী রাখবেন না? | Derived data, non-serializable জিনিস, শুধু একটা component এর local UI state (যেমন input এর text) |

# আমার নোট {.notoc}

<p class="subtitle">প্রশ্ন, আটকে যাওয়া জায়গা, নিজের আবিষ্কার। পরে Claude কে জিজ্ঞেস করার জন্য লিখে রাখুন।</p>

<div class="notes">Day ___ · Section ___ · প্রশ্ন:</div>
<div class="notes">Day ___ · Section ___ · প্রশ্ন:</div>
<div class="notes">Day ___ · Section ___ · প্রশ্ন:</div>
