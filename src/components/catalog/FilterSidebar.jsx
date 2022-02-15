import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  setFilter,
  resetFilters,
  selectFilters,
  selectActiveFilterCount,
} from '../../store/slices/catalogSlice';

const CATEGORIES = [
  'Electronics', 'Clothing', 'Books', 'Home & Kitchen',
  'Sports & Outdoors', 'Toys & Games', 'Beauty', 'Automotive',
];

const RATINGS = [4, 3, 2, 1];

const PRICE_RANGES = [
  { label: 'Under $25',    min: '',  max: '25' },
  { label: '$25 to $50',   min: '25', max: '50' },
  { label: '$50 to $100',  min: '50', max: '100' },
  { label: '$100 to $200', min: '100', max: '200' },
  { label: 'Over $200',    min: '200', max: '' },
];

const FilterSidebar = () => {
  const dispatch          = useDispatch();
  const filters           = useSelector(selectFilters);
  const activeFilterCount = useSelector(selectActiveFilterCount);

  const update = (key, value) => dispatch(setFilter({ [key]: value }));

  const handlePriceRange = ({ min, max }) => {
    dispatch(setFilter({ minPrice: min, maxPrice: max }));
  };

  const handleCustomPrice = (e, key) => {
    const val = e.target.value;
    if (val === '' || /^\d+$/.test(val)) update(key, val);
  };

  return (
    <div className="filter-sidebar">
      <div className="filter-header">
        <h3>Filters</h3>
        {activeFilterCount > 0 && (
          <button
            className="clear-filters-btn"
            onClick={() => dispatch(resetFilters())}
          >
            Clear all ({activeFilterCount})
          </button>
        )}
      </div>

      {/* Category */}
      <div className="filter-section">
        <h4>Department</h4>
        <ul className="filter-list">
          <li>
            <button
              className={`filter-option ${!filters.category ? 'active' : ''}`}
              onClick={() => update('category', '')}
            >
              All Departments
            </button>
          </li>
          {CATEGORIES.map((cat) => (
            <li key={cat}>
              <button
                className={`filter-option ${filters.category === cat ? 'active' : ''}`}
                onClick={() => update('category', filters.category === cat ? '' : cat)}
              >
                {cat}
              </button>
            </li>
          ))}
        </ul>
      </div>

      {/* Price */}
      <div className="filter-section">
        <h4>Price</h4>
        <ul className="filter-list">
          {PRICE_RANGES.map((range) => {
            const isActive =
              filters.minPrice === range.min && filters.maxPrice === range.max;
            return (
              <li key={range.label}>
                <button
                  className={`filter-option ${isActive ? 'active' : ''}`}
                  onClick={() => handlePriceRange(isActive ? { min: '', max: '' } : range)}
                >
                  {range.label}
                </button>
              </li>
            );
          })}
        </ul>
        <div className="price-custom">
          <span>$</span>
          <input
            type="number" min="0" placeholder="Min"
            value={filters.minPrice}
            onChange={(e) => handleCustomPrice(e, 'minPrice')}
            aria-label="Minimum price"
          />
          <span>–</span>
          <input
            type="number" min="0" placeholder="Max"
            value={filters.maxPrice}
            onChange={(e) => handleCustomPrice(e, 'maxPrice')}
            aria-label="Maximum price"
          />
          <button
            className="btn-go"
            onClick={() => {}} // triggers via filter change
          >
            Go
          </button>
        </div>
      </div>

      {/* Rating */}
      <div className="filter-section">
        <h4>Avg. Customer Review</h4>
        <ul className="filter-list">
          {RATINGS.map((rating) => (
            <li key={rating}>
              <button
                className={`filter-option rating-option ${
                  filters.minRating === String(rating) ? 'active' : ''
                }`}
                onClick={() =>
                  update('minRating', filters.minRating === String(rating) ? '' : String(rating))
                }
              >
                {'★'.repeat(rating)}{'☆'.repeat(5 - rating)}
                <span> & Up</span>
              </button>
            </li>
          ))}
        </ul>
      </div>

      {/* In Stock */}
      <div className="filter-section">
        <h4>Availability</h4>
        <label className="checkbox-label">
          <input
            type="checkbox"
            checked={filters.inStock}
            onChange={(e) => update('inStock', e.target.checked)}
          />
          In Stock Only
        </label>
      </div>
    </div>
  );
};

export default FilterSidebar;
