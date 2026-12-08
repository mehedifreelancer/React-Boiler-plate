# Quick Review: ১ পাতায় সব

<p class="subtitle">পরীক্ষার আগের রাতের পাতা। এটা পড়ে মনে না পড়লে সেই দিনে ফিরে যাও।</p>

<div class="rule">

**Redux = SSDP** · **S**tore (`configureStore` + `RootState`/`AppDispatch`, ১বার) → **S**lice (`createSlice`: `interface` state + `PayloadAction<T>` reducers) → **D**ispatch (hook এ `useAppDispatch` / `useAppSelector`) → **P**rovider (`main.tsx`, ১বার)

</div>

| # | মনে রাখো |
|---|---|
| ১ | Action = **ঘটনা** (`'cart/added'`), reducer ঠিক করে state কীভাবে বদলাবে |
| ২ | Reducer **pure + immutable**। Redux বদল ধরে reference দিয়ে (`prev !== next`) |
| ৩ | RTK এর **Immer**: draft বদলাও **অথবা** নতুন value return করো, দুটো না |
| ৪ | `useAppSelector` re-render করে শুধু result `!==` হলে। নতুন object/array → `createSelector` |
| ৫ | Store এ minimum data। Total/filter → selector (derived data) |
| ৬ | Middleware = `store => next => action`। Side effect এর জায়গা। TS: `Middleware<{}, RootState>`, `isAction()` guard |
| ৭ | `middleware: (g) => g().concat(...)`। কখনো `[...]` দিয়ে default মুছবে না |
| ৮ | **Thunk** = function dispatch। `configureStore` এ default |
| ৯ | `createAppAsyncThunk` → `pending / fulfilled / rejected` → `extraReducers` (payload নিজে typed) |
| ১০ | Race: `requestId` · Cancel: `.abort()` + `signal` · Cache: `condition` · Error: `rejectWithValue` · Result: `.unwrap()` |
| ১১ | **Saga** = plain action dispatch + generator worker। আলাদা middleware, `run(rootSaga)` store এর পরে |
| ১২ | Effect = instruction object। `call` (blocking), `fork` (non-blocking), `put` (dispatch)। TS: `SagaIterator`, `const x: T = yield call(...)` |
| ১৩ | `takeLatest` = search · `takeLeading` = checkout · `takeEvery` = সব |
| ১৪ | Worker এ `try/catch` বাধ্যতামূলক, নইলে পুরো root saga মরে |
| ১৫ | **Thunk আর Saga বিকল্প**, একসাথে লাগে না। RTK Query ভেতরে thunk ব্যবহার করে |
| ১৬ | **TS:** type লেখো ৩ জায়গায় (state, payload, parameter)। `RootState` reducer থেকে নাও (circular এড়াতে) |

## কোনটা কখন

| | `useEffect` + `useState` | Thunk | Saga | RTK Query |
|---|---|---|---|---|
| শেখা | নেই | কম | বেশি | কম |
| Code | কম, ছড়ানো | মাঝারি | বেশি | সবচেয়ে কম |
| Race / cancel | হাতে | `requestId`, `abort` | `takeLatest` | built-in |
| Cache | নেই | `condition` | `select` | built-in |
| Polling / timeout / retry | কষ্ট | কষ্ট | সহজ | polling built-in |
| "X এর পরে Y" flow | প্রায় অসম্ভব | জটিল | **শক্তি এখানেই** | উপযুক্ত না |
| Test | component test | fetch mock | mock ছাড়া | সাধারণত লাগে না |
| TS এ কষ্ট | কম | কম, সব infer | বেশি, `yield` এ type হাতে | সবচেয়ে কম |
| **কখন** | এক page এর ছোট data | সাধারণ async | জটিল, event-driven flow | Server data + cache |

<figure>
<svg viewBox="0 0 640 150" width="100%">
<defs><marker id="dz" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M2 1L8 5L2 9" fill="none" stroke="#5b6275" stroke-width="1.6"/></marker></defs>
<rect x="5" y="45" width="120" height="44" rx="10" fill="#fff" stroke="#888780"/><text x="65" y="72" text-anchor="middle" font-size="12" font-weight="700" fill="#444441">নতুন async কাজ</text>
<line x1="127" y1="67" x2="148" y2="67" stroke="#5b6275" marker-end="url(#dz)"/>
<rect x="150" y="45" width="170" height="44" rx="10" fill="#fdf3e1" stroke="#ba7517"/><text x="235" y="64" text-anchor="middle" font-size="11" font-weight="700" fill="#633806">শুধু server data</text><text x="235" y="80" text-anchor="middle" font-size="11" font-weight="700" fill="#633806">আনা + দেখানো?</text>
<line x1="235" y1="43" x2="235" y2="24" stroke="#0f6e8c" marker-end="url(#dz)"/><text x="250" y="36" font-size="10" fill="#0f6e8c">হ্যাঁ</text>
<rect x="175" y="0" width="120" height="22" rx="6" fill="#e3f1f6" stroke="#0f6e8c"/><text x="235" y="15" text-anchor="middle" font-size="11" font-weight="700" fill="#0b4a5e">RTK Query</text>
<line x1="322" y1="67" x2="343" y2="67" stroke="#5b6275" marker-end="url(#dz)"/><text x="332" y="60" text-anchor="middle" font-size="10" fill="#a32d2d">না</text>
<rect x="345" y="45" width="170" height="44" rx="10" fill="#fdf3e1" stroke="#ba7517"/><text x="430" y="64" text-anchor="middle" font-size="11" font-weight="700" fill="#633806">cancel, polling,</text><text x="430" y="80" text-anchor="middle" font-size="11" font-weight="700" fill="#633806">wait-for-X flow?</text>
<line x1="430" y1="43" x2="430" y2="24" stroke="#6b9e3a" marker-end="url(#dz)"/><text x="445" y="36" font-size="10" fill="#3b6d11">হ্যাঁ</text>
<rect x="385" y="0" width="90" height="22" rx="6" fill="#eef6e4" stroke="#6b9e3a"/><text x="430" y="15" text-anchor="middle" font-size="11" font-weight="700" fill="#27500a">Saga</text>
<line x1="517" y1="67" x2="533" y2="67" stroke="#5b6275" marker-end="url(#dz)"/><text x="525" y="60" text-anchor="middle" font-size="10" fill="#a32d2d">না</text>
<rect x="535" y="45" width="100" height="44" rx="10" fill="#fdf3e1" stroke="#c26b0a"/><text x="585" y="72" text-anchor="middle" font-size="11" font-weight="700" fill="#633806">Thunk</text>
<text x="320" y="125" text-anchor="middle" font-size="10" fill="#5b6275">বাস্তবে মিলিয়ে: server data = RTK Query, complex flow = Saga / listener middleware</text>
</svg>
<figcaption>ছবি R.১: সিদ্ধান্ত</figcaption>
</figure>

# Cheat sheet

### RTK

```ts
interface XState { items: Item[]; status: Status }
const initialState: XState = { items: [], status: 'idle' };
const slice = createSlice({ name: 'x', initialState,
  reducers: { added(state, action: PayloadAction<Item>) {} },
  extraReducers: (b) => b.addCase(thunk.fulfilled, (state, action) => {}) });
export const { added } = slice.actions;  export default slice.reducer;

const rootReducer = combineReducers({ cart, x });
export type RootState = ReturnType<typeof rootReducer>;
export const store = configureStore({ reducer: rootReducer, preloadedState, middleware: (g) => g().concat(mw) });
export type AppDispatch = typeof store.dispatch;
export const useAppDispatch = useDispatch.withTypes<AppDispatch>();
export const useAppSelector = useSelector.withTypes<RootState>();

createSelector([selectA, (_s: RootState, id: number) => id], (a, id) => result);
const mw: Middleware<{}, RootState> = (store) => (next) => (action) => { if (isAction(action)) {} return next(action); };
```

### Thunk

```ts
export const createAppAsyncThunk = createAsyncThunk.withTypes<{ state: RootState; dispatch: AppDispatch; rejectValue: string }>();
const t = createAppAsyncThunk('x/fetch',
  async (arg: Arg, { getState, dispatch, signal, rejectWithValue }) => data,
  { condition: (arg, { getState }) => boolean });
const p = dispatch(t(arg));  p.abort();  await dispatch(t(arg)).unwrap();
// action.meta: { arg, requestId, aborted } · action.payload · action.error.message
```

### Saga

```ts
const sagaMiddleware = createSagaMiddleware();
configureStore({ reducer, middleware: (g) => g({ thunk: false }).concat(sagaMiddleware) });
sagaMiddleware.run(rootSaga);

function* worker(action: PayloadAction<Arg>): SagaIterator {
  try { const d: Data = yield call(api, action.payload); yield put(ok(d)); }
  catch (e) { yield put(fail(errorMessage(e))); }
  finally { if (yield cancelled()) { /* cleanup */ } }
}
function* watcher(): SagaIterator { yield takeLatest(req.type, worker); }
function* rootSaga(): SagaIterator { yield all([fork(watcher)]); }
```

| Blocking (অপেক্ষা করে) | Non-blocking |
|---|---|
| `call`, `select`, `take`, `delay`, `race`, `all`, `retry`, `cancelled` | `put`, `fork`, `cancel`, `takeEvery`, `takeLatest`, `takeLeading`, `debounce` |

# Error → সমাধান

| Error (সংক্ষেপে) | সমাধান |
|---|---|
| *could not find react-redux context value* | `<Provider store={store}>` দিয়ে wrap |
| *Actions must be plain objects ... 'function'* | Thunk middleware নেই: `thunk: false` বা `middleware: [...]` দিয়েছ? |
| *reducer for key "cart" returned undefined* | `initialState` + `default: return state` |
| *immer producer returned a new value and modified its draft* | Draft বদলাও অথবা return, একটা |
| *A state mutation was detected* | Slice এর বাইরে state বদলিও না |
| *A non-serializable value was detected* | Date/Map/class/function না, plain data রাখো |
| *Selector ... returned a different result* | `createSelector` |
| *Before running a Saga, you must mount the Saga middleware* | `run()` কে `configureStore` এর পরে |
| *uncaught at rootSaga*, তারপর saga চলে না | Worker এ `try/catch` |
| Thunk fulfilled কিন্তু `payload` undefined | `return` দাও, error গিলবে না |
| DevTools এ action আছে, UI বদলায় না | Mutate করে একই reference return করছ |
| **TS** *'state' is of type 'unknown'* | `useSelector` না, `useAppSelector` |
| **TS** *AsyncThunkAction ... not assignable to ... 'UnknownAction'* | `useDispatch` না, `useAppDispatch` |
| **TS** *'RootState' circularly references itself* | `RootState = ReturnType<typeof rootReducer>` |
| **TS** *'err' is of type 'unknown'* | `errorMessage(err)` / `err instanceof Error` |
| **TS** *'action' is of type 'unknown'* (middleware) | `if (isAction(action))` |
| **TS** *Expected 1 arguments, but got 2* (`addToCart(p, 2)`) | Payload একটা object: `addToCart({ product, quantity: 2 })` |
| **TS** *SagaIterator ... not assignable to ... StrictEffect* | `all([fork(saga)])` |

# Quiz এর উত্তর

| Day | উত্তর |
|---|---|
| **1** | (১) ঘটনা বলে, implementation না; একাধিক reducer সাড়া দিতে পারে · (২) একই reference → `prev === next` → useSelector চুপ · (৩) Unsubscribe, unmount এ · (৪) Discriminated union: `type` literal দেখে TS union ছোট করে (narrowing) |
| **2** | (১) Proxy copy, Immer বদল লিখে নতুন state বানায় · (২) `'cart/addToCart'` · (৩) Dispatch এর পরে result `!==` হলে · (৪) DevTools, thunk, mutation/serializable check · (৫) `any`, কোনো check নেই |
| **3** | (১) অন্য state থেকে হিসাব করা data; store এ রাখলে গরমিল · (২) প্রতিবার নতুন object, `===` false · (৩) আগে = পুরনো, পরে = নতুন state · (৪) Reducer pure থাকে; middleware reducer এর পরের state পায় · (৫) Thunk function ও middleware দিয়ে যায়, তাই সব action object না |
| **4** | (১) `typeof action === 'function'` · (২) pending, fulfilled, rejected · (৩) `reducers` নিজের action বানায়; `extraReducers` বাইরের action শোনে · (৪) Thunk fulfilled হয়, payload undefined |
| **5** | (১) শেষ `requestId` মনে রাখে, অন্যগুলোর result বাদ · (২) rejected, `meta.aborted === true` · (৩) Thunk চলে না, action ও না · (৪) `action.payload` · (৫) fulfilled → payload, rejected → throw |
| **6** | (১) থেমে থাকা `yield` এর ফল হয় · (২) `call` শুধু বর্ণনা, middleware চালায়; test আর cancel সম্ভব · (৩) Search → `takeLatest`, checkout → `takeLeading` · (৪) Root saga মরে, কোনো saga আর চলে না · (৫) Middleware কী value দেবে TS আগে জানে না, তাই `yield` = `any` |
| **7** | (১) `takeLatest + delay`, চলমান worker ও cancel করে · (২) Cancel হয়, `finally` চলে · (৩) `call` অপেক্ষা করে, `fork` করে না · (৪) State থেকে (`state.checkout`); thunk এ `.unwrap()` |

<div class="notes">আমার প্রশ্ন · Day ___ · Section ___ :</div>
