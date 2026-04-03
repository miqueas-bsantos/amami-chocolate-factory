export default function PromotionBanner({ promotion, onViewDetails }) {
  return (
    <article
      className="promotion-banner"
      style={{
        background: `linear-gradient(135deg, ${promotion.accent_from}, ${promotion.accent_to})`,
      }}
    >
      <div>
        <p className="eyebrow">{promotion.eyebrow}</p>
        <h3>{promotion.title}</h3>
        <p>{promotion.description}</p>
      </div>
      <button className="button button--solid" onClick={() => onViewDetails(promotion.target_slug)}>
        {promotion.cta_label}
      </button>
    </article>
  );
}
