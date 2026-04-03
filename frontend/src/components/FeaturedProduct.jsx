export default function FeaturedProduct({ product, onAddToCart, onViewDetails }) {
  return (
    <section className="featured-panel" id="featured">
      <div className="featured-panel__copy">
        <p className="eyebrow">Featured Product</p>
        <h2>{product.name}</h2>
        <p>{product.description}</p>
        <div className="featured-panel__meta">
          <span>{product.collection}</span>
          <strong>{product.price_label}</strong>
        </div>
        <div className="hero-actions">
          <button className="button button--solid" onClick={() => onAddToCart(product)}>
            Order Now
          </button>
          <button className="button button--ghost" onClick={() => onViewDetails(product.slug)}>
            View Product
          </button>
        </div>
      </div>
      <div
        className="featured-panel__visual"
        style={{
          background: `linear-gradient(135deg, ${product.accent_from}, ${product.accent_to})`,
        }}
      >
        <img alt={product.name} loading="lazy" src={product.image_url} />
      </div>
    </section>
  );
}
