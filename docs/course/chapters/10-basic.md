# ভাগ ১ · Basic {.part}

Redux core আর RTK। SSDP এর ভেতরে আসলে কী চলে।

<div class="part-days"><div><b>Day 1</b>Redux core</div><div><b>Day 2</b>RTK + আসল cart</div></div>

# Day 1 · Redux core (React ছাড়া)

<p class="subtitle">RTK এর নিচে Redux কীভাবে কাজ করে। শুধু JavaScript + console।</p>

<div class="goal">

**🎯 লক্ষ্য:** ৫টা term · reducer এর নিয়ম · immutable update · plain Redux cart চালানো

</div>

## ১.১ ৫টা term

| Term | কী | Code |
|---|---|---|
| **Store** | পুরো app এর state, একটা object | `store.getState()` → `{ cart: { items: [] } }` |
| **Action** | "কী ঘটলো" এর plain object, `type` বাধ্যতামূলক | `{ type: 'cart/added', payload: {...} }` |
| **Reducer** | `(state, action) => newState` | `cartReducer(state, action)` |
| **Dispatch** | Store এ action পাঠানো | `store.dispatch(action)` |
| **Selector** | State থেকে দরকারি অংশ পড়া | `(state) => state.cart.items.length` |

**Action naming:** `'domain/eventHappened'` (অতীত কাল, ঘটনা)। ✅ `'cart/added'` ❌ `'SET_CART_ARRAY'`

**Action creator:** action বানানোর function, typo এড়াতে।

```js
const cartAdded = (product, quantity = 1) => ({ type: 'cart/added', payload: { product, quantity } });
store.dispatch(cartAdded(airpods, 2));
```

## ১.২ Redux এর ৩ নীতি

| নীতি | মানে |
|---|---|
| Single source of truth | পুরো state একটা store এ |
| State is read-only | সরাসরি বদলানো নিষেধ, action পাঠাতে হয় |
| Pure reducer দিয়ে বদল | পুরনো state + action → নতুন state |

## ১.৩ Reducer এর নিয়ম

```js
const initialState = { items: [] };

function cartReducer(state = initialState, action) {   // ১. default = initialState
  switch (action.type) {
    case 'cart/cleared':
      return { ...state, items: [] };                   // ২. নতুন object return
    default:
      return state;                                     // ৩. অচেনা action → state ফেরত
  }
}
```

- **Pure:** একই input → একই output। ভেতরে ❌ `fetch`, `localStorage`, `Math.random()`, `Date.now()`
- **Immutable:** পুরনো state বদলাবে না। Redux বদল ধরে `prev !== next` (reference) দিয়ে
- `default` না দিলে state `undefined` হয়ে যায়

## ১.৪ Immutable update: ৫টা pattern

```js
[...state.items, newItem]                                        // array এ যোগ
state.items.filter((i) => i.id !== id)                           // array থেকে বাদ
state.items.map((i) => (i.id === id ? { ...i, quantity } : i))   // একটা item বদল
{ ...state, status: 'loading' }                                  // object field বদল
{ ...state, user: { ...state.user, city: 'Dhaka' } }             // nested: প্রতি স্তরে spread
```

❌ `state.items.push(x); return state;` → একই reference, তাই UI update হবে না।

## ১.৫ Store এর ভেতরটা (২০ লাইন)

```js
function createMiniStore(reducer) {
  let state = reducer(undefined, { type: '@@INIT' });   // initialState পাওয়া
  let listeners = [];
  return {
    getState: () => state,
    dispatch(action) {
      state = reducer(state, action);                   // reducer → নতুন state
      listeners.forEach((fn) => fn());                  // সবাইকে notify
      return action;
    },
    subscribe(fn) {
      listeners.push(fn);
      return () => { listeners = listeners.filter((l) => l !== fn); };  // unsubscribe
    },
  };
}
```

`useSelector` ভেতরে `subscribe` করে, প্রতি dispatch এ selector চালিয়ে value বদলেছে কিনা দেখে।

**একাধিক reducer:** `combineReducers({ cart: cartReducer, ui: uiReducer })` → state = `{ cart, ui }`। প্রতিটা action **সব** reducer এ যায়।

## ১.৬ কাজ

<div class="exercise">

**✍️ Exercise 1:** `git checkout -b 01-rtk boilerplate` → `playground/day1.js`

```js
import { legacy_createStore as createStore } from 'redux';

function cartReducer(state = { items: [] }, action) {
  switch (action.type) {
    case 'cart/added':            // TODO: same id → quantity বাড়াও, নইলে push (immutable!)
    case 'cart/removed':          // TODO: payload = id
    case 'cart/quantityUpdated':  // TODO: payload = { id, quantity }
    case 'cart/cleared':          // TODO
    default:
      return state;
  }
}

const store = createStore(cartReducer);
store.subscribe(() => console.log(JSON.stringify(store.getState())));

const airpods = { id: 101, title: 'AirPods Max', price: 549.99 };
const lipstick = { id: 4, title: 'Red Lipstick', price: 12.99 };
store.dispatch({ type: 'cart/added', payload: { product: airpods, quantity: 1 } });
store.dispatch({ type: 'cart/added', payload: { product: airpods, quantity: 2 } });
store.dispatch({ type: 'cart/added', payload: { product: lipstick, quantity: 1 } });
store.dispatch({ type: 'cart/quantityUpdated', payload: { id: 4, quantity: 5 } });
store.dispatch({ type: 'cart/removed', payload: 101 });
store.dispatch({ type: 'cart/cleared' });
```

চালাও: `node playground/day1.js` · Bonus: action creator লেখো, `createMiniStore` দিয়ে চালাও

</div>

<div class="done">

**✅ Done when**

- Line 2: AirPods `quantity: 3` (নতুন item না)
- Line 4: lipstick `quantity: 5` · Line 5: শুধু lipstick · Line 6: `{"items":[]}`
- Code এ কোথাও `push` / `splice` / `+=` নেই

</div>

| ❌ ভুল | ✅ ঠিক |
|---|---|
| `state.items.push(x); return state` | `return { ...state, items: [...state.items, x] }` |
| `const s = { ...state }; s.items.push(x)` | Nested array ও copy করো |
| Reducer এ `localStorage.setItem` | Middleware এ (Day 3) |
| `default` নেই | `default: return state` |

<div class="quiz">

**🧠 Quiz 1** · (১) `'cart/added'` কেন `'ADD_ITEM_TO_ARRAY'` এর চেয়ে ভালো? (২) Mutate করলে badge update হয় না কেন? (৩) `subscribe` এর return function কী কাজে লাগে?

</div>

# Day 2 · RTK + আসল cart

<p class="subtitle">SSDP অধ্যায়ের cart কে পূর্ণ করা: Immer, selector, stock limit, DevTools।</p>

<div class="goal">

**🎯 লক্ষ্য:** Immer এর নিয়ম · পূর্ণ `cartSlice` · `useCart` এর পুরো contract · `useSelector` কখন re-render করে · DevTools

</div>

## ২.১ Plain Redux বনাম RTK

| Plain Redux (Day 1) | RTK |
|---|---|
| `createStore` + DevTools/middleware নিজে জোড়া | `configureStore`: সব ready |
| Action type + creator + switch আলাদা | `createSlice`: এক জায়গায়, auto-generate |
| হাতে spread | Immer: `push`, `=` লেখা যায় |
| Async library আলাদা | `createAsyncThunk` built-in |

## ২.২ Immer এর নিয়ম

Reducer এর `state` আসল state না, **draft** (proxy)। Draft বদলাও, Immer নতুন immutable state বানাবে।

```js
addItem(state, action) { state.items.push(action.payload); }   // ✅ draft বদল, return নেই
clear() { return initialState; }                                // ✅ নতুন value return
addItem(state, action) { state.items.push(x); return state; }  // ❌ দুটো একসাথে → error
(state, action) => state.items.push(x)                          // ❌ push এর length return হয়!
```

**নিয়ম:** হয় draft বদলাও, নয় নতুন value return করো। দুটো না।

## ২.৩ পূর্ণ `cartSlice`

<span class="file">src/store/slices/cartSlice.js</span>

```js
import { createSlice } from '@reduxjs/toolkit';

const initialState = { items: [] }; // item: { id, title, price, thumbnail, stock, quantity }

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    addToCart(state, action) {
      const { product, quantity = 1 } = action.payload;
      const existing = state.items.find((item) => item.id === product.id);
      if (existing) {
        existing.quantity = Math.min(existing.quantity + quantity, existing.stock);
      } else {
        state.items.push({
          id: product.id,
          title: product.title,
          price: product.price,
          thumbnail: product.thumbnail,
          stock: product.stock,
          quantity: Math.min(quantity, product.stock),
        });
      }
    },
    removeFromCart(state, action) {
      state.items = state.items.filter((item) => item.id !== action.payload);
    },
    updateQuantity(state, action) {
      const { id, quantity } = action.payload;
      const item = state.items.find((i) => i.id === id);
      if (item) item.quantity = Math.max(1, Math.min(quantity, item.stock));
    },
    clearCart() {
      return initialState;
    },
  },
});

export const { addToCart, removeFromCart, updateQuantity, clearCart } = cartSlice.actions;

export const selectCartItems = (state) => state.cart.items;
export const selectCartCount = (state) =>
  state.cart.items.reduce((sum, item) => sum + item.quantity, 0);
export const selectCartTotal = (state) =>
  state.cart.items.reduce((sum, item) => sum + item.price * item.quantity, 0);

export default cartSlice.reducer;
```

Store: placeholder মুছে `reducer: { cart: cartReducer }`।

## ২.৪ পূর্ণ `useCart`

<span class="file">src/hooks/useCart.js</span>

```js
import { useDispatch, useSelector } from 'react-redux';
import {
  addToCart, removeFromCart, updateQuantity, clearCart,
  selectCartItems, selectCartCount, selectCartTotal,
} from '../store/slices/cartSlice';

export default function useCart() {
  const dispatch = useDispatch();
  const items = useSelector(selectCartItems);
  const totalCount = useSelector(selectCartCount);
  const totalPrice = useSelector(selectCartTotal);

  return {
    items,
    totalCount,
    totalPrice,
    addToCart: (product, quantity = 1) => dispatch(addToCart({ product, quantity })),
    removeFromCart: (id) => dispatch(removeFromCart(id)),
    updateQuantity: (id, quantity) => dispatch(updateQuantity({ id, quantity })),
    clearCart: () => dispatch(clearCart()),
  };
}
```

Return shape boilerplate এর stub এর মতোই, তাই কোনো page/component বদলাতে হয় না।

## ২.৫ `useSelector` কখন re-render করে

1. প্রতিটা dispatch এর পরে selector আবার চলে
2. নতুন result `===` পুরনো result? → **না হলে** re-render
3. Number/string return → নিরাপদ। নতুন object/array return → প্রতিবার re-render (Day 3 এ fix)
4. ❌ `useSelector((state) => state)` কখনো না

**Provider ও Context, তাহলে সব re-render হয় না কেন?** Provider এর value = store reference, যেটা কখনো বদলায় না। বদল জানায় subscription।

## ২.৬ Redux DevTools

| Tab | দেখায় |
|---|---|
| Action | `type` + `payload` |
| State | Action এর পরের পুরো state |
| Diff | শুধু কী বদলালো |
| Jump / Slider | আগের যেকোনো state এ ফেরা (time-travel) |

## ২.৭ কাজ

<div class="exercise">

**✍️ Exercise 2**

1. বই না দেখে `cartSlice.js` লেখো → store এ register → `useCart` বদলাও
2. কম stock এর product এ বারবার Add → DevTools **Diff** এ quantity কোথায় থামে?
3. `playground/day2.js`: Day 1 এর dispatch গুলো `cartSlice.reducer` দিয়ে চালাও (import এ `.js` extension দাও)
4. ৩টা add, ১টা remove → DevTools slider দিয়ে time-travel

</div>

<div class="done">

**✅ Done when**

- Home ও Product page থেকে add হয়, Header badge বাড়ে
- `/cart` এ +/−, ✕, Clear কাজ করে, total ঠিক, stock এর বেশি হয় না
- শুধু `store/` আর `hooks/` বদলেছে · Refresh এ cart খালি (Day 3 এ fix)

</div>

| ❌ ভুল | ✅ ঠিক |
|---|---|
| `export default cartSlice` | `export default cartSlice.reducer` |
| `addToCart(product, 2)` | `addToCart({ product, quantity: 2 })` |
| `state.items` (selector এ) | `state.cart.items` (store key সহ) |
| Draft বদলে আবার return | যেকোনো একটা |

<div class="quiz">

**🧠 Quiz 2** · (১) Draft কী? (২) `name: 'cart'` + `reducers: { addToCart }` → action type? (৩) `useSelector` কখন re-render করে? (৪) `configureStore` নিজে কোন ৩টা জিনিস দেয়?

</div>
