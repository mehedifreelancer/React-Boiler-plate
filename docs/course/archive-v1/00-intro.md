<section class="cover">
<span class="tag">৭ দিনের হাতে-কলমে কোর্স</span>
<h1 class="cover-title">Redux শিখি<br>বাংলায়</h1>
<p class="cover-sub">Redux → Redux Toolkit → Thunk → Redux-Saga।<br>একটা আসল e-commerce app বানাতে বানাতে, একদম শুরু থেকে advanced পর্যন্ত।</p>
<div class="stack"><span>Redux</span><span>Redux Toolkit</span><span>createAsyncThunk</span><span>Redux-Saga</span><span>RTK Query</span></div>
<div class="cover-art">
<svg viewBox="0 0 600 170" width="100%">
<defs><marker id="ca" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M2 1L8 5L2 9" fill="none" stroke="#3b35b8" stroke-width="1.8"/></marker></defs>
<rect x="10" y="55" width="120" height="56" rx="10" fill="#fff" stroke="#3b35b8" stroke-width="1.5"/><text x="70" y="80" text-anchor="middle" font-size="15" font-weight="700" fill="#1d1a6b">UI</text><text x="70" y="99" text-anchor="middle" font-size="11" fill="#5b5e86">click</text>
<line x1="134" y1="83" x2="166" y2="83" stroke="#3b35b8" stroke-width="1.5" marker-end="url(#ca)"/>
<rect x="170" y="55" width="120" height="56" rx="10" fill="#fff" stroke="#3b35b8" stroke-width="1.5"/><text x="230" y="80" text-anchor="middle" font-size="15" font-weight="700" fill="#1d1a6b">Action</text><text x="230" y="99" text-anchor="middle" font-size="11" fill="#5b5e86">কী ঘটলো</text>
<line x1="294" y1="83" x2="326" y2="83" stroke="#3b35b8" stroke-width="1.5" marker-end="url(#ca)"/>
<rect x="330" y="55" width="120" height="56" rx="10" fill="#fff" stroke="#3b35b8" stroke-width="1.5"/><text x="390" y="80" text-anchor="middle" font-size="15" font-weight="700" fill="#1d1a6b">Reducer</text><text x="390" y="99" text-anchor="middle" font-size="11" fill="#5b5e86">নতুন state</text>
<line x1="454" y1="83" x2="486" y2="83" stroke="#3b35b8" stroke-width="1.5" marker-end="url(#ca)"/>
<rect x="490" y="55" width="100" height="56" rx="10" fill="#3b35b8"/><text x="540" y="80" text-anchor="middle" font-size="15" font-weight="700" fill="#fff">Store</text><text x="540" y="99" text-anchor="middle" font-size="11" fill="#dcdaff">এক জায়গায়</text>
<path d="M540 115 C540 160, 70 160, 70 115" fill="none" stroke="#3b35b8" stroke-width="1.5" stroke-dasharray="5 4" marker-end="url(#ca)"/>
<text x="305" y="152" text-anchor="middle" font-size="11" fill="#5b5e86">useSelector → UI আবার render</text>
</svg>
</div>
<div class="cover-foot"><span>Boilerplate: react-boiler (Vite + React 18)</span><span>সংস্করণ ১.০ · ডিসেম্বর ২০২৬</span></div>
</section>

<!--TOC-->

# শুরু করার আগে {.intro}

<p class="subtitle">এই বই কীভাবে পড়বেন, কী লাগবে, আর ৭ দিনে কোথায় পৌঁছাবেন।</p>

## এই বই কার জন্য

আপনি React, JavaScript, TypeScript আর Context API জানেন। `useState`, `useEffect`, props, custom hook, এগুলো আপনার কাছে নতুন না। কিন্তু Redux দেখলে মনে হয় "এত boilerplate কেন?", আর Saga দেখলে মনে হয় "এই `function*` আবার কী?"।

এই বই সেই জায়গা থেকে শুরু করে। প্রতিটা ধারণা আগে **সহজ বাংলায় একটা বাস্তব উদাহরণ** দিয়ে বোঝানো হবে, তারপর ছবি, তারপর code। আর সব code লেখা হবে **একটাই project** এ: `react-boiler`, একটা ছোট online shop।

## ৭ দিনের রোডম্যাপ

| ভাগ | দিন | বিষয় | কী বানাবেন |
|---|---|---|---|
| **Basic** | Day&nbsp;1 | Redux এর মূল ধারণা: store, action, reducer, dispatch, immutability | React ছাড়া plain Redux দিয়ে cart |
| | Day&nbsp;2 | Redux Toolkit: `configureStore`, `createSlice`, Immer, `useSelector`, `useDispatch` | App এর আসল cart চালু |
| **Mid** | Day&nbsp;3 | Selector, `createSelector`, re-render, middleware | Cart summary, logger, cart localStorage এ save |
| | Day&nbsp;4 | Async Redux: হাতে লেখা thunk, তারপর `createAsyncThunk` | Product list Redux এ আনা |
| | Day&nbsp;5 | Thunk advanced: race condition, abort, `condition`, `rejectWithValue`, cache | Search, product page, error handling |
| **Advanced** | Day&nbsp;6 | Redux-Saga basics: generator, effect, `call`, `put`, `takeLatest` | Product list saga দিয়ে |
| | Day&nbsp;7 | Saga advanced: `debounce`, `select`, `race`, `fork`/`cancel`, testing, শেষে তুলনা | Debounced search, polling, timeout, RTK Query তে এক নজর |

## প্রতিটা দিন কীভাবে সাজানো

প্রতিটা দিন একই ছকে লেখা, যাতে কোথায় কী আছে খুঁজে পান:

<div class="goal">

**🎯 আজকের লক্ষ্য:** দিনের শেষে আপনি কী পারবেন।

</div>

<div class="analogy">

**🏪 উদাহরণ দিয়ে বুঝি:** code এর আগে বাস্তব জীবনের একটা তুলনা।

</div>

<div class="tip">

**💡 টিপ:** কাজ সহজ করার কৌশল।

</div>

<div class="warn">

**⚠️ সাবধান:** নতুনরা সবচেয়ে বেশি যে ভুলগুলো করে।

</div>

<div class="exercise">

**✍️ Exercise:** নিজে হাতে করার কাজ। **এটা skip করবেন না**, শেখা হয় এখানেই।

</div>

<div class="done">

**✅ কাজ শেষ হয়েছে বুঝবেন যখন:**

- নিজে নিজে check করার তালিকা। Print করে টিক দিন।

</div>

<div class="quiz">

**🧠 Quiz:** ছোট প্রশ্ন। উত্তর বইয়ের শেষে **পরিশিষ্ট গ** তে আছে, তবে আগে নিজে ভাবুন।

</div>

## Setup (একবারই করতে হবে)

Boilerplate এ সব package আগেই install করা আছে: React 18, React Router 6, `@reduxjs/toolkit` 2, `react-redux` 9, `redux-saga` 1। শুধু Node 20 বা তার উপরের version লাগবে।

```bash
cd ~/Project/react-boiler
nvm use          # .nvmrc থেকে Node 22 নেবে
npm install
npm run dev      # http://localhost:5173
```

Browser এ **Redux DevTools** extension install করে নিন (Chrome/Firefox store এ "Redux DevTools")। এটা ছাড়া Redux শেখা মানে চোখ বন্ধ করে গাড়ি চালানো।

## Boilerplate এর মানচিত্র

App এ ৩টা page আছে: Home (product list + search), Product page (`/products/:id`), Cart (`/cart`)। Design আর component সব শেষ করা। **আপনি শুধু state এর কাজ করবেন।**

```plaintext
src/
├── api/           productsApi.js → getProducts, searchProducts, getProductById
├── store/
│   ├── index.js   configureStore (এখন placeholder reducer)
│   ├── slices/    ← আপনার slice এখানে
│   └── sagas/     ← আপনার saga এখানে (Day 6-7)
├── hooks/         useProducts, useProduct, useCart   ← UI আর state এর একমাত্র সংযোগ
├── components/    শুধু props নেয়, Redux চেনে না
└── pages/         HomePage, ProductPage, CartPage
```

### সবচেয়ে গুরুত্বপূর্ণ নিয়ম: UI শুধু ৩টা hook চেনে

Page গুলো কখনো Redux import করে না। ওরা শুধু এই ৩টা hook call করে:

| Hook | কী return করে | কে ব্যবহার করে |
|---|---|---|
| `useProducts({ search })` | `{ products, status, error }` | HomePage |
| `useProduct(id)` | `{ product, status, error }` | ProductPage |
| `useCart()` | `{ items, totalCount, totalPrice, addToCart, removeFromCart, updateQuantity, clearCart }` | Header, ProductPage, CartPage |

`status` সবসময় এই ৪টার একটা: `'idle'`, `'loading'`, `'succeeded'` বা `'failed'`।

<div class="analogy">

**🏪 উদাহরণ দিয়ে বুঝি:** দেয়ালের বৈদ্যুতিক socket এর কথা ভাবুন। আপনার fan (UI) শুধু socket (hook) চেনে। পেছনে বিদ্যুৎ আসছে সোলার থেকে (Thunk), নাকি জেনারেটর থেকে (Saga), fan তা জানে না, জানার দরকারও নেই। আমরা ৭ দিনে শুধু "বিদ্যুৎ এর উৎস" বদলাবো, socket একই থাকবে।

</div>

## Git branch পরিকল্পনা

Boilerplate টা `boilerplate` নামে tag করা আছে। প্রতিটা ধাপ আলাদা branch এ করবেন, যাতে পরে তুলনা করতে পারেন:

```plaintext
boilerplate (tag)
 └── 01-rtk          Day 1, 2, 3   (cart)
      ├── 02-thunk   Day 4, 5      (products, thunk দিয়ে)
      └── 03-saga    Day 6, 7      (products, saga দিয়ে)
```

```bash
git checkout -b 01-rtk boilerplate     # Day 1 শুরু
git checkout -b 02-thunk 01-rtk        # Day 4 শুরু
git checkout -b 03-saga 01-rtk         # Day 6 শুরু (thunk থেকে না, cart থেকে)
```

শেষে এই command টা চালালে thunk আর saga পাশাপাশি দেখতে পাবেন। এটা নিজেই একটা চমৎকার পাঠ:

```bash
git diff 02-thunk 03-saga -- src/store src/hooks
```

<div class="tip">

**💡 টিপ: প্রশ্ন কীভাবে করবেন।** আটকে গেলে Claude কে এভাবে লিখুন: *"Day 4, createAsyncThunk অংশ, rejected case এ error আসছে না"* আর সাথে আপনার code বা error message দিন। Day আর section এর নাম দিলে আমি সরাসরি সেই জায়গা থেকে সাহায্য করতে পারবো।

</div>
