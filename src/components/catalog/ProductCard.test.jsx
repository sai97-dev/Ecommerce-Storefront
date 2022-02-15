import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { Provider } from 'react-redux';
import { BrowserRouter } from 'react-router-dom';
import { configureStore } from '@reduxjs/toolkit';
import ProductCard from '../components/catalog/ProductCard';
import cartReducer, { selectCartItems } from '../store/slices/cartSlice';

const mockProduct = {
  id: 'prod-001',
  name: 'Wireless Bluetooth Headphones',
  brand: 'SoundMax',
  price: 79.99,
  originalPrice: 129.99,
  rating: 4.3,
  reviewCount: 2847,
  imageUrl: 'https://example.com/headphones.jpg',
  inStock: true,
  primeEligible: true,
  isBestseller: true,
};

const renderWithStore = (ui, { preloadedState } = {}) => {
  const store = configureStore({
    reducer: { cart: cartReducer },
    preloadedState,
  });
  return {
    ...render(
      <Provider store={store}>
        <BrowserRouter>{ui}</BrowserRouter>
      </Provider>
    ),
    store,
  };
};

describe('ProductCard', () => {
  it('renders product name, brand, and price', () => {
    renderWithStore(<ProductCard product={mockProduct} />);
    expect(screen.getByText('Wireless Bluetooth Headphones')).toBeInTheDocument();
    expect(screen.getByText('SoundMax')).toBeInTheDocument();
    expect(screen.getByText('$79.99')).toBeInTheDocument();
  });

  it('shows discount badge when original price is higher', () => {
    renderWithStore(<ProductCard product={mockProduct} />);
    expect(screen.getByText(/-\d+%/)).toBeInTheDocument();
  });

  it('shows Best Seller badge when isBestseller is true', () => {
    renderWithStore(<ProductCard product={mockProduct} />);
    expect(screen.getByText('Best Seller')).toBeInTheDocument();
  });

  it('shows Prime badge when primeEligible is true', () => {
    renderWithStore(<ProductCard product={mockProduct} />);
    expect(screen.getByText(/Prime/)).toBeInTheDocument();
  });

  it('adds product to cart when Add to Cart is clicked', () => {
    const { store } = renderWithStore(<ProductCard product={mockProduct} />);
    const addBtn = screen.getByRole('button', { name: /add.*to cart/i });
    fireEvent.click(addBtn);
    const cartItems = selectCartItems(store.getState());
    expect(cartItems).toHaveLength(1);
    expect(cartItems[0].product.id).toBe('prod-001');
    expect(cartItems[0].quantity).toBe(1);
  });

  it('shows feedback after adding to cart', async () => {
    renderWithStore(<ProductCard product={mockProduct} />);
    fireEvent.click(screen.getByRole('button', { name: /add.*to cart/i }));
    await waitFor(() => {
      expect(screen.getByText('✓ Added!')).toBeInTheDocument();
    });
  });

  it('disables Add to Cart when out of stock', () => {
    const outOfStockProduct = { ...mockProduct, inStock: false };
    renderWithStore(<ProductCard product={outOfStockProduct} />);
    const btn = screen.getByRole('button', { name: /add.*to cart/i });
    expect(btn).toBeDisabled();
  });

  it('shows Out of Stock overlay when product unavailable', () => {
    const outOfStockProduct = { ...mockProduct, inStock: false };
    renderWithStore(<ProductCard product={outOfStockProduct} />);
    expect(screen.getByText('Out of Stock')).toBeInTheDocument();
  });
});
