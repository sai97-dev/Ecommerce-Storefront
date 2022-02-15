import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { clearCart, selectCartItems, selectCartTotal } from '../../store/slices/cartSlice';
import ShippingForm from './ShippingForm';
import PaymentForm from './PaymentForm';
import OrderConfirmation from './OrderConfirmation';
import { formatCurrency } from '../../utils/formatters';
import api from '../../utils/api';

const STEPS = ['Shipping', 'Payment', 'Review', 'Confirmation'];

const CheckoutFlow = () => {
  const dispatch    = useDispatch();
  const navigate    = useNavigate();
  const cartItems   = useSelector(selectCartItems);
  const cartTotal   = useSelector(selectCartTotal);

  const [currentStep, setCurrentStep] = useState(0);
  const [shippingData, setShippingData] = useState(null);
  const [paymentData,  setPaymentData]  = useState(null);
  const [orderId,      setOrderId]      = useState(null);
  const [submitting,   setSubmitting]   = useState(false);
  const [error,        setError]        = useState('');

  // Redirect if cart is empty (and not on confirmation step)
  if (cartItems.length === 0 && currentStep < 3) {
    navigate('/');
    return null;
  }

  const handleShippingSubmit = (data) => {
    setShippingData(data);
    setCurrentStep(1);
  };

  const handlePaymentSubmit = (data) => {
    setPaymentData(data);
    setCurrentStep(2);
  };

  const handlePlaceOrder = async () => {
    setSubmitting(true);
    setError('');
    try {
      const { data } = await api.post('/orders', {
        items: cartItems.map((item) => ({
          productId: item.product.id,
          quantity: item.quantity,
          price: item.product.price,
          selectedVariant: item.selectedVariant,
        })),
        shipping: shippingData,
        payment: {
          // Never send raw card details — send tokenized reference
          paymentMethodToken: paymentData.token,
        },
        total: cartTotal,
      });

      setOrderId(data.orderId);
      dispatch(clearCart());
      setCurrentStep(3);
    } catch (err) {
      setError(err.response?.data?.message || 'Order placement failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const estimatedTax = cartTotal * 0.08;
  const orderTotal   = cartTotal + estimatedTax;

  return (
    <div className="checkout-container">
      {/* Step Indicator */}
      {currentStep < 3 && (
        <nav className="checkout-steps" aria-label="Checkout progress">
          {STEPS.slice(0, 3).map((step, idx) => (
            <div
              key={step}
              className={`step ${idx < currentStep ? 'completed' : ''} ${idx === currentStep ? 'active' : ''}`}
            >
              <span className="step-number">{idx < currentStep ? '✓' : idx + 1}</span>
              <span className="step-label">{step}</span>
              {idx < 2 && <span className="step-divider" aria-hidden />}
            </div>
          ))}
        </nav>
      )}

      <div className="checkout-content">
        {/* Left — Step Forms */}
        <div className="checkout-form-panel">
          {currentStep === 0 && (
            <ShippingForm onSubmit={handleShippingSubmit} defaultValues={shippingData} />
          )}

          {currentStep === 1 && (
            <PaymentForm
              onSubmit={handlePaymentSubmit}
              onBack={() => setCurrentStep(0)}
            />
          )}

          {currentStep === 2 && (
            <div className="review-panel">
              <h2>Review Your Order</h2>

              {/* Shipping Summary */}
              <section className="review-section">
                <div className="review-section-header">
                  <h3>Ship to</h3>
                  <button onClick={() => setCurrentStep(0)}>Edit</button>
                </div>
                <p>{shippingData?.fullName}</p>
                <p>{shippingData?.address}</p>
                <p>{shippingData?.city}, {shippingData?.state} {shippingData?.zip}</p>
              </section>

              {/* Items Summary */}
              <section className="review-section">
                <h3>Items ({cartItems.length})</h3>
                {cartItems.map((item) => (
                  <div key={item.product.id} className="review-item">
                    <span>{item.product.name} × {item.quantity}</span>
                    <span>{formatCurrency(item.product.price * item.quantity)}</span>
                  </div>
                ))}
              </section>

              {error && (
                <div className="error-banner" role="alert">{error}</div>
              )}

              <button
                className="btn-place-order"
                onClick={handlePlaceOrder}
                disabled={submitting}
              >
                {submitting ? 'Placing Order...' : `Place Order — ${formatCurrency(orderTotal)}`}
              </button>
              <button className="btn-back" onClick={() => setCurrentStep(1)}>
                ← Back
              </button>
            </div>
          )}

          {currentStep === 3 && <OrderConfirmation orderId={orderId} />}
        </div>

        {/* Right — Order Summary (visible on steps 0-2) */}
        {currentStep < 3 && (
          <aside className="order-summary-panel">
            <h3>Order Summary</h3>
            <div className="summary-items">
              {cartItems.map((item) => (
                <div key={item.product.id} className="summary-item">
                  <span className="summary-item-name">
                    {item.product.name}
                    <span className="summary-item-qty"> × {item.quantity}</span>
                  </span>
                  <span>{formatCurrency(item.product.price * item.quantity)}</span>
                </div>
              ))}
            </div>
            <div className="summary-totals">
              <div className="summary-row">
                <span>Subtotal</span>
                <span>{formatCurrency(cartTotal)}</span>
              </div>
              <div className="summary-row">
                <span>Shipping</span>
                <span className="free-shipping">FREE</span>
              </div>
              <div className="summary-row">
                <span>Estimated Tax</span>
                <span>{formatCurrency(estimatedTax)}</span>
              </div>
              <div className="summary-row total">
                <span>Order Total</span>
                <span>{formatCurrency(orderTotal)}</span>
              </div>
            </div>
          </aside>
        )}
      </div>
    </div>
  );
};

export default CheckoutFlow;
