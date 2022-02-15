import React, { useState, useRef, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import {
  selectCartItems, selectCartSubtotal, selectCartTotal,
  selectCartItemCount, selectCouponCode, selectDiscountAmount,
  removeFromCart, updateQuantity, applyCoupon, removeCoupon,
} from '../../store/slices/cartSlice';
import CartItem from './CartItem';
import { formatCurrency } from '../../utils/formatters';
import api from '../../utils/api';

const CartDrawer = ({ isOpen, onClose }) => {
  const dispatch     = useDispatch();
  const navigate     = useNavigate();
  const items        = useSelector(selectCartItems);
  const subtotal     = useSelector(selectCartSubtotal);
  const total        = useSelector(selectCartTotal);
  const itemCount    = useSelector(selectCartItemCount);
  const couponCode   = useSelector(selectCouponCode);
  const discountAmt  = useSelector(selectDiscountAmount);

  const [couponInput, setCouponInput] = useState('');
  const [couponError, setCouponError] = useState('');
  const [couponLoading, setCouponLoading] = useState(false);
  const drawerRef = useRef(null);

  // Trap focus inside drawer when open
  useEffect(() => {
    if (isOpen && drawerRef.current) {
      drawerRef.current.focus();
    }
  }, [isOpen]);

  // Close on Escape key
  useEffect(() => {
    const handleEsc = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', handleEsc);
    return () => document.removeEventListener('keydown', handleEsc);
  }, [onClose]);

  const handleApplyCoupon = async () => {
    if (!couponInput.trim()) return;
    setCouponLoading(true);
    setCouponError('');
    try {
      const { data } = await api.post('/coupons/validate', { code: couponInput.trim() });
      dispatch(applyCoupon({ code: data.code, discountAmount: data.discountAmount }));
      setCouponInput('');
    } catch (err) {
      setCouponError(err.response?.data?.message || 'Invalid coupon code');
    } finally {
      setCouponLoading(false);
    }
  };

  const handleCheckout = () => {
    onClose();
    navigate('/checkout');
  };

  const estimatedTax = total * 0.08; // 8% tax estimate

  return (
    <>
      {/* Backdrop */}
      {isOpen && (
        <div
          className="drawer-backdrop"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      {/* Drawer */}
      <div
        ref={drawerRef}
        className={`cart-drawer ${isOpen ? 'open' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-label="Shopping cart"
        tabIndex={-1}
      >
        {/* Header */}
        <div className="drawer-header">
          <h2>
            Shopping Cart
            {itemCount > 0 && (
              <span className="item-count-badge">{itemCount}</span>
            )}
          </h2>
          <button
            className="drawer-close"
            onClick={onClose}
            aria-label="Close cart"
          >
            ✕
          </button>
        </div>

        {/* Body */}
        <div className="drawer-body">
          {items.length === 0 ? (
            <div className="empty-cart">
              <span className="empty-cart-icon">🛒</span>
              <p>Your cart is empty</p>
              <button className="btn-primary" onClick={onClose}>
                Continue Shopping
              </button>
            </div>
          ) : (
            <>
              <ul className="cart-items-list">
                {items.map((item) => (
                  <CartItem
                    key={`${item.product.id}-${item.selectedVariant}`}
                    item={item}
                    onRemove={() => dispatch(removeFromCart({
                      productId: item.product.id,
                      selectedVariant: item.selectedVariant,
                    }))}
                    onUpdateQuantity={(qty) => dispatch(updateQuantity({
                      productId: item.product.id,
                      quantity: qty,
                      selectedVariant: item.selectedVariant,
                    }))}
                  />
                ))}
              </ul>

              {/* Coupon */}
              <div className="coupon-section">
                {couponCode ? (
                  <div className="coupon-applied">
                    <span>🏷 {couponCode} applied — saving {formatCurrency(discountAmt)}</span>
                    <button onClick={() => dispatch(removeCoupon())}>Remove</button>
                  </div>
                ) : (
                  <div className="coupon-input-row">
                    <input
                      type="text"
                      placeholder="Coupon or promo code"
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                      onKeyDown={(e) => e.key === 'Enter' && handleApplyCoupon()}
                    />
                    <button
                      onClick={handleApplyCoupon}
                      disabled={couponLoading || !couponInput.trim()}
                    >
                      {couponLoading ? '...' : 'Apply'}
                    </button>
                  </div>
                )}
                {couponError && (
                  <p className="coupon-error" role="alert">{couponError}</p>
                )}
              </div>
            </>
          )}
        </div>

        {/* Footer — Order Summary */}
        {items.length > 0 && (
          <div className="drawer-footer">
            <div className="order-summary">
              <div className="summary-row">
                <span>Subtotal ({itemCount} items)</span>
                <span>{formatCurrency(subtotal)}</span>
              </div>
              {discountAmt > 0 && (
                <div className="summary-row discount">
                  <span>Discount</span>
                  <span>- {formatCurrency(discountAmt)}</span>
                </div>
              )}
              <div className="summary-row">
                <span>Estimated tax</span>
                <span>{formatCurrency(estimatedTax)}</span>
              </div>
              <div className="summary-row total">
                <span>Order Total</span>
                <span>{formatCurrency(total + estimatedTax)}</span>
              </div>
            </div>
            <button
              className="btn-checkout"
              onClick={handleCheckout}
            >
              Proceed to Checkout
            </button>
            <button className="btn-continue" onClick={onClose}>
              Continue Shopping
            </button>
          </div>
        )}
      </div>
    </>
  );
};

export default CartDrawer;
