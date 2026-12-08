import { configureStore } from '@reduxjs/toolkit';

// ─────────────────────────────────────────────────────────────
// TODO (Stage 1): import your slice reducers and register them:
//
//   import cartReducer from './slices/cartSlice';
//   reducer: { cart: cartReducer }
//
// TODO (Stage 3, saga): create the saga middleware here:
//
//   import createSagaMiddleware from 'redux-saga';
//   const sagaMiddleware = createSagaMiddleware();
//   middleware: (getDefault) => getDefault({ thunk: false }).concat(sagaMiddleware)
//   ...after configureStore: sagaMiddleware.run(rootSaga);
//
// See docs/LEARNING_PATH.md
// ─────────────────────────────────────────────────────────────

// Placeholder so the store is valid before you add real slices. Delete it in Stage 1.
const placeholderReducer = (state = { ready: true }) => state;

export const store = configureStore({
  reducer: {
    placeholder: placeholderReducer,
  },
});
