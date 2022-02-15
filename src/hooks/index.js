import { useState, useEffect, useRef, useCallback } from 'react';

/**
 * useDebounce — delays updating a value until after a pause in changes
 * @param {any} value - The value to debounce
 * @param {number} delay - Delay in milliseconds (default 400ms)
 */
export const useDebounce = (value, delay = 400) => {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedValue(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debouncedValue;
};

/**
 * useInfiniteScroll — fires a callback when the sentinel element enters the viewport
 * @param {Function} onLoadMore - Callback invoked when more content should be loaded
 * @param {boolean} hasMore - Whether more items are available to load
 */
export const useInfiniteScroll = (onLoadMore, hasMore) => {
  const sentinelRef = useRef(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!hasMore) return;

    const observer = new IntersectionObserver(
      async ([entry]) => {
        if (entry.isIntersecting && !loading) {
          setLoading(true);
          await onLoadMore();
          setLoading(false);
        }
      },
      { threshold: 0.1 }
    );

    const el = sentinelRef.current;
    if (el) observer.observe(el);

    return () => { if (el) observer.unobserve(el); };
  }, [onLoadMore, hasMore, loading]);

  return { sentinelRef, loading };
};

/**
 * useProducts — fetch products with pagination and filter support
 */
export const useProducts = (filters = {}, page = 1) => {
  const [products, setProducts] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({ page, limit: 24, ...filters });
      const res = await fetch(
        `${process.env.REACT_APP_CATALOG_API_URL}/products?${params}`
      );
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      setProducts(data.data);
      setPagination(data.pagination);
    } catch (err) {
      setError(err.message || 'Failed to load products');
    } finally {
      setLoading(false);
    }
  }, [filters, page]);

  useEffect(() => { fetchProducts(); }, [fetchProducts]);

  return { products, pagination, loading, error, refetch: fetchProducts };
};

/**
 * useCart — convenience hook for cart state and dispatch helpers
 */
export const useCart = () => {
  const [isOpen, setIsOpen] = useState(false);
  const openCart  = useCallback(() => setIsOpen(true), []);
  const closeCart = useCallback(() => setIsOpen(false), []);
  const toggleCart = useCallback(() => setIsOpen((prev) => !prev), []);

  return { isOpen, openCart, closeCart, toggleCart };
};

export default useDebounce;
