// ─── validators.js ────────────────────────────────────────────

/**
 * Validate shipping address form
 */
export const validateShippingForm = (data) => {
  const errors = {};

  if (!data.fullName?.trim()) {
    errors.fullName = 'Full name is required';
  }

  if (!data.email?.trim()) {
    errors.email = 'Email address is required';
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
    errors.email = 'Please enter a valid email address';
  }

  if (!data.address?.trim()) {
    errors.address = 'Street address is required';
  }

  if (!data.city?.trim()) {
    errors.city = 'City is required';
  }

  if (!data.state) {
    errors.state = 'Please select a state';
  }

  if (!data.zip?.trim()) {
    errors.zip = 'ZIP code is required';
  } else if (!/^\d{5}(-\d{4})?$/.test(data.zip)) {
    errors.zip = 'Please enter a valid ZIP code (e.g. 12345 or 12345-6789)';
  }

  return { isValid: Object.keys(errors).length === 0, errors };
};

/**
 * Validate search query input
 */
export const validateSearchQuery = (query) => {
  if (!query || typeof query !== 'string') return false;
  const trimmed = query.trim();
  return trimmed.length >= 2 && trimmed.length <= 200;
};

/**
 * Validate quantity input (must be positive integer within limit)
 */
export const validateQuantity = (quantity, maxQty = 99) => {
  const n = Number(quantity);
  return Number.isInteger(n) && n >= 1 && n <= maxQty;
};

/**
 * Validate coupon code format
 */
export const validateCouponCode = (code) => {
  if (!code) return false;
  return /^[A-Z0-9_-]{3,20}$/.test(code.toUpperCase());
};
