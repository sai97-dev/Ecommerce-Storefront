import { createSlice, createAsyncThunk, createSelector } from '@reduxjs/toolkit';
import api from '../../utils/api';

// ─── Async Thunks ─────────────────────────────────────────────

export const fetchProducts = createAsyncThunk(
  'catalog/fetchProducts',
  async (params, { rejectWithValue }) => {
    try {
      const { data } = await api.get('/products', { params });
      return data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to fetch products');
    }
  }
);

export const fetchProductById = createAsyncThunk(
  'catalog/fetchProductById',
  async (productId, { rejectWithValue }) => {
    try {
      const { data } = await api.get(`/products/${productId}`);
      return data.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Product not found');
    }
  }
);

export const fetchRecommendations = createAsyncThunk(
  'catalog/fetchRecommendations',
  async ({ productId, limit = 6 }, { rejectWithValue }) => {
    try {
      const { data } = await api.get(`/products/${productId}/recommendations`, { params: { limit } });
      return data.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to fetch recommendations');
    }
  }
);

// ─── Slice ─────────────────────────────────────────────────────

const catalogSlice = createSlice({
  name: 'catalog',
  initialState: {
    products: [],
    selectedProduct: null,
    recommendations: [],
    pagination: null,
    filters: {
      search: '',
      category: '',
      minPrice: '',
      maxPrice: '',
      minRating: '',
      inStock: false,
      sortBy: 'relevance',
    },
    loading: false,
    productLoading: false,
    error: null,
  },
  reducers: {
    setFilter(state, action) {
      state.filters = { ...state.filters, ...action.payload };
    },
    resetFilters(state) {
      state.filters = {
        search: '', category: '', minPrice: '', maxPrice: '',
        minRating: '', inStock: false, sortBy: 'relevance',
      };
    },
    clearSelectedProduct(state) {
      state.selectedProduct = null;
      state.recommendations = [];
    },
  },
  extraReducers: (builder) => {
    // fetchProducts
    builder
      .addCase(fetchProducts.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        state.loading = false;
        state.products = action.payload.data;
        state.pagination = action.payload.pagination;
      })
      .addCase(fetchProducts.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });

    // fetchProductById
    builder
      .addCase(fetchProductById.pending, (state) => { state.productLoading = true; })
      .addCase(fetchProductById.fulfilled, (state, action) => {
        state.productLoading = false;
        state.selectedProduct = action.payload;
      })
      .addCase(fetchProductById.rejected, (state, action) => {
        state.productLoading = false;
        state.error = action.payload;
      });

    // fetchRecommendations
    builder
      .addCase(fetchRecommendations.fulfilled, (state, action) => {
        state.recommendations = action.payload;
      });
  },
});

export const { setFilter, resetFilters, clearSelectedProduct } = catalogSlice.actions;

// ─── Selectors ─────────────────────────────────────────────────
export const selectProducts       = (state) => state.catalog.products;
export const selectSelectedProduct = (state) => state.catalog.selectedProduct;
export const selectRecommendations = (state) => state.catalog.recommendations;
export const selectPagination     = (state) => state.catalog.pagination;
export const selectFilters        = (state) => state.catalog.filters;
export const selectCatalogLoading = (state) => state.catalog.loading;
export const selectProductLoading = (state) => state.catalog.productLoading;
export const selectCatalogError   = (state) => state.catalog.error;

export const selectActiveFilterCount = createSelector(
  selectFilters,
  (filters) => {
    let count = 0;
    if (filters.search)    count++;
    if (filters.category)  count++;
    if (filters.minPrice)  count++;
    if (filters.maxPrice)  count++;
    if (filters.minRating) count++;
    if (filters.inStock)   count++;
    return count;
  }
);

export default catalogSlice.reducer;
