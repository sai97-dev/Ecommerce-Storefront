import React, { useState, useRef, useEffect, memo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { addToCart } from '../../store/slices/cartSlice';
import { selectIsInCart } from '../../store/slices/cartSlice';
import { formatCurrency } from '../../utils/formatters';

const StarRating = ({ rating, count }) => {
  const fullStars  = Math.floor(rating);
  const halfStar   = rating % 1 >= 0.5;
  const emptyStars = 5 - fullStars - (halfStar ? 1 : 0);

  return (
    <div className="star-rating" aria-label={`${rating} out of 5 stars`}>
      {'★'.repeat(fullStars)}
      {halfStar && '½'}
      {'☆'.repeat(emptyStars)}
      {count !== undefined && (
        <span className="rating-count">({count.toLocaleString()})</span>
      )}
    </div>
  );
};

const ProductCard = memo(({ product }) => {
  const dispatch  = useDispatch();
  const navigate  = useNavigate();
  const isInCart  = useSelector(selectIsInCart(product.id));

  const [imgLoaded, setImgLoaded]   = useState(false);
  const [imgError, setImgError]     = useState(false);
  const [addedFeedback, setAdded]   = useState(false);
  const imgRef = useRef(null);

  // Intersection Observer for lazy loading
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && imgRef.current) {
          imgRef.current.src = product.imageUrl;
          observer.disconnect();
        }
      },
      { threshold: 0.1, rootMargin: '100px' }
    );
    if (imgRef.current) observer.observe(imgRef.current);
    return () => observer.disconnect();
  }, [product.imageUrl]);

  const handleAddToCart = (e) => {
    e.stopPropagation();
    dispatch(addToCart({ product, quantity: 1 }));
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };

  const handleCardClick = () => {
    navigate(`/products/${product.id}`);
  };

  const discountPct = product.originalPrice
    ? Math.round((1 - product.price / product.originalPrice) * 100)
    : null;

  return (
    <article
      className="product-card"
      onClick={handleCardClick}
      role="button"
      tabIndex={0}
      aria-label={`View ${product.name}`}
      onKeyDown={(e) => e.key === 'Enter' && handleCardClick()}
    >
      {/* Image */}
      <div className="card-image-wrapper">
        {!imgLoaded && !imgError && <div className="img-skeleton" aria-hidden />}
        <img
          ref={imgRef}
          alt={product.name}
          className={`card-image ${imgLoaded ? 'loaded' : ''}`}
          onLoad={() => setImgLoaded(true)}
          onError={() => { setImgError(true); setImgLoaded(true); }}
        />
        {imgError && (
          <div className="img-fallback" aria-hidden>📦</div>
        )}

        {/* Badges */}
        {discountPct && (
          <span className="badge badge-discount">-{discountPct}%</span>
        )}
        {product.isBestseller && (
          <span className="badge badge-bestseller">Best Seller</span>
        )}
        {!product.inStock && (
          <div className="out-of-stock-overlay">Out of Stock</div>
        )}
      </div>

      {/* Info */}
      <div className="card-body">
        <p className="card-brand">{product.brand}</p>
        <h3 className="card-title" title={product.name}>
          {product.name}
        </h3>

        <StarRating rating={product.rating} count={product.reviewCount} />

        <div className="card-pricing">
          <span className="price-current">{formatCurrency(product.price)}</span>
          {product.originalPrice && (
            <span className="price-original">{formatCurrency(product.originalPrice)}</span>
          )}
        </div>

        {product.primeEligible && (
          <span className="prime-badge">⚡ Prime</span>
        )}

        <button
          className={`btn-add-to-cart ${isInCart ? 'in-cart' : ''} ${addedFeedback ? 'added' : ''}`}
          onClick={handleAddToCart}
          disabled={!product.inStock}
          aria-label={isInCart ? 'Already in cart' : `Add ${product.name} to cart`}
        >
          {addedFeedback ? '✓ Added!' : isInCart ? 'In Cart' : 'Add to Cart'}
        </button>
      </div>
    </article>
  );
});

ProductCard.displayName = 'ProductCard';
export default ProductCard;
