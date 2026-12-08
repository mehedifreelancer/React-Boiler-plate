# ভাগ ১ · Basic {.part}

Redux core আর RTK। SSDP এর ভেতরে আসলে কী চলে।

<div class="part-days"><div><b>Day 1</b>Redux core</div><div><b>Day 2</b>RTK + আসল cart</div></div>

# Day 1 · Redux core (React ছাড়া)

<p class="subtitle">RTK এর নিচে Redux কীভাবে কাজ করে। শুধু TypeScript + console (<code>npx tsx</code>)।</p>

<div class="goal">

**🎯 লক্ষ্য:** ৫টা term · action এর type (discriminated union) · reducer এর নিয়ম · immutable update · plain Redux cart চালানো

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

**Action এর type: discriminated union।** `type` field দেখে TS বোঝে `payload` কেমন।

```ts
type CartAction =
  | { type: 'cart/added'; payload: { product: Product; quantity: number } }
  | { type: 'cart/removed'; payload: number }
  | { type: 'cart/quantityUpdated'; payload: { id: number; quantity: number } }
  | { type: 'cart/cleared' };

// typo বা ভুল payload → compile error
store.dispatch({ type: 'cart/remove', payload: 101 });    // ❌ Did you mean '"cart/removed"'?
store.dispatch({ type: 'cart/removed', payload: '101' }); // ❌ 'string' is not assignable to 'number'
```

**Action creator:** action বানানোর function।

```ts
const cartAdded = (product: Product, quantity = 1): CartAction =>
  ({ type: 'cart/added', payload: { product, quantity } });
store.dispatch(cartAdded(airpods, 2));
```

RTK এ এই union হাতে লিখতে হয় না, `createSlice` নিজে বানায় (Day 2)। এখানে লিখছি ভেতরটা বুঝতে।

## ১.২ Redux এর ৩ নীতি

| নীতি | মানে |
|---|---|
| Single source of truth | পুরো state একটা store এ |
| State is read-only | সরাসরি বদলানো নিষেধ, action পাঠাতে হয় |
| Pure reducer দিয়ে বদল | পুরনো state + action → নতুন state |

## ১.৩ Reducer এর নিয়ম

```ts
const initialState: CartState = { items: [] };

function cartReducer(state: CartState = initialState, action: CartAction): CartState {  // ১. default
  switch (action.type) {
    case 'cart/removed':                                // এখানে action.payload: number
      return { ...state, items: state.items.filter((i) => i.id !== action.payload) };  // ২. নতুন object
    case 'cart/cleared':                                // এখানে payload নেই
      return { ...state, items: [] };
    default:
      return state;                                     // ৩. অচেনা action → state ফেরত
  }
}
```

- **Pure:** একই input → একই output। ভেতরে ❌ `fetch`, `localStorage`, `Math.random()`, `Date.now()`
- **Immutable:** পুরনো state বদলাবে না। Redux বদল ধরে `prev !== next` (reference) দিয়ে
- `default` না দিলে state `undefined` হয়ে যায়
- Return type `: CartState` লিখলে ভুল shape return করলে TS ধরে

## ১.৪ Immutable update: ৫টা pattern

```ts
[...state.items, newItem]                                        // array এ যোগ
state.items.filter((i) => i.id !== id)                           // array থেকে বাদ
state.items.map((i) => (i.id === id ? { ...i, quantity } : i))   // একটা item বদল
{ ...state, status: 'loading' }                                  // object field বদল
{ ...state, user: { ...state.user, city: 'Dhaka' } }             // nested: প্রতি স্তরে spread
```

❌ `state.items.push(x); return state;` → একই reference, তাই UI update হবে না।

## ১.৫ Store এর ভেতরটা (২০ লাইন)

```ts
function createMiniStore<S, A>(reducer: (state: S | undefined, action: A) => S) {  // generic
  let state = reducer(undefined, { type: '@@INIT' } as A);   // initialState পাওয়া
  let listeners: Array<() => void> = [];
  return {
    getState: () => state,
    dispatch(action: A) {
      state = reducer(state, action);                   // reducer → নতুন state
      listeners.forEach((fn) => fn());                  // সবাইকে notify
      return action;
    },
    subscribe(fn: () => void) {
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

**✍️ Exercise 1:** `git checkout -b 01-rtk boilerplate-ts` → `playground/day1.ts`

```ts
import { legacy_createStore as createStore } from 'redux';

interface Product { id: number; title: string; price: number }
interface CartItem extends Product { quantity: number }
interface CartState { items: CartItem[] }
// type CartAction = ...   ← ১.১ এর union এখানে কপি করো

function cartReducer(state: CartState = { items: [] }, action: CartAction): CartState {
  switch (action.type) {
    case 'cart/added':            // TODO: same id → quantity বাড়াও, নইলে নতুন item (immutable!)
    case 'cart/removed':          // TODO: action.payload এখানে number
    case 'cart/quantityUpdated':  // TODO: action.payload = { id, quantity }
    case 'cart/cleared':          // TODO
    default:
      return state;
  }
}

const store = createStore(cartReducer);
store.subscribe(() => console.log(JSON.stringify(store.getState())));

const airpods: Product = { id: 101, title: 'AirPods Max', price: 549.99 };
const lipstick: Product = { id: 4, title: 'Red Lipstick', price: 12.99 };
store.dispatch({ type: 'cart/added', payload: { product: airpods, quantity: 1 } });
store.dispatch({ type: 'cart/added', payload: { product: airpods, quantity: 2 } });
store.dispatch({ type: 'cart/added', payload: { product: lipstick, quantity: 1 } });
store.dispatch({ type: 'cart/quantityUpdated', payload: { id: 4, quantity: 5 } });
store.dispatch({ type: 'cart/removed', payload: 101 });
store.dispatch({ type: 'cart/cleared' });
```

চালাও: `npx tsx playground/day1.ts` · Type check: `npx tsc --noEmit` · Bonus: action creator লেখো, `createMiniStore` দিয়ে চালাও। Case এর ভেতরে `const` লাগলে `{ }` block দাও।

</div>

<div class="done">

**✅ Done when**

- Line 2: AirPods `quantity: 3` (নতুন item না)
- Line 4: lipstick `quantity: 5` · Line 5: শুধু lipstick · Line 6: `{"items":[]}`
- Code এ কোথাও `push` / `splice` / `+=` নেই · `tsc` এ কোনো error নেই

</div>

| ❌ ভুল | ✅ ঠিক |
|---|---|
| `state.items.push(x); return state` | `return { ...state, items: [...state.items, x] }` |
| `const s = { ...state }; s.items.push(x)` | Nested array ও copy করো |
| Reducer এ `localStorage.setItem` | Middleware এ (Day 3) |
| `default` নেই | `default: return state` |
| `action: any` | `action: CartAction` (union) |

<div class="quiz">

**🧠 Quiz 1** · (১) `'cart/added'` কেন `'ADD_ITEM_TO_ARRAY'` এর চেয়ে ভালো? (২) Mutate করলে badge update হয় না কেন? (৩) `subscribe` এর return function কী কাজে লাগে? (৪) `case 'cart/removed'` এর ভেতরে TS কীভাবে জানে payload `number`?

</div>

# Day 2 · RTK + আসল cart

<p class="subtitle">SSDP অধ্যায়ের cart কে পূর্ণ করা: Immer, selector, stock limit, DevTools।</p>

<div class="goal">

**🎯 লক্ষ্য:** Immer এর নিয়ম · পূর্ণ typed `cartSlice` · `useCart` এর পুরো contract · `useAppSelector` কখন re-render করে · DevTools

</div>

## ২.১ Plain Redux বনাম RTK

| Plain Redux (Day 1) | RTK |
|---|---|
| `createStore` + DevTools/middleware নিজে জোড়া | `configureStore`: সব ready |
| Action type + creator + switch আলাদা | `createSlice`: এক জায়গায়, auto-generate |
| হাতে spread | Immer: `push`, `=` লেখা যায় |
| Async library আলাদা | `createAsyncThunk` built-in |
| Action union হাতে লেখা (Day 1) | `PayloadAction<T>` থেকে action creator typed |

## ২.২ Immer এর নিয়ম

Reducer এর `state` আসল state না, **draft** (proxy)। Draft বদলাও, Immer নতুন immutable state বানাবে।

```ts
addItem(state, action) { state.items.push(action.payload); }   // ✅ draft বদল, return নেই
clear() { return initialState; }                                // ✅ নতুন value return
addItem(state, action) { state.items.push(x); return state; }  // ❌ দুটো একসাথে → error
(state, action) => state.items.push(x)                          // ❌ push এর length return হয়!
```

**নিয়ম:** হয় draft বদলাও, নয় নতুন value return করো। দুটো না।

## ২.৩ পূর্ণ `cartSlice`

<span class="file">src/store/slices/cartSlice.ts</span>

```ts
import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { Product } from '../../types';
import type { RootState } from '../index';

// Product থেকে শুধু দরকারি field + quantity
export type CartItem = Pick<Product, 'id' | 'title' | 'price' | 'thumbnail' | 'stock'> & { quantity: number };
export interface CartState { items: CartItem[] }

const initialState: CartState = { items: [] };

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    addToCart(state, action: PayloadAction<{ product: Product; quantity?: number }>) {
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
    removeFromCart(state, action: PayloadAction<number>) {
      state.items = state.items.filter((item) => item.id !== action.payload);
    },
    updateQuantity(state, action: PayloadAction<{ id: number; quantity: number }>) {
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

export const selectCartItems = (state: RootState) => state.cart.items;
export const selectCartCount = (state: RootState) =>
  state.cart.items.reduce((sum, item) => sum + item.quantity, 0);
export const selectCartTotal = (state: RootState) =>
  state.cart.items.reduce((sum, item) => sum + item.price * item.quantity, 0);

export default cartSlice.reducer;
```

Store: placeholder মুছে `reducer: { cart: cartReducer }` → `RootState` এখন `{ cart: CartState }`।

| TS এ কী পেলাম | কোথা থেকে |
|---|---|
| `addToCart({ product, quantity? })` | `PayloadAction<{ product: Product; quantity?: number }>` |
| `removeFromCart(id: number)` | `PayloadAction<number>` |
| `clearCart()` (argument নেই) | reducer এ `action` নেই |
| `selectCartCount` → `number` | return থেকে infer |

## ২.৪ পূর্ণ `useCart`

<span class="file">src/hooks/useCart.ts</span>

```ts
import { useAppDispatch, useAppSelector } from '../store/hooks';
import {
  addToCart, removeFromCart, updateQuantity, clearCart,
  selectCartItems, selectCartCount, selectCartTotal,
} from '../store/slices/cartSlice';
import type { Product } from '../types';

export default function useCart() {
  const dispatch = useAppDispatch();
  const items = useAppSelector(selectCartItems);
  const totalCount = useAppSelector(selectCartCount);
  const totalPrice = useAppSelector(selectCartTotal);

  return {
    items,
    totalCount,
    totalPrice,
    addToCart: (product: Product, quantity = 1) => dispatch(addToCart({ product, quantity })),
    removeFromCart: (id: number) => dispatch(removeFromCart(id)),
    updateQuantity: (id: number, quantity: number) => dispatch(updateQuantity({ id, quantity })),
    clearCart: () => dispatch(clearCart()),
  };
}
```

Return shape boilerplate এর stub এর মতোই, তাই কোনো page/component বদলাতে হয় না। Stub এর type এর সাথে না মিললে page এ TS error দেখাবে, এটাই safety net।

## ২.৫ `useAppSelector` কখন re-render করে

1. প্রতিটা dispatch এর পরে selector আবার চলে
2. নতুন result `===` পুরনো result? → **না হলে** re-render
3. Number/string return → নিরাপদ। নতুন object/array return → প্রতিবার re-render (Day 3 এ fix)
4. ❌ `useAppSelector((state) => state)` কখনো না
5. ❌ সাধারণ `useSelector` → `state` হয় `unknown`: *'state' is of type 'unknown'*। সবসময় `useAppSelector`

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

1. বই না দেখে `cartSlice.ts` লেখো → store এ register → `store/hooks.ts` → `useCart` বদলাও
2. কম stock এর product এ বারবার Add → DevTools **Diff** এ quantity কোথায় থামে?
3. `playground/day2.ts`: Day 1 এর dispatch গুলো `cartSlice.reducer` দিয়ে চালাও (`npx tsx`)। `removeFromCart('5')` লিখে TS error দেখো
4. ৩টা add, ১টা remove → DevTools slider দিয়ে time-travel

</div>

<div class="done">

**✅ Done when**

- Home ও Product page থেকে add হয়, Header badge বাড়ে
- `/cart` এ +/−, ✕, Clear কাজ করে, total ঠিক, stock এর বেশি হয় না
- শুধু `store/` আর `hooks/` বদলেছে · `npx tsc --noEmit` পরিষ্কার · Refresh এ cart খালি (Day 3 এ fix)

</div>

| ❌ ভুল | ✅ ঠিক |
|---|---|
| `export default cartSlice` | `export default cartSlice.reducer` |
| `addToCart(product, 2)` | `addToCart({ product, quantity: 2 })` |
| `state.items` (selector এ) | `state.cart.items` (store key সহ) |
| Draft বদলে আবার return | যেকোনো একটা |
| `RootState` interface হাতে লেখা | `ReturnType<typeof store.getState>` |
| `useSelector` / `useDispatch` সরাসরি | `useAppSelector` / `useAppDispatch` |

<div class="quiz">

**🧠 Quiz 2** · (১) Draft কী? (২) `name: 'cart'` + `reducers: { addToCart }` → action type? (৩) `useAppSelector` কখন re-render করে? (৪) `configureStore` নিজে কোন ৩টা জিনিস দেয়? (৫) `PayloadAction<number>` না দিলে `removeFromCart` এর argument এর type কী হয়?

</div>
