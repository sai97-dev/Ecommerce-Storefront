# 🛒 E-Commerce Storefront

A high-performance, responsive e-commerce web application for product browsing, cart management, and seamless checkout. Built with React.js, Redux Toolkit, and integrated with Node.js-based microservices for catalog, inventory, and order management.

## 🚀 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React.js, Redux Toolkit, React Hooks |
| Styling | HTML5, CSS3, Flexbox |
| State Management | Redux Toolkit, Context API |
| API Integration | Axios, REST APIs |
| Cloud | AWS S3 (static assets), AWS environments |
| Testing | Jest, React Testing Library |
| DevOps | CI/CD Pipelines, GitHub Actions |
| Tools | Chrome DevTools, React DevTools, ESLint |

## 📁 Project Structure

```
ecommerce-storefront/
├── src/
│   ├── components/
│   │   ├── catalog/
│   │   │   ├── ProductGrid.jsx          # Product listing with filters
│   │   │   ├── ProductCard.jsx          # Individual product card
│   │   │   ├── ProductDetail.jsx        # Full product detail page
│   │   │   ├── SearchBar.jsx            # Search with debounce
│   │   │   └── FilterSidebar.jsx        # Price/rating/category filters
│   │   ├── cart/
│   │   │   ├── CartDrawer.jsx           # Slide-out cart panel
│   │   │   ├── CartItem.jsx             # Cart line item component
│   │   │   └── CartSummary.jsx          # Order totals & discounts
│   │   ├── checkout/
│   │   │   ├── CheckoutFlow.jsx         # Multi-step checkout wizard
│   │   │   ├── ShippingForm.jsx         # Shipping address form
│   │   │   ├── PaymentForm.jsx          # Payment details form
│   │   │   └── OrderConfirmation.jsx    # Order success screen
│   │   └── shared/
│   │       ├── Pagination.jsx           # Reusable pagination
│   │       ├── ErrorBoundary.jsx        # Global error boundary
│   │       └── LoadingSkeleton.jsx      # Skeleton loading states
│   ├── hooks/
│   │   ├── useProducts.js               # Product fetch + pagination
│   │   ├── useCart.js                   # Cart operations
│   │   ├── useDebounce.js               # Search debounce
│   │   └── useInfiniteScroll.js         # Infinite scroll for catalog
│   ├── store/
│   │   └── slices/
│   │       ├── catalogSlice.js          # Product catalog state
│   │       ├── cartSlice.js             # Cart state & operations
│   │       └── userSlice.js             # User session & preferences
│   ├── utils/
│   │   ├── api.js                       # Axios instance & interceptors
│   │   ├── formatters.js                # Currency, date formatters
│   │   └── validators.js                # Form validation helpers
│   └── pages/
│       ├── HomePage.jsx
│       ├── CatalogPage.jsx
│       ├── ProductPage.jsx
│       ├── CartPage.jsx
│       └── CheckoutPage.jsx
├── public/
├── .github/
│   └── workflows/
│       └── ci-cd.yml
├── .env.example
└── package.json
```

## ⚙️ Getting Started

### Prerequisites
- Node.js >= 18.x
- npm >= 9.x

### Installation

```bash
# Clone the repository
git clone https://github.com/yourusername/ecommerce-storefront.git
cd ecommerce-storefront

# Install dependencies
npm install

# Copy environment variables
cp .env.example .env

# Start development server
npm start
```

### Environment Variables

```env
REACT_APP_API_BASE_URL=http://localhost:4000/api
REACT_APP_CATALOG_API_URL=http://localhost:4001/api
REACT_APP_ORDERS_API_URL=http://localhost:4002/api
REACT_APP_S3_ASSETS_URL=https://your-bucket.s3.amazonaws.com
REACT_APP_ENVIRONMENT=development
```

## 🧩 Key Features

### Product Catalog
- Responsive product grid with lazy-loaded images
- Search with debounce (400ms) to minimize API calls
- Multi-faceted filtering: price range, ratings, category, availability
- Infinite scroll + traditional pagination support
- Personalized product recommendations

### Shopping Cart
- Persistent cart state via Redux
- Real-time price recalculation on quantity changes
- Coupon / discount code application
- Cart drawer for quick access without leaving the page

### Checkout
- Multi-step wizard: Shipping → Payment → Review → Confirmation
- Client-side form validation for shipping and billing
- Secure payment field handling
- Order summary at every step

### Performance
- Lazy loading for product images and page modules
- Code splitting per route
- Memoized selectors with `createSelector`
- Debounced search to reduce unnecessary API calls

## 🧪 Testing

```bash
# Run all tests
npm test

# Run with coverage
npm test -- --coverage --watchAll=false

# Run specific test file
npm test ProductCard.test.jsx
```

- Jest + React Testing Library for component tests
- Custom hook testing with `renderHook`
- Redux slice unit tests
- 80%+ coverage target

## 🚀 Build & Deploy

```bash
# Production build
npm run build

# Analyze bundle size
npm run build -- --stats
npx webpack-bundle-analyzer build/bundle-stats.json
```

Deployed to AWS S3 + CloudFront via GitHub Actions on merge to `main`.

## 📝 License

MIT
