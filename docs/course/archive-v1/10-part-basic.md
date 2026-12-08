# ভাগ ১ · Basic {.part}

Redux এর মূল ধারণা থেকে Redux Toolkit পর্যন্ত। এই দুই দিনে ভিত শক্ত হলে বাকি সব সহজ লাগবে।

<div class="part-days"><div><b>Day 1</b>Redux এর মূল ধারণা</div><div><b>Day 2</b>Redux Toolkit + React</div></div>

# Day 1 · Redux এর মূল ধারণা

<p class="subtitle">React ছাড়া, শুধু JavaScript দিয়ে Redux বোঝা। আজকে কোনো UI নেই, শুধু ধারণা আর console।</p>

<div class="goal">

**🎯 আজকের লক্ষ্য**

- Context থাকতে Redux কেন লাগে, সেটা নিজের ভাষায় বলতে পারা
- Store, action, reducer, dispatch, selector: এই ৫টা শব্দ পরিষ্কার বোঝা
- Immutable update হাতে লিখতে পারা (add, update, remove)
- Plain Redux দিয়ে একটা cart বানিয়ে console এ চালানো

</div>

## ১.১ সমস্যাটা কোথায়?

ধরুন আপনি Context দিয়ে cart বানালেন। খুব চেনা code:

```jsx
const CartContext = createContext();

function CartProvider({ children }) {
  const [items, setItems] = useState([]);
  const addToCart = (product) => setItems((prev) => [...prev, { ...product, quantity: 1 }]);
  return (
    <CartContext.Provider value={{ items, addToCart }}>
      {children}
    </CartContext.Provider>
  );
}
```

ছোট app এ এটা পুরোপুরি ঠিক আছে। কিন্তু app বড় হলে তিনটা ব্যথা শুরু হয়:

1. **সবাই একসাথে re-render হয়।** `value` তে নতুন object গেলেই `useContext(CartContext)` ব্যবহার করা **প্রতিটা** component আবার render হয়। "Add to cart" button এর শুধু `addToCart` দরকার, তাও সে render হবে।
2. **কে, কখন, কেন state বদলালো, বোঝা যায় না।** `setItems` দশ জায়গা থেকে call হতে পারে। Bug হলে সব জায়গা খুঁজতে হয়।
3. **Async কাজের নির্দিষ্ট জায়গা নেই।** API call কোথায় হবে? Provider এ? Component এ? প্রতিটা developer নিজের মতো লেখে।

<figure>
<svg viewBox="0 0 640 250" width="100%">
<defs><marker id="a11" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M2 1L8 5L2 9" fill="none" stroke="#5b6275" stroke-width="1.6"/></marker></defs>
<text x="160" y="22" text-anchor="middle" font-size="14" font-weight="700" fill="#a32d2d">Context: value বদলালে সবাই render</text>
<rect x="90" y="38" width="140" height="44" rx="8" fill="#fcebeb" stroke="#a32d2d"/><text x="160" y="65" text-anchor="middle" font-size="13" fill="#791f1f">CartProvider</text>
<line x1="160" y1="84" x2="60" y2="140" stroke="#5b6275" marker-end="url(#a11)"/><line x1="160" y1="84" x2="160" y2="140" stroke="#5b6275" marker-end="url(#a11)"/><line x1="160" y1="84" x2="260" y2="140" stroke="#5b6275" marker-end="url(#a11)"/>
<rect x="10" y="144" width="100" height="44" rx="8" fill="#fdf3e1" stroke="#ba7517"/><text x="60" y="171" text-anchor="middle" font-size="12" fill="#633806">Header ⟳</text>
<rect x="115" y="144" width="90" height="44" rx="8" fill="#fdf3e1" stroke="#ba7517"/><text x="160" y="171" text-anchor="middle" font-size="12" fill="#633806">Button ⟳</text>
<rect x="210" y="144" width="100" height="44" rx="8" fill="#fdf3e1" stroke="#ba7517"/><text x="260" y="171" text-anchor="middle" font-size="12" fill="#633806">CartPage ⟳</text>
<text x="160" y="220" text-anchor="middle" font-size="12" fill="#5b6275">৩টাই render হলো, দরকার ছিল ১টার</text>
<line x1="320" y1="20" x2="320" y2="230" stroke="#e3e6ee" stroke-dasharray="4 4"/>
<text x="480" y="22" text-anchor="middle" font-size="14" font-weight="700" fill="#0f6e56">Redux: যার দরকার শুধু সে render</text>
<rect x="410" y="38" width="140" height="44" rx="8" fill="#e1f5ee" stroke="#0f6e56"/><text x="480" y="65" text-anchor="middle" font-size="13" fill="#085041">Store</text>
<line x1="480" y1="84" x2="380" y2="140" stroke="#5b6275" stroke-dasharray="3 3"/><line x1="480" y1="84" x2="480" y2="140" stroke="#5b6275" stroke-dasharray="3 3"/><line x1="480" y1="84" x2="580" y2="140" stroke="#0f6e56" stroke-width="2" marker-end="url(#a11)"/>
<rect x="330" y="144" width="100" height="44" rx="8" fill="#fff" stroke="#b8bccb"/><text x="380" y="171" text-anchor="middle" font-size="12" fill="#5b6275">Button</text>
<rect x="435" y="144" width="90" height="44" rx="8" fill="#fff" stroke="#b8bccb"/><text x="480" y="171" text-anchor="middle" font-size="12" fill="#5b6275">CartPage</text>
<rect x="530" y="144" width="100" height="44" rx="8" fill="#e1f5ee" stroke="#0f6e56"/><text x="580" y="171" text-anchor="middle" font-size="12" fill="#085041">Badge ⟳</text>
<text x="480" y="220" text-anchor="middle" font-size="12" fill="#5b6275">badge এর সংখ্যা বদলেছে, তাই শুধু badge</text>
</svg>
<figcaption>ছবি ১.১: Context বনাম Redux, cart এ একটা item যোগ হলে কে কে re-render হয়</figcaption>
</figure>

<div class="tip">

**💡 মনে রাখুন:** Context আসলে state manager না, এটা data **পৌঁছে দেওয়ার** একটা পাইপ। Theme, ভাষা, logged-in user এর মতো কম বদলানো জিনিসের জন্য Context দারুণ। ঘন ঘন বদলানো, অনেক জায়গায় ব্যবহার হওয়া state (cart, product list) এর জন্য Redux ভালো।

</div>

## ১.২ Redux এর ৩টা নীতি

পুরো Redux দাঁড়িয়ে আছে মাত্র ৩টা নিয়মের উপর:

| নীতি | মানে | আমাদের shop এ |
|---|---|---|
| **এক জায়গায় সব state** | পুরো app এর state একটা object এ, যার নাম store | `{ cart: {...}, products: {...} }` |
| **State শুধু পড়া যায়** | সরাসরি বদলানো নিষেধ। বদলাতে চাইলে একটা action পাঠাতে হবে | `state.cart.items.push()` ❌ |
| **বদল হয় pure function দিয়ে** | Reducer পুরনো state আর action নিয়ে নতুন state বানায় | `cartReducer(state, action)` |

## ১.৩ ৫টা শব্দ, একটা ব্যাংক

<div class="analogy">

**🏦 উদাহরণ দিয়ে বুঝি: ব্যাংক**

আপনি ব্যাংকে টাকা জমা দিতে গেলেন। আপনি নিজে ভল্ট খুলে টাকা রাখেন না (state সরাসরি বদলানো নিষেধ)। আপনি একটা **জমার slip** পূরণ করেন: "৫০০ টাকা জমা, account ১০১"। Slip টা **কাউন্টারে জমা দেন**। **ক্যাশিয়ার** তার নিয়ম-বই দেখে **খাতায়** নতুন balance লেখেন। পরে আপনি app এ **balance দেখেন**।

</div>

| ব্যাংকে | Redux এ | আমাদের code এ |
|---|---|---|
| খাতা (সব হিসাব এক জায়গায়) | **Store** | `{ cart: { items: [] } }` |
| জমার slip ("কী ঘটলো") | **Action** | `{ type: 'cart/added', payload: {...} }` |
| কাউন্টারে slip জমা দেওয়া | **Dispatch** | `store.dispatch(action)` |
| ক্যাশিয়ারের নিয়ম-বই | **Reducer** | `cartReducer(state, action)` |
| Balance দেখা | **Selector** | `state => state.cart.items.length` |

একটা জিনিস খেয়াল করুন: slip এ লেখা থাকে **"৫০০ টাকা জমা হলো"**, লেখা থাকে না "balance ১৫০০ করে দাও"। হিসাব কীভাবে বদলাবে, সেটা ক্যাশিয়ার ঠিক করেন। ঠিক তেমনি **action হলো একটা ঘটনা, আদেশ না।** কী ঘটেছে সেটা action বলে, state কীভাবে বদলাবে সেটা reducer ঠিক করে।

## ১.৪ এক দিকের রাস্তা

Redux এ data সবসময় **এক দিকে** চলে। কোনো শর্টকাট নেই।

<figure>
<svg viewBox="0 0 640 210" width="100%">
<defs><marker id="a14" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M2 1L8 5L2 9" fill="none" stroke="#3b35b8" stroke-width="1.6"/></marker></defs>
<rect x="10" y="30" width="135" height="60" rx="10" fill="#eeedfe" stroke="#3b35b8"/><text x="77" y="55" text-anchor="middle" font-size="14" font-weight="700" fill="#26215c">ProductPage</text><text x="77" y="75" text-anchor="middle" font-size="11" fill="#534ab7">Add to cart click</text>
<line x1="148" y1="60" x2="172" y2="60" stroke="#3b35b8" stroke-width="1.5" marker-end="url(#a14)"/>
<rect x="175" y="30" width="135" height="60" rx="10" fill="#e1f5ee" stroke="#0f6e56"/><text x="242" y="55" text-anchor="middle" font-size="14" font-weight="700" fill="#04342c">dispatch</text><text x="242" y="75" text-anchor="middle" font-size="11" fill="#0f6e56">{ type, payload }</text>
<line x1="313" y1="60" x2="337" y2="60" stroke="#3b35b8" stroke-width="1.5" marker-end="url(#a14)"/>
<rect x="340" y="30" width="135" height="60" rx="10" fill="#e1f5ee" stroke="#0f6e56"/><text x="407" y="55" text-anchor="middle" font-size="14" font-weight="700" fill="#04342c">Reducer</text><text x="407" y="75" text-anchor="middle" font-size="11" fill="#0f6e56">পুরনো + action = নতুন</text>
<line x1="478" y1="60" x2="502" y2="60" stroke="#3b35b8" stroke-width="1.5" marker-end="url(#a14)"/>
<rect x="505" y="30" width="125" height="60" rx="10" fill="#e1f5ee" stroke="#0f6e56"/><text x="567" y="55" text-anchor="middle" font-size="14" font-weight="700" fill="#04342c">Store</text><text x="567" y="75" text-anchor="middle" font-size="11" fill="#0f6e56">নতুন state রাখে</text>
<line x1="567" y1="93" x2="567" y2="132" stroke="#3b35b8" stroke-width="1.5" marker-end="url(#a14)"/>
<rect x="420" y="136" width="210" height="56" rx="10" fill="#eeedfe" stroke="#3b35b8"/><text x="525" y="160" text-anchor="middle" font-size="14" font-weight="700" fill="#26215c">useSelector</text><text x="525" y="179" text-anchor="middle" font-size="11" fill="#534ab7">Header badge আবার render</text>
<path d="M418 164 L77 164 L77 96" fill="none" stroke="#3b35b8" stroke-width="1.2" stroke-dasharray="5 4" marker-end="url(#a14)"/>
<text x="240" y="156" text-anchor="middle" font-size="11" fill="#5b6275">পরের click এ আবার শুরু</text>
</svg>
<figcaption>ছবি ১.২: "Add to cart" চাপলে data কোন পথে যায়। বেগুনি = React, সবুজ = Redux</figcaption>
</figure>

Component কখনো state সরাসরি বদলায় না, শুধু action পাঠায়। এই একটা নিয়মের জন্যই Redux DevTools প্রতিটা বদল এক এক করে দেখাতে পারে, এমনকি সময়ে পেছনে যেতে পারে (time-travel)।

## ১.৫ Action: "কী ঘটলো" তার রসিদ

Action একটা সাধারণ JavaScript object। এর একটাই বাধ্যতামূলক field: `type`।

```js
{ type: 'cart/added', payload: { product: { id: 101, title: 'AirPods Max', price: 549.99 }, quantity: 1 } }
{ type: 'cart/removed', payload: 101 }
{ type: 'cart/cleared' }   // payload না থাকলেও চলে
```

**নাম দেওয়ার নিয়ম:** `'বিভাগ/ঘটনা'`, অর্থাৎ `'cart/added'`, `'products/loaded'`। নাম হবে **অতীত কালে, ঘটনার মতো**। `'SET_ITEMS_ARRAY'` এর মতো নাম খারাপ, কারণ এটা reducer এর ভেতরের কাজ বলে, ঘটনা বলে না।

প্রতিবার হাতে object লেখা ঝামেলা, আর typo হতে পারে। তাই ছোট একটা function বানাই, নাম **action creator**:

```js
const cartAdded = (product, quantity = 1) => ({
  type: 'cart/added',
  payload: { product, quantity },
});

store.dispatch(cartAdded(airpods, 2));
```

## ১.৬ Reducer: ক্যাশিয়ারের নিয়ম-বই

Reducer একটা function: `(পুরনো state, action) => নতুন state`। এর দুইটা কঠিন নিয়ম আছে।

**নিয়ম ১: Pure function।** একই input দিলে সবসময় একই output, আর বাইরের দুনিয়ায় কোনো প্রভাব নেই। Reducer এর ভেতরে এগুলো **নিষেধ**:

- `fetch()` বা যেকোনো API call
- `localStorage.setItem()`
- `Math.random()`, `Date.now()`, `new Date()`
- `console.log` চলে (debug এর জন্য), কিন্তু অন্য কোনো side effect না

**নিয়ম ২: Immutable।** পুরনো state কখনো বদলাবেন না। সবসময় নতুন object return করবেন।

```js
const initialState = { items: [] };

function cartReducer(state = initialState, action) {
  switch (action.type) {
    case 'cart/cleared':
      return { ...state, items: [] };
    default:
      return state;          // অচেনা action হলে state যেমন আছে তেমনই ফেরত
  }
}
```

<div class="warn">

**⚠️ সাবধান:** `default: return state;` ভুলে গেলে reducer `undefined` return করবে, আর পুরো state হারিয়ে যাবে। Redux নিজেও শুরুতে একটা অচেনা `@@INIT` action পাঠায়। তখন `state = initialState` default parameter কাজে লাগে।

</div>

## ১.৭ Immutability: কেন আর কীভাবে

Redux দুই state তুলনা করে **reference দিয়ে**: `prevState !== nextState`। ভেতরে ঢুকে প্রতিটা value মেলায় না, কারণ সেটা ধীর।

<figure>
<svg viewBox="0 0 640 170" width="100%">
<defs><marker id="a17" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M2 1L8 5L2 9" fill="none" stroke="#5b6275" stroke-width="1.6"/></marker></defs>
<text x="155" y="20" text-anchor="middle" font-size="13" font-weight="700" fill="#a32d2d">❌ push করে একই object return</text>
<text x="40" y="62" font-size="12" fill="#5b6275">prev</text><text x="40" y="118" font-size="12" fill="#5b6275">next</text>
<line x1="75" y1="58" x2="150" y2="80" stroke="#5b6275" marker-end="url(#a17)"/><line x1="75" y1="114" x2="150" y2="94" stroke="#5b6275" marker-end="url(#a17)"/>
<rect x="155" y="62" width="130" height="46" rx="8" fill="#fcebeb" stroke="#a32d2d"/><text x="220" y="90" text-anchor="middle" font-size="12" fill="#791f1f">{ items: [a, b] }</text>
<text x="160" y="150" text-anchor="middle" font-size="12" fill="#a32d2d">prev === next → "কিছু বদলায়নি", UI চুপ</text>
<line x1="320" y1="10" x2="320" y2="160" stroke="#e3e6ee" stroke-dasharray="4 4"/>
<text x="485" y="20" text-anchor="middle" font-size="13" font-weight="700" fill="#0f6e56">✅ নতুন object return</text>
<text x="350" y="62" font-size="12" fill="#5b6275">prev</text><text x="350" y="118" font-size="12" fill="#5b6275">next</text>
<line x1="385" y1="58" x2="440" y2="58" stroke="#5b6275" marker-end="url(#a17)"/><line x1="385" y1="114" x2="440" y2="114" stroke="#5b6275" marker-end="url(#a17)"/>
<rect x="445" y="38" width="130" height="40" rx="8" fill="#fff" stroke="#b8bccb"/><text x="510" y="63" text-anchor="middle" font-size="12" fill="#5b6275">{ items: [a] }</text>
<rect x="445" y="94" width="130" height="40" rx="8" fill="#e1f5ee" stroke="#0f6e56"/><text x="510" y="119" text-anchor="middle" font-size="12" fill="#085041">{ items: [a, b] }</text>
<text x="485" y="155" text-anchor="middle" font-size="12" fill="#0f6e56">prev !== next → UI update</text>
</svg>
<figcaption>ছবি ১.৩: Mutate করলে Redux বদল টেরই পায় না</figcaption>
</figure>

React এর `useState` এ আপনি একই কারণে `setItems(items)` না লিখে `setItems([...items, x])` লেখেন। এটা নতুন কিছু না, শুধু নিয়মটা এখন আরো কড়া।

### Immutable update এর ৫টা pattern (মুখস্থ করার মতো)

```js
// ১. Array তে যোগ
items: [...state.items, newItem]

// ২. Array থেকে বাদ
items: state.items.filter((item) => item.id !== id)

// ৩. Array এর একটা item বদলানো
items: state.items.map((item) =>
  item.id === id ? { ...item, quantity: item.quantity + 1 } : item
)

// ৪. Object এর একটা field বদলানো
{ ...state, status: 'loading' }

// ৫. Nested object (প্রতিটা স্তরে spread)
{ ...state, user: { ...state.user, address: { ...state.user.address, city: 'Dhaka' } } }
```

<div class="tip">

**💡 টিপ:** Pattern ৫ দেখে ভয় লাগছে? স্বাভাবিক। Day 2 তে Redux Toolkit এর **Immer** এই কষ্ট পুরোপুরি দূর করবে। কিন্তু আগে হাতে লিখে বুঝুন, তাহলে Immer আসলে কী করছে সেটা বুঝবেন।

</div>

## ১.৮ Store আসলে কত বড়? (মাত্র ২০ লাইন)

Redux কে জাদু মনে হয়? চলুন নিজেই একটা ছোট store বানাই:

```js
function createMiniStore(reducer) {
  let state = reducer(undefined, { type: '@@INIT' }); // initialState পাওয়ার জন্য
  let listeners = [];

  return {
    getState: () => state,

    dispatch(action) {
      state = reducer(state, action);   // ১. reducer দিয়ে নতুন state
      listeners.forEach((fn) => fn());  // ২. সবাইকে খবর দেওয়া
      return action;
    },

    subscribe(fn) {
      listeners.push(fn);
      return () => { listeners = listeners.filter((l) => l !== fn); }; // unsubscribe
    },
  };
}
```

ব্যস! আসল Redux এর `createStore` এর মূল কাজ এটুকুই। `react-redux` এর `useSelector` ভেতরে ভেতরে `subscribe` করে রাখে, আর state বদলালে নিজের selector আবার চালিয়ে দেখে value বদলেছে কিনা।

## ১.৯ একাধিক reducer: `combineReducers`

App বড় হলে একটা reducer এ সব রাখা যায় না। প্রতিটা বিভাগের আলাদা reducer হয়, তারপর জোড়া লাগানো হয়:

```js
import { combineReducers } from 'redux';

const rootReducer = combineReducers({
  cart: cartReducer,       // state.cart এর মালিক
  ui: uiReducer,           // state.ui এর মালিক
});
// store.getState() → { cart: { items: [] }, ui: { theme: 'light' } }
```

প্রতিটা action **সব** reducer এর কাছে যায়। যে reducer action টা চেনে সে কাজ করে, বাকিরা `default` দিয়ে নিজের state ফেরত দেয়।

## ১.১০ আজকের প্রজেক্ট: plain Redux cart

<div class="exercise long">

**✍️ Exercise 1.1: React ছাড়া cart**

Branch খুলুন আর একটা file বানান:

```bash
git checkout -b 01-rtk boilerplate
mkdir playground && touch playground/day1.js
```

`playground/day1.js` এ নিচের code বসান আর `TODO` গুলো পূরণ করুন:

```js
import { legacy_createStore as createStore } from 'redux';

const initialState = { items: [] };

function cartReducer(state = initialState, action) {
  switch (action.type) {
    case 'cart/added': {
      const { product, quantity } = action.payload;
      // TODO: একই id থাকলে quantity বাড়ান, না থাকলে নতুন item যোগ করুন
      // item এর shape: { id, title, price, quantity }
      return state;
    }
    case 'cart/removed':
      // TODO: payload হলো id
      return state;
    case 'cart/quantityUpdated':
      // TODO: payload হলো { id, quantity }
      return state;
    case 'cart/cleared':
      // TODO
      return state;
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

চালান:

```bash
node playground/day1.js
```

**Bonus ১:** প্রতিটা action এর জন্য action creator লিখুন (`cartAdded`, `cartRemoved`, ...)।

**Bonus ২:** `selectCartCount(state)` আর `selectCartTotal(state)` লিখে প্রতিবার console এ দেখান।

**Bonus ৩:** আসল `createStore` এর বদলে ১.৮ এর `createMiniStore` দিয়ে চালান। একই output আসছে?

</div>

<div class="done">

**✅ কাজ শেষ হয়েছে বুঝবেন যখন:**

- দ্বিতীয় line এ AirPods এর `quantity` হয় `3`, নতুন item যোগ হয় না
- Lipstick এর quantity হয় `5`
- Remove এর পরে শুধু lipstick থাকে, আর শেষ line এ `{"items":[]}`
- আপনার code এ কোথাও `push`, `splice`, `item.quantity +=` নেই

</div>

## ১.১১ নতুনরা যে ভুলগুলো করে

<div class="warn">

**⚠️ সাধারণ ভুল**

- **State mutate করা:** `state.items.push(x); return state;` লিখলে UI update হবে না (ছবি ১.৩)
- **Shallow copy ভুলে যাওয়া:** `{ ...state }` লিখে তারপর `newState.items.push(x)` করলে। `items` array টা এখনো পুরনোটাই!
- **Reducer এ side effect:** reducer এর ভেতর API call বা `localStorage`। এগুলোর জায়গা Day 3-4 এ শিখবো
- **`default` case ভুলে যাওয়া:** তখন state `undefined` হয়ে যায়
- **Action কে আদেশ ভাবা:** `'SET_CART'` এর চেয়ে `'cart/added'` ভালো। ঘটনার নাম দিন

</div>

<div class="quiz">

**🧠 Quiz: Day 1**

1. Action কে "ঘটনা" বলা হয়, "আদেশ" না, কেন? `'cart/added'` আর `'ADD_ITEM_TO_ARRAY'` এর মধ্যে কোন নামটা ভালো, আর কেন?
2. Reducer এর ভেতর `localStorage.setItem(...)` লিখলে কী কী সমস্যা হতে পারে?
3. `state.items.push(x); return state;` লিখলে Header badge update হবে না। কেন?
4. `combineReducers` ব্যবহার করলে একটা action কতগুলো reducer এর কাছে যায়?
5. ১.৮ এর `createMiniStore` এ `subscribe` একটা function return করে। সেই function কী কাজে লাগে, আর React এ কখন এটা call হবে?

</div>
