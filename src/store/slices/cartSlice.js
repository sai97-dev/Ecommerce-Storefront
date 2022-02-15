import { createSlice, createSelector } from '@reduxjs/toolkit';

const cartSlice = createSlice({
  name: 'cart',
  initialState: {
    items: [],        // [{ product, quantity, selectedVariant }]
    couponCode: null,
    discountAmount: 0,
    loading: false,
    error: null,
  },
  reducers: {
    addToCart(state, action) {
      const { product, quantity = 1, selectedVariant = null } = action.payload;
      const existingIdx = state.items.findIndex(
        (item) => item.product.id === product.id &&
                  item.selectedVariant === selectedVariant
      );

      if (existingIdx >= 0) {
        state.items[existingIdx].quantity += quantity;
      } else {
        state.items.push({ product, quantity, selectedVariant });
      }
    },

    removeFromCart(state, action) {
      const { productId, selectedVariant = null } = action.payload;
      state.items = state.items.filter(
        (item) => !(item.product.id === productId && item.selectedVariant === selectedVariant)
      );
    },

    updateQuantity(state, action) {
      const { productId, quantity, selectedVariant = null } = action.payload;
      const item = state.items.find(
        (i) => i.product.id === productId && i.selectedVariant === selectedVariant
      );
      if (item) {
        if (quantity <= 0) {
          state.items = state.items.filter(
            (i) => !(i.product.id === productId && i.selectedVariant === selectedVariant)
          );
        } else {
          item.quantity = quantity;
        }
      }
    },

    applyCoupon(state, action) {
      state.couponCode = action.payload.code;
      state.discountAmount = action.payload.discountAmount;
    },

    removeCoupon(state) {
      state.couponCode = null;
      state.discountAmount = 0;
    },

    clearCart(state) {
      state.items = [];
      state.couponCode = null;
      state.discountAmount = 0;
    },

    setError(state, action) {
      state.error = action.payload;
    },
  },
});

export const {
  addToCart, removeFromCart, updateQuantity,
  applyCoupon, removeCoupon, clearCart, setError,
} = cartSlice.actions;

// ─── Selectors ────────────────────────────────────────────────
export const selectCartItems    = (state) => state.cart.items;
export const selectCouponCode   = (state) => state.cart.couponCode;
export const selectDiscountAmount = (state) => state.cart.discountAmount;

export const selectCartItemCount = createSelector(
  selectCartItems,
  (items) => items.reduce((total, item) => total + item.quantity, 0)
);

export const selectCartSubtotal = createSelector(
  selectCartItems,
  (items) => items.reduce((total, item) => total + item.product.price * item.quantity, 0)
);

export const selectCartTotal = createSelector(
  selectCartSubtotal,
  selectDiscountAmount,
  (subtotal, discount) => Math.max(0, subtotal - discount)
);

export const selectIsInCart = (productId) =>
  createSelector(selectCartItems, (items) =>
    items.some((item) => item.product.id === productId)
  );

export default cartSlice.reducer;
