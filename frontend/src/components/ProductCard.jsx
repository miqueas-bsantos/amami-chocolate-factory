import { AppButton, AppSurfaceButton } from "./AppButton";
import { selectProductImageVariant } from "../image/selectProductImageVariant";


export default function ProductCard({ product, emphasis = "standard", onAddToCart, onViewDetails }) {
  const imageUrl = selectProductImageVariant(product.image_variants, "homepage-card", product.image_url);

  return (
    <article className={`product-card product-card--${emphasis}`}>
      <AppSurfaceButton className="product-card__image-button" onClick={() => onViewDetails(product.slug)}>
        <img alt={product.name} loading="lazy" src={imageUrl} />
      </AppSurfaceButton>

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
            <AppButton className="button button--inline" onClick={() => onViewDetails(product.slug)} tone="inline">
              Details
            </AppButton>
            <AppButton className="button button--solid button--small" onClick={() => onAddToCart(product)} small>
              Add to Cart
            </AppButton>
          </div>
        </div>
      </div>
    </article>
  );
}
