import React, { useEffect, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  fetchProducts,
  setFilter,
  selectProducts,
  selectPagination,
  selectFilters,
  selectCatalogLoading,
  selectCatalogError,
} from '../../store/slices/catalogSlice';
import ProductCard from './ProductCard';
import FilterSidebar from './FilterSidebar';
import SearchBar from './SearchBar';
import Pagination from '../shared/Pagination';
import LoadingSkeleton from '../shared/LoadingSkeleton';
import useDebounce from '../../hooks/useDebounce';

const SORT_OPTIONS = [
  { value: 'relevance',   label: 'Best Match' },
  { value: 'price_asc',   label: 'Price: Low to High' },
  { value: 'price_desc',  label: 'Price: High to Low' },
  { value: 'rating',      label: 'Avg. Customer Review' },
  { value: 'newest',      label: 'Newest Arrivals' },
];

const ProductGrid = () => {
  const dispatch  = useDispatch();
  const products  = useSelector(selectProducts);
  const pagination = useSelector(selectPagination);
  const filters   = useSelector(selectFilters);
  const loading   = useSelector(selectCatalogLoading);
  const error     = useSelector(selectCatalogError);

  const debouncedSearch = useDebounce(filters.search, 400);

  const loadProducts = useCallback(
    (page = 1) => {
      const params = {
        page,
        limit: 24,
        ...(debouncedSearch && { search: debouncedSearch }),
        ...(filters.category  && { category: filters.category }),
        ...(filters.minPrice  && { minPrice: filters.minPrice }),
        ...(filters.maxPrice  && { maxPrice: filters.maxPrice }),
        ...(filters.minRating && { minRating: filters.minRating }),
        ...(filters.inStock   && { inStock: true }),
        sortBy: filters.sortBy,
      };
      dispatch(fetchProducts(params));
    },
    [dispatch, debouncedSearch, filters]
  );

  useEffect(() => {
    loadProducts(1);
  }, [debouncedSearch, filters.category, filters.minPrice, filters.maxPrice,
      filters.minRating, filters.inStock, filters.sortBy]);

  const handlePageChange = (page) => loadProducts(page);

  const handleSortChange = (e) => {
    dispatch(setFilter({ sortBy: e.target.value }));
  };

  return (
    <div className="product-grid-layout">
      {/* Sidebar */}
      <aside className="filter-panel">
        <FilterSidebar />
      </aside>

      {/* Main Content */}
      <main className="product-main">
        {/* Toolbar */}
        <div className="catalog-toolbar">
          <SearchBar />
          <div className="toolbar-right">
            {pagination && (
              <span className="result-count">
                {pagination.total.toLocaleString()} results
              </span>
            )}
            <select
              className="sort-select"
              value={filters.sortBy}
              onChange={handleSortChange}
              aria-label="Sort products"
            >
              {SORT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="error-banner" role="alert">
            <span>⚠ {error}</span>
            <button onClick={() => loadProducts()}>Try again</button>
          </div>
        )}

        {/* Product Grid */}
        {loading ? (
          <div className="grid">
            {Array.from({ length: 12 }).map((_, i) => (
              <LoadingSkeleton key={i} type="product-card" />
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="empty-state">
            <span className="empty-icon">🔍</span>
            <h3>No products found</h3>
            <p>Try adjusting your search or filters.</p>
          </div>
        ) : (
          <div className="grid">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}

        {/* Pagination */}
        {pagination && pagination.totalPages > 1 && (
          <Pagination
            currentPage={pagination.page}
            totalPages={pagination.totalPages}
            onPageChange={handlePageChange}
          />
        )}
      </main>
    </div>
  );
};

export default ProductGrid;
