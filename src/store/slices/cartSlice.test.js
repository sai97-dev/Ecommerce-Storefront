import cartReducer, {
  addToCart, removeFromCart, updateQuantity,
  applyCoupon, removeCoupon, clearCart,
  selectCartItemCount, selectCartSubtotal, selectCartTotal,
} from '../store/slices/cartSlice';

const mockProduct = {
  id: 'prod-001',
  name: 'Test Product',
  price: 25.00,
  imageUrl: 'https://example.com/img.jpg',
  inStock: true,
};

const mockProduct2 = {
  id: 'prod-002',
  name: 'Another Product',
  price: 50.00,
  imageUrl: 'https://example.com/img2.jpg',
  inStock: true,
};

const initialState = { items: [], couponCode: null, discountAmount: 0, loading: false, error: null };

describe('cartSlice reducers', () => {
  it('should return initial state', () => {
    expect(cartReducer(undefined, { type: '@@INIT' })).toEqual(initialState);
  });

  it('addToCart — adds a new item', () => {
    const state = cartReducer(initialState, addToCart({ product: mockProduct, quantity: 1 }));
    expect(state.items).toHaveLength(1);
    expect(state.items[0].product.id).toBe('prod-001');
    expect(state.items[0].quantity).toBe(1);
  });

  it('addToCart — increments quantity for existing item', () => {
    let state = cartReducer(initialState, addToCart({ product: mockProduct, quantity: 2 }));
    state = cartReducer(state, addToCart({ product: mockProduct, quantity: 3 }));
    expect(state.items).toHaveLength(1);
    expect(state.items[0].quantity).toBe(5);
  });

  it('addToCart — treats different variants as separate line items', () => {
    let state = cartReducer(initialState, addToCart({ product: mockProduct, selectedVariant: 'Red' }));
    state = cartReducer(state, addToCart({ product: mockProduct, selectedVariant: 'Blue' }));
    expect(state.items).toHaveLength(2);
  });

  it('removeFromCart — removes correct item', () => {
    let state = cartReducer(initialState, addToCart({ product: mockProduct }));
    state = cartReducer(state, addToCart({ product: mockProduct2 }));
    state = cartReducer(state, removeFromCart({ productId: 'prod-001' }));
    expect(state.items).toHaveLength(1);
    expect(state.items[0].product.id).toBe('prod-002');
  });

  it('updateQuantity — updates quantity correctly', () => {
    let state = cartReducer(initialState, addToCart({ product: mockProduct, quantity: 1 }));
    state = cartReducer(state, updateQuantity({ productId: 'prod-001', quantity: 5 }));
    expect(state.items[0].quantity).toBe(5);
  });

  it('updateQuantity — removes item when quantity is 0', () => {
    let state = cartReducer(initialState, addToCart({ product: mockProduct }));
    state = cartReducer(state, updateQuantity({ productId: 'prod-001', quantity: 0 }));
    expect(state.items).toHaveLength(0);
  });

  it('applyCoupon — sets coupon code and discount', () => {
    const state = cartReducer(initialState, applyCoupon({ code: 'SAVE10', discountAmount: 10 }));
    expect(state.couponCode).toBe('SAVE10');
    expect(state.discountAmount).toBe(10);
  });

  it('removeCoupon — clears coupon', () => {
    let state = cartReducer(initialState, applyCoupon({ code: 'SAVE10', discountAmount: 10 }));
    state = cartReducer(state, removeCoupon());
    expect(state.couponCode).toBeNull();
    expect(state.discountAmount).toBe(0);
  });

  it('clearCart — empties items and resets coupon', () => {
    let state = cartReducer(initialState, addToCart({ product: mockProduct }));
    state = cartReducer(state, applyCoupon({ code: 'PROMO', discountAmount: 5 }));
    state = cartReducer(state, clearCart());
    expect(state.items).toHaveLength(0);
    expect(state.couponCode).toBeNull();
  });
});

describe('cartSlice selectors', () => {
  const stateWith2Items = {
    cart: {
      items: [
        { product: mockProduct, quantity: 2 },
        { product: mockProduct2, quantity: 1 },
      ],
      discountAmount: 10,
      couponCode: 'SAVE10',
    },
  };

  it('selectCartItemCount — returns total quantity', () => {
    expect(selectCartItemCount(stateWith2Items)).toBe(3);
  });

  it('selectCartSubtotal — calculates subtotal correctly', () => {
    // (25 * 2) + (50 * 1) = 100
    expect(selectCartSubtotal(stateWith2Items)).toBe(100);
  });

  it('selectCartTotal — applies discount to subtotal', () => {
    // 100 - 10 = 90
    expect(selectCartTotal(stateWith2Items)).toBe(90);
  });
});
