export default function ProductCard({ product, emphasis, onAddToCart, onViewDetails }) {
  return (
    <article className={`product-card product-card--${emphasis}`}>
      <button className="product-card__image-button" onClick={() => onViewDetails(product.slug)}>
        <img alt={product.name} loading="lazy" src={product.image_url} />
      </button>

      <div className="product-card__content">
        <p className="product-meta">
          <span>{product.collection}</span>
          <span>{product.category}</span>
        </p>
        <h3>{product.name}</h3>
        <p>{product.tagline}</p>

        <div className="product-card__footer">
          <div>
            <strong>{product.price_label}</strong>
            <small>{product.inventory_count} ready today</small>
          </div>

          <div className="product-card__actions">
            <button className="button button--inline" onClick={() => onViewDetails(product.slug)}>
              Details
            </button>
            <button className="button button--solid button--small" onClick={() => onAddToCart(product)}>
              Add to Cart
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
