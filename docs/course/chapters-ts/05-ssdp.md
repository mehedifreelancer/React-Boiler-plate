# SSDP: Redux মনে রাখার নিয়ম

<p class="subtitle">Redux = SSDP = Store → Slice → Dispatch → Provider। Implementation এ এই ক্রমে লেখো।</p>

<div class="rule">

**Redux = S · S · D · P**

| | কী | File | TS type | কতবার |
|---|---|---|---|---|
| **S**tore | পুরো app এর state এর একটাই ঘর | `store/index.ts` + `store/hooks.ts` | `RootState`, `AppDispatch` | App এ ১বার |
| **S**lice | একটা feature এর state + rules (reducers) | `store/slices/cartSlice.ts` | `CartState`, `PayloadAction<T>` | প্রতি feature এ ১টা |
| **D**ispatch | Hook থেকে action পাঠানো (+ পড়া) | `hooks/useCart.ts` | `useAppDispatch`, `useAppSelector` | যেখানে লাগে |
| **P**rovider | App কে store দিয়ে wrap করা | `src/main.tsx` | কিছু না | App এ ১বার |

</div>

<figure>
<svg viewBox="0 0 640 210" width="100%">
<defs><marker id="sd" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M2 1L8 5L2 9" fill="none" stroke="#3b35b8" stroke-width="1.6"/></marker></defs>
<g class="mono">
<rect x="5" y="10" width="148" height="190" rx="10" fill="#fff" stroke="#3b35b8"/><rect x="5" y="10" width="148" height="34" rx="10" fill="#3b35b8"/><text x="79" y="33" text-anchor="middle" font-size="14" font-weight="800" fill="#fff">1 · Store</text>
<text x="15" y="64" font-size="9.5" fill="#26215c">store/index.ts</text>
<text x="15" y="90" font-size="9" fill="#5b6275">configureStore({</text><text x="15" y="104" font-size="9" fill="#5b6275">  reducer: {</text><text x="15" y="118" font-size="9" fill="#3b35b8">    cart: cartReducer</text><text x="15" y="132" font-size="9" fill="#5b6275">  }</text><text x="15" y="146" font-size="9" fill="#5b6275">})</text>
<text x="15" y="166" font-size="9" fill="#0f6e56">type RootState</text><text x="15" y="180" font-size="9" fill="#0f6e56">type AppDispatch</text>
<rect x="165" y="10" width="148" height="190" rx="10" fill="#fff" stroke="#3b35b8"/><rect x="165" y="10" width="148" height="34" rx="10" fill="#3b35b8"/><text x="239" y="33" text-anchor="middle" font-size="14" font-weight="800" fill="#fff">2 · Slice</text>
<text x="175" y="64" font-size="9.5" fill="#26215c">slices/cartSlice.ts</text>
<text x="175" y="90" font-size="9" fill="#5b6275">createSlice({</text><text x="175" y="104" font-size="9" fill="#3b35b8">  name: 'cart',</text><text x="175" y="118" font-size="9" fill="#3b35b8">  initialState,</text><text x="175" y="132" font-size="9" fill="#3b35b8">  reducers: {...}</text><text x="175" y="146" font-size="9" fill="#5b6275">})</text>
<text x="175" y="172" font-size="9" fill="#0f6e56">→ actions</text><text x="175" y="186" font-size="9" fill="#0f6e56">→ reducer</text>
<rect x="325" y="10" width="148" height="190" rx="10" fill="#fff" stroke="#3b35b8"/><rect x="325" y="10" width="148" height="34" rx="10" fill="#3b35b8"/><text x="399" y="33" text-anchor="middle" font-size="14" font-weight="800" fill="#fff">3 · Dispatch</text>
<text x="335" y="64" font-size="9.5" fill="#26215c">hooks/useCart.ts</text>
<text x="335" y="90" font-size="9" fill="#5b6275">useAppDispatch()</text><text x="335" y="104" font-size="9" fill="#3b35b8">dispatch(</text><text x="335" y="118" font-size="9" fill="#3b35b8">  addToCart(p))</text><text x="335" y="140" font-size="9" fill="#5b6275">useAppSelector(</text><text x="335" y="154" font-size="9" fill="#3b35b8">  selectCartItems)</text>
<text x="335" y="186" font-size="9" fill="#0f6e56">component level</text>
<rect x="485" y="10" width="150" height="190" rx="10" fill="#fff" stroke="#3b35b8"/><rect x="485" y="10" width="150" height="34" rx="10" fill="#3b35b8"/><text x="560" y="33" text-anchor="middle" font-size="14" font-weight="800" fill="#fff">4 · Provider</text>
<text x="495" y="64" font-size="9.5" fill="#26215c">main.tsx</text>
<text x="495" y="90" font-size="9" fill="#3b35b8">&lt;Provider</text><text x="495" y="104" font-size="9" fill="#3b35b8">  store={store}&gt;</text><text x="495" y="118" font-size="9" fill="#5b6275">  &lt;App /&gt;</text><text x="495" y="132" font-size="9" fill="#3b35b8">&lt;/Provider&gt;</text>
<text x="495" y="186" font-size="9" fill="#0f6e56">একবারই, root এ</text>
</g>
<line x1="154" y1="105" x2="163" y2="105" stroke="#3b35b8" stroke-width="1.5" marker-end="url(#sd)"/><line x1="314" y1="105" x2="323" y2="105" stroke="#3b35b8" stroke-width="1.5" marker-end="url(#sd)"/><line x1="474" y1="105" x2="483" y2="105" stroke="#3b35b8" stroke-width="1.5" marker-end="url(#sd)"/>
</svg>
<figcaption>ছবি S.১: SSDP, প্রতিটা ধাপের file আর code এক নজরে</figcaption>
</figure>

<div class="step"><span class="n">1</span><span class="t">Store: state এর ঘর</span></div>

<span class="file">src/store/index.ts</span>

```ts
import { configureStore } from '@reduxjs/toolkit';
import cartReducer from './slices/cartSlice';

export const store = configureStore({
  reducer: {
    cart: cartReducer,          // state.cart এর মালিক cartSlice
    // products: productsReducer  ← নতুন feature এলে এখানে
  },
});

// Type হাতে লিখবে না, store থেকে বের করো
export type RootState = ReturnType<typeof store.getState>;   // { cart: CartState }
export type AppDispatch = typeof store.dispatch;              // thunk সহ dispatch
```

<span class="file">src/store/hooks.ts</span>

```ts
import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, RootState } from './index';

export const useAppDispatch = useDispatch.withTypes<AppDispatch>();
export const useAppSelector = useSelector.withTypes<RootState>();
```

- **Store দেখতে কেমন:** `store.getState()` → `{ cart: { items: [] } }`। `reducer` এর key = state এর key।
- **কেন typed hook:** সাধারণ `useSelector((state) => ...)` এ `state` হলো `unknown`। `useAppSelector` এ `state` = `RootState`, autocomplete সহ।
- `configureStore` নিজে দেয়: Redux DevTools, thunk middleware, mutation/serializable check।
- Boilerplate এ store আগেই আছে (placeholder reducer সহ)। Slice বানিয়ে এখানে register করবে।

<div class="step"><span class="n">2</span><span class="t">Slice: state + rules</span></div>

<span class="file">src/store/slices/cartSlice.ts</span>

```ts
import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { Product } from '../../types';
import type { RootState } from '../index';

export type CartItem = Pick<Product, 'id' | 'title' | 'price' | 'thumbnail' | 'stock'> & { quantity: number };
export interface CartState { items: CartItem[] }      // ← TS ১: state এর shape

const initialState: CartState = { items: [] };

const cartSlice = createSlice({
  name: 'cart',                        // action type prefix: 'cart/...'
  initialState,                        // শুরুর state (type এখান থেকেই যায়)
  reducers: {                          // rules: কোন action এ state কীভাবে বদলাবে
    addToCart(state, action: PayloadAction<{ product: Product; quantity?: number }>) {  // ← TS ২
      const { product, quantity = 1 } = action.payload;
      const item = state.items.find((i) => i.id === product.id);
      if (item) item.quantity += quantity;
      else state.items.push({ ...product, quantity });
    },
    removeFromCart(state, action: PayloadAction<number>) {
      state.items = state.items.filter((i) => i.id !== action.payload);
    },
    clearCart() {
      return initialState;
    },
  },
});

export const { addToCart, removeFromCart, clearCart } = cartSlice.actions;  // → Dispatch এ লাগবে
export const selectCartItems = (state: RootState) => state.cart.items;      // → পড়তে লাগবে
export default cartSlice.reducer;                                           // → Store এ লাগবে
```

| Slice এর অংশ | কী দেয় | কোথায় যায় |
|---|---|---|
| `name` | Action type: `'cart/addToCart'` | DevTools এ দেখা যায় |
| `initialState: CartState` | State এর shape + type | `state.cart`, `RootState['cart']` |
| `reducers` + `PayloadAction<T>` | Rules + typed action creator | `cartSlice.actions` → Dispatch |
| `cartSlice.reducer` | Reducer function | Store এর `reducer: { cart }` |

- `state.items.push()` লেখা যায় কারণ RTK এর **Immer** ভেতরে নতুন immutable state বানায় (Day 2)।
- `{ ...product, quantity }` এ Product এর বাড়তি field ও ঢোকে, TS আপত্তি করে না (extra property spread এ চেক হয় না)। Day 2 এ field বেছে নেব।
- `import type`: শুধু type আনলে `type` লেখো, build এ মুছে যায়। তাই `store ↔ slice` এর circular import runtime এ সমস্যা করে না।

<div class="step"><span class="n">3</span><span class="t">Dispatch: component level</span></div>

<span class="file">src/hooks/useCart.ts</span>

```ts
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { addToCart, removeFromCart, clearCart, selectCartItems } from '../store/slices/cartSlice';
import type { Product } from '../types';

export default function useCart() {
  const dispatch = useAppDispatch();                  // লেখা (action পাঠানো)
  const items = useAppSelector(selectCartItems);      // পড়া: CartItem[] (inferred)

  return {
    items,
    addToCart: (product: Product, quantity = 1) => dispatch(addToCart({ product, quantity })),
    removeFromCart: (id: number) => dispatch(removeFromCart(id)),
    clearCart: () => dispatch(clearCart()),
  };
}
```

Component এ ব্যবহার (boilerplate এর page গুলো এভাবেই লেখা):

```tsx
const { addToCart } = useCart();
<button onClick={() => addToCart(product)}>Add to cart</button>
```

- `addToCart({ product, quantity })` → `{ type: 'cart/addToCart', payload: { product, quantity } }`
- Action creator এ **একটা** argument = `payload`। একাধিক জিনিস পাঠাতে object দাও।
- ভুল payload দিলে (`removeFromCart('5')`) TS সাথে সাথে লাল দাগ দেয়: `PayloadAction<number>` এর কাজ এটাই।

<div class="step"><span class="n">4</span><span class="t">Provider: app কে wrap</span></div>

<span class="file">src/main.tsx</span>

```tsx
import { Provider } from 'react-redux';
import { store } from './store';

ReactDOM.createRoot(document.getElementById('root')!).render(   // ! = null না, নিশ্চিত
  <Provider store={store}>
    <App />
  </Provider>
);
```

- একবারই, root এ। Provider ছাড়া `useSelector`/`useDispatch` error দেয়।
- Boilerplate এ আগেই করা আছে।

## লেখার ক্রম বনাম চলার ক্রম

SSDP হলো **লেখার** ক্রম। App **চলার** সময় data এই পথে যায়:

<figure>
<svg viewBox="0 0 640 120" width="100%">
<defs><marker id="rf" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M2 1L8 5L2 9" fill="none" stroke="#3b35b8" stroke-width="1.6"/></marker></defs>
<rect x="5" y="20" width="110" height="50" rx="10" fill="#eeedfe" stroke="#3b35b8"/><text x="60" y="42" text-anchor="middle" font-size="12" font-weight="700" fill="#26215c">Click</text><text x="60" y="58" text-anchor="middle" font-size="9.5" fill="#534ab7">component</text>
<line x1="117" y1="45" x2="133" y2="45" stroke="#3b35b8" stroke-width="1.4" marker-end="url(#rf)"/>
<rect x="135" y="20" width="115" height="50" rx="10" fill="#e1f5ee" stroke="#0f6e56"/><text x="192" y="42" text-anchor="middle" font-size="12" font-weight="700" fill="#04342c">dispatch</text><text x="192" y="58" text-anchor="middle" font-size="9.5" fill="#0f6e56">(action)</text>
<line x1="252" y1="45" x2="268" y2="45" stroke="#3b35b8" stroke-width="1.4" marker-end="url(#rf)"/>
<rect x="270" y="20" width="115" height="50" rx="10" fill="#e1f5ee" stroke="#0f6e56"/><text x="327" y="42" text-anchor="middle" font-size="12" font-weight="700" fill="#04342c">slice reducer</text><text x="327" y="58" text-anchor="middle" font-size="9.5" fill="#0f6e56">নতুন state</text>
<line x1="387" y1="45" x2="403" y2="45" stroke="#3b35b8" stroke-width="1.4" marker-end="url(#rf)"/>
<rect x="405" y="20" width="100" height="50" rx="10" fill="#e1f5ee" stroke="#0f6e56"/><text x="455" y="42" text-anchor="middle" font-size="12" font-weight="700" fill="#04342c">store</text><text x="455" y="58" text-anchor="middle" font-size="9.5" fill="#0f6e56">save + notify</text>
<line x1="507" y1="45" x2="523" y2="45" stroke="#3b35b8" stroke-width="1.4" marker-end="url(#rf)"/>
<rect x="525" y="20" width="110" height="50" rx="10" fill="#eeedfe" stroke="#3b35b8"/><text x="580" y="42" text-anchor="middle" font-size="12" font-weight="700" fill="#26215c">useAppSelector</text><text x="580" y="58" text-anchor="middle" font-size="9.5" fill="#534ab7">re-render</text>
<path d="M580 72 L580 95 L60 95 L60 72" fill="none" stroke="#3b35b8" stroke-dasharray="4 3" stroke-width="1.2" marker-end="url(#rf)"/>
<text x="320" y="112" text-anchor="middle" font-size="10" fill="#5b6275">one-way data flow: component কখনো state সরাসরি বদলায় না</text>
</svg>
<figcaption>ছবি S.২: Runtime flow, D → Slice → Store → UI</figcaption>
</figure>

## নতুন feature? SSDP checklist

উদাহরণ: wishlist যোগ করবে।

1. **Slice:** `slices/wishlistSlice.ts` → `WishlistState` interface, `name`, `initialState`, `reducers` (`PayloadAction<T>`), export actions + reducer
2. **Store:** `reducer: { cart, wishlist: wishlistReducer }` → `RootState` নিজেই বাড়ে
3. **Dispatch:** `hooks/useWishlist.ts` → `useAppDispatch` + `useAppSelector`
4. **Provider:** কিছু করতে হবে না, একবারই করা

(নতুন feature এ ধাপ ১ আর ২ এর ক্রম উল্টায়, কারণ store আগে থেকেই আছে।)

## Async এলে SSDP কীভাবে বাড়ে

| SSDP | শুধু RTK (sync) | + Thunk (Day 4) | + Saga (Day 6) |
|---|---|---|---|
| **Store** | `configureStore` | কিছু না, thunk default | `sagaMiddleware` যোগ + `run(rootSaga)` |
| **Slice** | `reducers` | `createAppAsyncThunk` + `extraReducers` | plain action: `requested / succeeded / failed` |
| **Async layer** | নেই | Thunk slice file এই থাকে | **নতুন file:** `sagas/productsSaga.ts` |
| **TS** | `PayloadAction<T>` | Thunk এর arg + return থেকে infer | Worker: `SagaIterator`, `yield` এর result এ type লেখো |
| **Dispatch** | `dispatch(addToCart(p))` | `dispatch(fetchProducts())` → **function** | `dispatch(productsRequested())` → **plain object** |
| **Provider** | একই | একই | একই |

মনে রাখো: **SSDP সবসময় একই থাকে। Async শুধু Store এ middleware আর Slice এর পাশে একটা layer যোগ করে।**
