# ভাগ ২ · Mid {.part}

Selector দিয়ে performance, middleware দিয়ে Redux এর ভেতরে ঢোকা, আর thunk দিয়ে API এর জগৎ।

<div class="part-days"><div><b>Day 3</b>Selector + Middleware</div><div><b>Day 4</b>Async + Thunk</div><div><b>Day 5</b>Thunk advanced</div></div>

# Day 3 · Selector, re-render আর middleware

<p class="subtitle">Store এ কী রাখবো আর কী হিসাব করে বের করবো। তারপর dispatch আর reducer এর মাঝখানে ঢুকে পড়া।</p>

<div class="goal">

**🎯 আজকের লক্ষ্য**

- কোন data store এ রাখবেন আর কোনটা হিসাব করে বের করবেন (derived data), বোঝা
- Selector কেন অপ্রয়োজনীয় re-render ঘটায়, আর `createSelector` দিয়ে কীভাবে ঠিক করবেন
- Middleware এর গঠন `store => next => action` বুঝে নিজে একটা logger লেখা
- Cart কে `localStorage` এ save করা, যাতে refresh করলেও না হারায়

</div>

## ৩.১ Store এ কী রাখবো, কী রাখবো না

<div class="analogy">

**🎂 উদাহরণ দিয়ে বুঝি: জন্মতারিখ আর বয়স**

আপনার ফর্মে কেউ জন্মতারিখ লেখে, বয়স লেখে না। কারণ বয়স জন্মতারিখ থেকে **হিসাব করে** বের করা যায়। দুইটাই লিখে রাখলে একদিন বয়স বদলাতে ভুলে যাবেন, তখন দুই তথ্য মিলবে না।

</div>

Cart এর ক্ষেত্রেও তাই। `items` হলো জন্মতারিখ, আর `totalCount`, `totalPrice` হলো বয়স।

```js
// ❌ খারাপ: total কে store এ রাখা
{ items: [...], totalCount: 3, totalPrice: 1112.97 }
// প্রতিটা reducer এ total ও আপডেট করতে হবে, একটায় ভুললেই গরমিল

// ✅ ভালো: store এ শুধু মূল data, বাকিটা selector এ হিসাব
{ items: [...] }
const selectCartCount = (state) => state.cart.items.reduce((sum, i) => sum + i.quantity, 0);
```

**নিয়ম:** Store এ রাখুন **ন্যূনতম** data। যা হিসাব করে পাওয়া যায় (total, filtered list, sorted list, "in stock" কিনা), তা selector এ বের করুন।

## ৩.২ যে selector চুপিচুপি app ধীর করে

Day 2 এর `selectCartCount` একটা **number** return করে। Number `===` দিয়ে মেলানো সহজ, তাই কোনো সমস্যা নেই। এবার এমন একটা selector দেখি যেটা **object** return করে:

```js
// CartSummary তে count আর total একসাথে লাগবে, তাই ভাবলাম একটা selector বানাই
const selectCartSummary = (state) => ({
  count: state.cart.items.reduce((s, i) => s + i.quantity, 0),
  total: state.cart.items.reduce((s, i) => s + i.price * i.quantity, 0),
});

const summary = useSelector(selectCartSummary);  // ⚠️ সমস্যা!
```

এই selector **প্রতিবার নতুন object** বানায়। `{ count: 3 } === { count: 3 }` হলো `false`। তাই store এ **যেকোনো** action হলেই (cart এর সাথে সম্পর্ক না থাকলেও) এই component re-render হবে। `react-redux` development mode এ console এ সতর্কও করে দেয়: *"Selector unknown returned a different result when called with the same parameters"*।

`.filter()`, `.map()`, `.sort()` ও নতুন array বানায়। তাই এগুলো selector এর ভেতরে থাকলেও একই সমস্যা।

## ৩.৩ `createSelector`: মনে রাখা হিসাব

<div class="analogy">

**🧮 উদাহরণ দিয়ে বুঝি: মুদি দোকানের হিসাব**

আপনি প্রতিদিন একই ৫টা জিনিস কেনেন। বুদ্ধিমান দোকানদার প্রতিবার ক্যালকুলেটর চাপেন না। তিনি দেখেন **"জিনিসগুলো কি গতকালের মতোই?"** হ্যাঁ হলে গতকালের লেখা মোটটাই বলে দেন। শুধু তালিকা বদলালে তবেই আবার যোগ করেন।

</div>

`createSelector` এই দোকানদার। এটা দুই ভাগে কাজ করে:

<figure>
<svg viewBox="0 0 640 200" width="100%">
<defs><marker id="a33" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M2 1L8 5L2 9" fill="none" stroke="#5b6275" stroke-width="1.6"/></marker></defs>
<rect x="10" y="70" width="140" height="56" rx="10" fill="#e1f5ee" stroke="#0f6e56"/><text x="80" y="94" text-anchor="middle" font-size="13" font-weight="700" fill="#04342c">Input selector</text><text x="80" y="113" text-anchor="middle" font-size="11" fill="#0f6e56">state.cart.items</text>
<line x1="153" y1="98" x2="197" y2="98" stroke="#5b6275" marker-end="url(#a33)"/>
<polygon points="275,58 345,98 275,138 205,98" fill="#fdf3e1" stroke="#ba7517"/><text x="275" y="94" text-anchor="middle" font-size="12" font-weight="700" fill="#633806">items কি</text><text x="275" y="110" text-anchor="middle" font-size="12" font-weight="700" fill="#633806">আগেরটাই?</text>
<line x1="345" y1="98" x2="400" y2="40" stroke="#0f6e56" stroke-width="1.5" marker-end="url(#a33)"/><text x="360" y="58" font-size="11" fill="#0f6e56">হ্যাঁ</text>
<rect x="405" y="14" width="225" height="50" rx="10" fill="#e1f5ee" stroke="#0f6e56"/><text x="517" y="36" text-anchor="middle" font-size="13" font-weight="700" fill="#04342c">আগের ফলটাই ফেরত</text><text x="517" y="54" text-anchor="middle" font-size="11" fill="#0f6e56">একই reference, re-render নেই</text>
<line x1="345" y1="98" x2="400" y2="156" stroke="#a32d2d" stroke-width="1.5" marker-end="url(#a33)"/><text x="360" y="146" font-size="11" fill="#a32d2d">না</text>
<rect x="405" y="132" width="225" height="50" rx="10" fill="#fdf3e1" stroke="#ba7517"/><text x="517" y="154" text-anchor="middle" font-size="13" font-weight="700" fill="#633806">Result function চালাও</text><text x="517" y="172" text-anchor="middle" font-size="11" fill="#854f0b">নতুন হিসাব, নতুন ফল মনে রাখো</text>
</svg>
<figcaption>ছবি ৩.১: createSelector input না বদলালে আগের ফলই ফেরত দেয় (memoization)</figcaption>
</figure>

`cartSlice.js` এ selector গুলো এভাবে আপগ্রেড করুন:

```js
import { createSlice, createSelector } from '@reduxjs/toolkit';

// ... slice আগের মতো ...

// ১. Input selector: শুধু কাঁচা data তুলে আনে, কোনো হিসাব না
export const selectCartItems = (state) => state.cart.items;

// ২. Memoized selector: items বদলালে তবেই আবার হিসাব
export const selectCartCount = createSelector(
  [selectCartItems],
  (items) => items.reduce((sum, item) => sum + item.quantity, 0)
);

export const selectCartTotal = createSelector(
  [selectCartItems],
  (items) => items.reduce((sum, item) => sum + item.price * item.quantity, 0)
);

// ৩. Selector দিয়ে selector বানানো: object return করলেও এখন নিরাপদ
export const selectCartSummary = createSelector(
  [selectCartCount, selectCartTotal],
  (count, total) => ({ count, total })
);
```

### Argument সহ selector

কোনো একটা product cart এ কতগুলো আছে, সেটা জানতে চাই:

```js
export const selectQuantityInCart = createSelector(
  [selectCartItems, (state, productId) => productId],
  (items, productId) => items.find((i) => i.id === productId)?.quantity ?? 0
);

// ব্যবহার
const inCart = useSelector((state) => selectQuantityInCart(state, product.id));
```

<div class="tip">

**💡 কখন `createSelector` লাগবে, কখন না**

- Selector সরাসরি state এর একটা অংশ ফেরত দেয় (`state => state.cart.items`): **লাগবে না**
- Number, string, boolean ফেরত দেয়, আর হিসাব সস্তা: **সাধারণত লাগবে না**
- নতুন object বা array বানায় (`.map`, `.filter`, `{...}`): **অবশ্যই লাগবে**
- হিসাব ভারী (হাজার item sort করা): **লাগবে**

</div>

## ৩.৪ Re-render নিজের চোখে দেখা

বিশ্বাস না করে মেপে দেখুন। `src/components/Header.jsx` এ সাময়িকভাবে একটা line যোগ করুন (পরে মুছে দেবেন):

```jsx
export default function Header() {
  const { totalCount } = useCart();
  console.log('Header render', totalCount);   // সাময়িক
  // ...
}
```

এবার search box এ লিখুন (যেটা cart এর সাথে সম্পর্কহীন)। Header কি render হচ্ছে? তারপর cart এ item যোগ করুন। এখন? React DevTools এর **Profiler → "Highlight updates when components render"** চালু করলে কে render হচ্ছে, রঙ দিয়ে দেখায়।

## ৩.৫ Middleware: dispatch আর reducer এর মাঝের চেকপোস্ট

<div class="analogy">

**✈️ উদাহরণ দিয়ে বুঝি: এয়ারপোর্ট**

প্লেনে ওঠার আগে প্রতিটা যাত্রী (action) কয়েকটা চেকপোস্ট পার হয়: টিকিট চেক, সিকিউরিটি, ইমিগ্রেশন। প্রতিটা চেকপোস্ট যাত্রীকে দেখতে পারে, খাতায় নাম লিখতে পারে, আটকে দিতে পারে, বা পরের চেকপোস্টে পাঠিয়ে দিতে পারে। শেষে যাত্রী প্লেনে (reducer) ওঠে।

</div>

<figure>
<svg viewBox="0 0 640 140" width="100%">
<defs><marker id="a35" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M2 1L8 5L2 9" fill="none" stroke="#3b35b8" stroke-width="1.6"/></marker></defs>
<rect x="5" y="40" width="105" height="56" rx="10" fill="#eeedfe" stroke="#3b35b8"/><text x="57" y="64" text-anchor="middle" font-size="13" font-weight="700" fill="#26215c">dispatch</text><text x="57" y="82" text-anchor="middle" font-size="10" fill="#534ab7">(action)</text>
<line x1="112" y1="68" x2="132" y2="68" stroke="#3b35b8" stroke-width="1.4" marker-end="url(#a35)"/>
<rect x="135" y="40" width="110" height="56" rx="10" fill="#fdf3e1" stroke="#ba7517"/><text x="190" y="64" text-anchor="middle" font-size="13" font-weight="700" fill="#633806">thunk</text><text x="190" y="82" text-anchor="middle" font-size="10" fill="#854f0b">function হলে চালাও</text>
<line x1="247" y1="68" x2="267" y2="68" stroke="#3b35b8" stroke-width="1.4" marker-end="url(#a35)"/>
<rect x="270" y="40" width="110" height="56" rx="10" fill="#fdf3e1" stroke="#ba7517"/><text x="325" y="64" text-anchor="middle" font-size="13" font-weight="700" fill="#633806">logger</text><text x="325" y="82" text-anchor="middle" font-size="10" fill="#854f0b">console এ লেখো</text>
<line x1="382" y1="68" x2="402" y2="68" stroke="#3b35b8" stroke-width="1.4" marker-end="url(#a35)"/>
<rect x="405" y="40" width="110" height="56" rx="10" fill="#fdf3e1" stroke="#ba7517"/><text x="460" y="64" text-anchor="middle" font-size="13" font-weight="700" fill="#633806">persist</text><text x="460" y="82" text-anchor="middle" font-size="10" fill="#854f0b">cart save করো</text>
<line x1="517" y1="68" x2="537" y2="68" stroke="#3b35b8" stroke-width="1.4" marker-end="url(#a35)"/>
<rect x="540" y="40" width="95" height="56" rx="10" fill="#e1f5ee" stroke="#0f6e56"/><text x="587" y="64" text-anchor="middle" font-size="13" font-weight="700" fill="#04342c">reducer</text><text x="587" y="82" text-anchor="middle" font-size="10" fill="#0f6e56">নতুন state</text>
<text x="320" y="125" text-anchor="middle" font-size="11" fill="#5b6275">প্রতিটা middleware next(action) ডেকে পরের জনের কাছে পাঠায়</text>
</svg>
<figcaption>ছবি ৩.২: Middleware এর সারি। Thunk নিজেও একটা middleware (Day 4)</figcaption>
</figure>

Middleware দেখতে একটু অদ্ভুত: তিনটা arrow function একটার ভেতরে আরেকটা।

```js
const myMiddleware = (store) => (next) => (action) => {
  // ১. action reducer এ যাওয়ার আগে
  const result = next(action);   // ২. পরের চেকপোস্টে পাঠাও (শেষে reducer)
  // ৩. reducer চলার পরে, store.getState() এ এখন নতুন state
  return result;
};
```

| অংশ | কী পায় | কেন |
|---|---|---|
| `store` | `getState`, `dispatch` | State পড়া বা নতুন action পাঠানো |
| `next` | পরের middleware (শেষে reducer) | Action কে সামনে এগিয়ে দেওয়া |
| `action` | এই মুহূর্তের action | দেখা, বদলানো, আটকানো |

`next(action)` না ডাকলে action **আটকে যায়**, reducer পর্যন্ত পৌঁছায় না।

### নিজের প্রথম middleware: logger

`src/store/middleware.js` বানান:

```js
export const logger = (store) => (next) => (action) => {
  console.group(action.type);
  console.log('আগে :', store.getState());
  console.log('action:', action);
  const result = next(action);
  console.log('পরে :', store.getState());
  console.groupEnd();
  return result;
};
```

Store এ জুড়ে দিন। `getDefaultMiddleware()` দিয়ে RTK এর নিজের middleware গুলো (thunk, পাহারাদার) রেখে তারপর নিজেরটা যোগ করবেন:

```js
export const store = configureStore({
  reducer: { cart: cartReducer },
  middleware: (getDefaultMiddleware) => getDefaultMiddleware().concat(logger),
});
```

<div class="warn">

**⚠️ সাবধান:** `middleware: [logger]` লিখলে RTK এর default middleware (thunk সহ) **মুছে যাবে**। সবসময় `getDefaultMiddleware().concat(...)` ব্যবহার করুন।

</div>

## ৩.৬ Cart কে `localStorage` এ রাখা

এখন page refresh করলে cart খালি হয়ে যায়। Save করার কাজ reducer এ রাখা নিষেধ (side effect!)। কিন্তু middleware ঠিক এই ধরনের কাজের জায়গা।

দুইটা কাজ লাগবে: **(ক)** app শুরুর সময় পুরনো cart পড়া, **(খ)** প্রতিটা cart action এর পরে save করা।

`src/store/persist.js`:

```js
const KEY = 'redux-shop:cart';

// (ক) শুরুতে পড়া
export function loadCart() {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? JSON.parse(raw) : undefined;
  } catch {
    return undefined;   // private mode বা ভাঙা JSON হলে খালি cart দিয়ে শুরু
  }
}

export function saveCart(cart) {
  try {
    localStorage.setItem(KEY, JSON.stringify(cart));
  } catch {
    // storage ভরে গেলে চুপচাপ এড়িয়ে যাই
  }
}

// (খ) প্রতিটা cart action এর পরে save
export const cartPersistMiddleware = (store) => (next) => (action) => {
  const result = next(action);                 // আগে reducer চলুক
  if (action.type.startsWith('cart/')) {       // শুধু cart এর action এ
    saveCart(store.getState().cart);
  }
  return result;
};
```

`src/store/index.js`:

```js
import { configureStore } from '@reduxjs/toolkit';
import cartReducer from './slices/cartSlice';
import { logger } from './middleware';
import { loadCart, cartPersistMiddleware } from './persist';

const savedCart = loadCart();

export const store = configureStore({
  reducer: { cart: cartReducer },
  preloadedState: savedCart ? { cart: savedCart } : undefined,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(logger, cartPersistMiddleware),
});
```

`preloadedState` হলো store এর **শুরুর state**। এটা reducer এর `initialState` এর জায়গা নেয়।

<div class="tip">

**💡 আরেকটা উপায়: Listener middleware।** RTK তে `createListenerMiddleware` নামে একটা built-in middleware আছে, যেটা "এই action হলে এই কাজ করো" ধরনের কাজের জন্য বানানো। একে saga এর ছোট ভাই বলা যায়:

```js
import { createListenerMiddleware, isAnyOf } from '@reduxjs/toolkit';

export const listener = createListenerMiddleware();
listener.startListening({
  matcher: isAnyOf(addToCart, removeFromCart, updateQuantity, clearCart),
  effect: (action, api) => saveCart(api.getState().cart),
});
// store এ: getDefaultMiddleware().prepend(listener.middleware)
```

আজকে হাতে লেখা middleware টাই করুন, যাতে ভেতরটা বোঝেন। Listener টা bonus।

</div>

## ৩.৭ আজকের কাজ

<div class="exercise">

**✍️ Exercise 3.1:** `selectCartCount`, `selectCartTotal` কে `createSelector` দিয়ে লিখুন। `selectCartSummary` যোগ করুন, তারপর `useCart` এ count আর total এর জন্য দুইটা `useSelector` এর বদলে একটা `useSelector(selectCartSummary)` ব্যবহার করে দেখুন। Console এ কোনো warning আসছে?

**✍️ Exercise 3.2:** একবার `createSelector` **ছাড়া** `selectCartSummary` লিখে দেখুন (৩.২ এর মতো)। Console এর warning পড়ুন, আর ৩.৪ এর পদ্ধতিতে re-render গুনুন। তারপর আবার ঠিক করুন।

**✍️ Exercise 3.3:** Logger middleware বানিয়ে জুড়ুন। Console এ প্রতিটা action এর আগে-পরে state দেখুন।

**✍️ Exercise 3.4:** `localStorage` persist যোগ করুন। Cart এ ৩টা item রেখে page refresh দিন। Browser DevTools → Application → Local Storage এ `redux-shop:cart` key দেখুন।

**✍️ Exercise 3.5 (চ্যালেঞ্জ):** একটা middleware লিখুন যেটা cart এ ১০টার বেশি item হলে `addToCart` action টা **আটকে দেয়** (`next` না ডেকে) আর console এ সতর্ক করে।

</div>

<div class="done">

**✅ কাজ শেষ হয়েছে বুঝবেন যখন:**

- Search box এ লিখলে Header আর re-render হয় না, cart বদলালে হয়
- Console এ "returned a different result" warning নেই
- Refresh দিলেও cart থেকে যায়
- Logger প্রতিটা action এর আগে-পরে state দেখায়
- ১০ item সীমার middleware কাজ করে (চ্যালেঞ্জ)

</div>

<div class="warn">

**⚠️ সাধারণ ভুল**

- **Total store এ রাখা:** derived data store এ রাখলে একদিন গরমিল হবেই
- **Input selector এ হিসাব করা:** `createSelector([(s) => s.cart.items.filter(...)], ...)` লিখলে memo কাজ করে না, কারণ input প্রতিবার নতুন array
- **`middleware: [logger]`:** default middleware হারিয়ে যায়
- **`next(action)` return না করা:** পরে thunk এর promise হারিয়ে যাবে (Day 4 এ `.unwrap()` কাজ করবে না)
- **Persist middleware এ `next` এর আগে state পড়া:** তখন পুরনো state save হয়

</div>

<div class="quiz">

**🧠 Quiz: Day 3**

1. "Derived data" কী? Cart এর `totalPrice` store এ রাখলে কী সমস্যা হতে পারে?
2. `useSelector(state => ({ count: ..., total: ... }))` কেন প্রতিটা action এ re-render ঘটায়?
3. `createSelector` এর input selector আর result function এর কাজ কী কী?
4. Middleware এর ভেতরে `next(action)` এর আগে আর পরে `store.getState()` ডাকলে কী পার্থক্য পাবেন?
5. `localStorage` এ save করার কাজ reducer এ না রেখে middleware এ কেন রাখলাম?

</div>
