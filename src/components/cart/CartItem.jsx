import React, { memo } from 'react';
import { formatCurrency } from '../../utils/formatters';

const QUANTITY_OPTIONS = Array.from({ length: 10 }, (_, i) => i + 1);

const CartItem = memo(({ item, onRemove, onUpdateQuantity }) => {
  const { product, quantity, selectedVariant } = item;
  const itemTotal = product.price * quantity;

  return (
    <li className="cart-item">
      {/* Product Image */}
      <div className="cart-item-image">
        <img
          src={product.imageUrl}
          alt={product.name}
          loading="lazy"
          onError={(e) => { e.target.style.display = 'none'; }}
        />
      </div>

      {/* Details */}
      <div className="cart-item-details">
        <h4 className="cart-item-name">{product.name}</h4>
        {selectedVariant && (
          <p className="cart-item-variant">Variant: {selectedVariant}</p>
        )}
        <p className="cart-item-brand">{product.brand}</p>

        {/* Prime badge */}
        {product.primeEligible && (
          <span className="prime-badge-sm">⚡ Prime</span>
        )}

        {/* Qty selector + remove */}
        <div className="cart-item-actions">
          <label htmlFor={`qty-${product.id}`} className="sr-only">Quantity</label>
          <select
            id={`qty-${product.id}`}
            value={quantity}
            onChange={(e) => onUpdateQuantity(Number(e.target.value))}
            className="qty-select"
          >
            {QUANTITY_OPTIONS.map((n) => (
              <option key={n} value={n}>{n}</option>
            ))}
          </select>
          <span className="action-divider">|</span>
          <button
            className="btn-remove"
            onClick={onRemove}
            aria-label={`Remove ${product.name} from cart`}
          >
            Remove
          </button>
          <span className="action-divider">|</span>
          <button className="btn-save-later">Save for later</button>
        </div>
      </div>

      {/* Price */}
      <div className="cart-item-price">
        <span className="price-current">{formatCurrency(itemTotal)}</span>
        {quantity > 1 && (
          <span className="unit-price">
            {formatCurrency(product.price)} each
          </span>
        )}
      </div>
    </li>
  );
});

CartItem.displayName = 'CartItem';
export default CartItem;
