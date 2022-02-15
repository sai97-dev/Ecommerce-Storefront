// ─── formatters.js ────────────────────────────────────────────

/**
 * Format a number as USD currency
 */
export const formatCurrency = (amount, currency = 'USD') => {
  if (amount === null || amount === undefined) return '—';
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
  }).format(amount);
};

/**
 * Format a date string into human-readable format
 */
export const formatDate = (dateStr, options = {}) => {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleDateString('en-US', {
    month: 'short', day: 'numeric', year: 'numeric',
    ...options,
  });
};

/**
 * Truncate a string to a max length with ellipsis
 */
export const truncate = (str, maxLength = 60) => {
  if (!str) return '';
  return str.length <= maxLength ? str : `${str.slice(0, maxLength)}…`;
};

/**
 * Format a large number with compact notation (e.g. 1.2K, 3.5M)
 */
export const formatCompactNumber = (num) => {
  if (!num) return '0';
  return new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 }).format(num);
};
