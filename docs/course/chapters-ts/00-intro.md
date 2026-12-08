<section class="cover">
<span class="tag">৭ দিনের technical কোর্স · TypeScript</span>
<h1 class="cover-title">Redux শিখি<br>বাংলায়</h1>
<p class="cover-sub">Redux → RTK → Thunk → Saga, <b>TypeScript</b> দিয়ে।<br>কম কথা, বেশি code। SSDP rule দিয়ে মনে রাখার মতো করে।</p>
<div class="stack"><span>S · Store</span><span>S · Slice</span><span>D · Dispatch</span><span>P · Provider</span></div>
<div class="cover-art">
<svg viewBox="0 0 600 130" width="100%">
<defs><marker id="ca" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M2 1L8 5L2 9" fill="none" stroke="#3b35b8" stroke-width="1.8"/></marker></defs>
<rect x="5" y="30" width="125" height="64" rx="12" fill="#3b35b8"/><text x="67" y="60" text-anchor="middle" font-size="22" font-weight="800" fill="#fff">S</text><text x="67" y="82" text-anchor="middle" font-size="12" fill="#dcdaff">Store</text>
<line x1="133" y1="62" x2="152" y2="62" stroke="#3b35b8" stroke-width="2" marker-end="url(#ca)"/>
<rect x="155" y="30" width="125" height="64" rx="12" fill="#3b35b8"/><text x="217" y="60" text-anchor="middle" font-size="22" font-weight="800" fill="#fff">S</text><text x="217" y="82" text-anchor="middle" font-size="12" fill="#dcdaff">Slice</text>
<line x1="283" y1="62" x2="302" y2="62" stroke="#3b35b8" stroke-width="2" marker-end="url(#ca)"/>
<rect x="305" y="30" width="125" height="64" rx="12" fill="#3b35b8"/><text x="367" y="60" text-anchor="middle" font-size="22" font-weight="800" fill="#fff">D</text><text x="367" y="82" text-anchor="middle" font-size="12" fill="#dcdaff">Dispatch</text>
<line x1="433" y1="62" x2="452" y2="62" stroke="#3b35b8" stroke-width="2" marker-end="url(#ca)"/>
<rect x="455" y="30" width="125" height="64" rx="12" fill="#3b35b8"/><text x="517" y="60" text-anchor="middle" font-size="22" font-weight="800" fill="#fff">P</text><text x="517" y="82" text-anchor="middle" font-size="12" fill="#dcdaff">Provider</text>
</svg>
</div>
<div class="cover-foot"><span>Boilerplate: react-boiler (Vite + React 18 + TS)</span><span>সংস্করণ ২.০ TS · ডিসেম্বর ২০২৬</span></div>
</section>

<!--TOC-->

# Big Picture: কে কী, কেন

<p class="subtitle">পুরো কোর্সের ম্যাপ ২ পাতায়। কোডে ঢোকার আগে এটা মাথায় বসাও।</p>

## প্রথমে ৫টা জিনিস বুঝে নাও

<div class="cards">
<div class="card"><div class="ico redux">R</div><div><h4>১. Redux</h4><p>Predictable global state management library। App এর shared state একটা central <b>Store</b> এ থাকে। State বদলায় শুধু <b>action → reducer</b> দিয়ে।</p></div></div>
<div class="card"><div class="ico rtk">RTK</div><div><h4>২. Redux Toolkit (RTK)</h4><p>Redux লেখার official recommended উপায়। <code>configureStore</code>, <code>createSlice</code>, <code>createAsyncThunk</code> দিয়ে boilerplate কমায়। এখন Redux মানেই RTK।</p></div></div>
<div class="card"><div class="ico thunk">T</div><div><h4>৩. Redux Thunk</h4><p>Async কাজের (API call) middleware। Object এর বদলে <b>function</b> dispatch করা যায়। RTK এর <code>configureStore</code> এ <b>default ভাবেই থাকে</b>।</p></div></div>
<div class="card"><div class="ico saga">SG</div><div><h4>৪. Redux Saga</h4><p>Complex async এর middleware। <b>Generator function</b> দিয়ে API call, cancel, debounce, polling, background task। আলাদা করে install ও configure করতে হয়।</p></div></div>
<div class="card"><div class="ico rtkq">Q</div><div><h4>৫. RTK Query</h4><p>RTK এর ভেতরের data fetching + caching tool। Loading, error, cache, refetch নিজেই করে। শুধু server data আনার জন্য সবচেয়ে কম code।</p></div></div>
</div>

<div class="warn">

**⚠️ গুরুত্বপূর্ণ:** **Thunk আর Saga একে অপরের বিকল্প** async approach, একসাথে লাগে না। Thunk `configureStore` এ default থাকে। Saga ব্যবহার করলে `createSagaMiddleware()` আলাদা করে যোগ করতে হয়। RTK Query নিজে ভেতরে thunk ব্যবহার করে।

</div>

## কে কার উপর বসে

<figure>
<svg viewBox="0 0 640 330" width="100%">
<defs><marker id="bp" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M2 1L8 5L2 9" fill="none" stroke="#5b6275" stroke-width="1.6"/></marker></defs>
<rect x="120" y="8" width="400" height="44" rx="10" fill="#eeedfe" stroke="#3b35b8"/><text x="320" y="28" text-anchor="middle" font-size="13" font-weight="700" fill="#26215c">React UI</text><text x="320" y="44" text-anchor="middle" font-size="10" fill="#534ab7">pages/ · components/ · hooks/</text>
<line x1="320" y1="54" x2="320" y2="72" stroke="#5b6275" marker-end="url(#bp)"/>
<rect x="120" y="74" width="400" height="44" rx="10" fill="#eeedfe" stroke="#3b35b8"/><text x="320" y="94" text-anchor="middle" font-size="13" font-weight="700" fill="#26215c">react-redux</text><text x="320" y="110" text-anchor="middle" font-size="10" fill="#534ab7">Provider · useSelector · useDispatch</text>
<line x1="320" y1="120" x2="320" y2="138" stroke="#5b6275" marker-end="url(#bp)"/>
<rect x="120" y="140" width="400" height="50" rx="10" fill="#e1f5ee" stroke="#0f6e56"/><text x="320" y="160" text-anchor="middle" font-size="13" font-weight="700" fill="#04342c">Redux Toolkit</text><text x="320" y="178" text-anchor="middle" font-size="10" fill="#0f6e56">configureStore · createSlice · createSelector · createAsyncThunk</text>
<rect x="540" y="140" width="95" height="50" rx="10" fill="#fff" stroke="#0f6e56" stroke-dasharray="4 3"/><text x="587" y="161" text-anchor="middle" font-size="11" font-weight="700" fill="#04342c">Redux core</text><text x="587" y="177" text-anchor="middle" font-size="9" fill="#0f6e56">ভেতরে আছে</text>
<line x1="522" y1="165" x2="538" y2="165" stroke="#0f6e56" stroke-dasharray="3 2"/>
<text x="320" y="212" text-anchor="middle" font-size="11" fill="#5b6275">Async এর জন্য একটা বেছে নাও ↓</text>
<line x1="320" y1="192" x2="320" y2="200" stroke="#5b6275"/>
<rect x="40" y="222" width="170" height="54" rx="10" fill="#fdf3e1" stroke="#c26b0a"/><text x="125" y="243" text-anchor="middle" font-size="13" font-weight="700" fill="#633806">Thunk</text><text x="125" y="261" text-anchor="middle" font-size="10" fill="#854f0b">default · সহজ async</text>
<rect x="235" y="222" width="170" height="54" rx="10" fill="#eef6e4" stroke="#6b9e3a"/><text x="320" y="243" text-anchor="middle" font-size="13" font-weight="700" fill="#27500a">Saga</text><text x="320" y="261" text-anchor="middle" font-size="10" fill="#3b6d11">extra middleware · complex flow</text>
<rect x="430" y="222" width="170" height="54" rx="10" fill="#e3f1f6" stroke="#0f6e8c"/><text x="515" y="243" text-anchor="middle" font-size="13" font-weight="700" fill="#0b4a5e">RTK Query</text><text x="515" y="261" text-anchor="middle" font-size="10" fill="#0f6e8c">fetch + cache built-in</text>
<line x1="125" y1="278" x2="290" y2="300" stroke="#5b6275" marker-end="url(#bp)"/><line x1="320" y1="278" x2="320" y2="298" stroke="#5b6275" marker-end="url(#bp)"/><line x1="515" y1="278" x2="350" y2="300" stroke="#5b6275" marker-end="url(#bp)"/>
<rect x="240" y="300" width="160" height="26" rx="6" fill="#fff" stroke="#888780"/><text x="320" y="318" text-anchor="middle" font-size="11" fill="#444441">API (DummyJSON)</text>
</svg>
<figcaption>ছবি ০.১: Stack। উপর থেকে নিচে: UI → react-redux → RTK → async layer → API</figcaption>
</figure>

## এক টেবিলে সব

<table class="tight">
<tr><th>Tool</th><th>এক লাইনে</th><th>Boilerplate এ কোথায়</th><th>কোন দিন</th></tr>
<tr><td><b>Redux core</b></td><td>store, action, reducer এর নিয়ম</td><td><code>playground/day1.ts</code></td><td>Day 1</td></tr>
<tr><td><b>RTK</b></td><td>store + slice বানানোর সহজ উপায়</td><td><code>src/store/</code></td><td>Day 2</td></tr>
<tr><td><b>react-redux</b></td><td>React ↔ store সংযোগ</td><td><code>main.tsx</code>, <code>store/hooks.ts</code></td><td>Day 2</td></tr>
<tr><td><b>Selector / Middleware</b></td><td>দরকারি data বের করা / dispatch এর মাঝে ঢোকা</td><td><code>slices/</code>, <code>store/middleware.ts</code></td><td>Day 3</td></tr>
<tr><td><b>Thunk</b></td><td>function dispatch করে async</td><td><code>slices/productsSlice.ts</code></td><td>Day 4–5</td></tr>
<tr><td><b>Saga</b></td><td>generator দিয়ে async flow</td><td><code>src/store/sagas/</code></td><td>Day 6–7</td></tr>
<tr><td><b>RTK Query</b></td><td>API data + cache, প্রায় কোনো code ছাড়া</td><td><code>store/shopApi.ts</code></td><td>Day 7 (এক নজরে)</td></tr>
</table>

## TypeScript: বাড়তি শুধু এগুলো

<div class="rule">

**TS নিয়ম:** Type হাতে লেখো শুধু **৩ জায়গায়**: state (`interface`), action payload (`PayloadAction<T>`), function parameter। বাকি সব (action creator, selector result, thunk result) RTK নিজে **infer** করে।

</div>

| Type / helper | কী | File | দিন |
|---|---|---|---|
| `Product`, `ProductsResponse`, `Status` | API data আর request status এর shape | `src/types.ts` (আগেই আছে) | সব |
| `RootState`, `AppDispatch` | Store থেকে বের করা type, হাতে লেখা না | `store/index.ts` | Day 2 |
| `useAppSelector`, `useAppDispatch` | Typed hook, প্রতিবার `RootState` লিখতে হয় না | `store/hooks.ts` | Day 2 |
| `PayloadAction<T>` | Reducer এর `action.payload` এর type | `slices/*.ts` | Day 2 |
| `Middleware<{}, RootState>` | Typed middleware, `isAction()` guard | `store/middleware.ts` | Day 3 |
| `createAppAsyncThunk` | `state` + `rejectValue` আগে থেকে typed thunk | `store/createAppAsyncThunk.ts` | Day 4 |
| `SagaIterator` | Saga generator এর return type | `sagas/*.ts` | Day 6 |

## Context API বনাম Redux (৩ লাইনে)

| | Context | Redux |
|---|---|---|
| কাজ | Data পৌঁছে দেওয়ার পাইপ | State manager |
| Re-render | Value বদলালে **সব** consumer | `useSelector` এর value বদলালে **শুধু সেই** component |
| কখন | Theme, language, auth user | Cart, product list, ঘন ঘন বদলানো shared state |

## ৭ দিনের ম্যাপ

| ভাগ | দিন | বিষয় | কাজ |
|---|---|---|---|
| **Basic** | Day&nbsp;1 | Redux core: action, reducer, immutability | Plain Redux cart (Node) |
| | Day&nbsp;2 | RTK + **SSDP** | App এর আসল cart |
| **Mid** | Day&nbsp;3 | Selector, middleware | Cart summary, logger, localStorage |
| | Day&nbsp;4 | Thunk, `createAsyncThunk` | Product list Redux এ |
| | Day&nbsp;5 | Thunk advanced: race, abort, cache | Search, product page, checkout |
| **Advanced** | Day&nbsp;6 | Saga basics | Product list saga দিয়ে |
| | Day&nbsp;7 | Saga advanced + তুলনা | Debounce, polling, test |

**Setup:** `nvm use && npm install && npm run dev` · Type check: `npx tsc --noEmit` · Playground চালাতে: `npm i -D tsx` · Browser এ **Redux DevTools** extension · Branch: `01-rtk` (`boilerplate-ts` থেকে, Day 1–3) → `02-thunk` (Day 4–5) আর `03-saga` (Day 6–7), দুটোই `01-rtk` থেকে।

**Boilerplate এর নিয়ম:** Page কখনো Redux import করে না। শুধু ৩টা hook: `useProducts`, `useProduct(id: number)`, `useCart`। প্রতিটা দিন শুধু `src/store/` আর `src/hooks/` বদলায়। Hook এর return type নিজে লিখতে হয় না, TS infer করে।
