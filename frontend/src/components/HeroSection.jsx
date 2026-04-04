import { selectProductImageVariant } from "../image/selectProductImageVariant";


export default function HeroSection({ hero }) {
  const imageUrl = selectProductImageVariant(hero.image_variants, "detail-hero", hero.image_url);

  return (
    <section className="hero-section" id="top">
      <div className="hero-copy">
        <p className="eyebrow">{hero.eyebrow}</p>
        <h1>{hero.title}</h1>
        <p className="hero-description">{hero.description}</p>

        <div className="hero-actions">
          <a className="button button--solid" href={hero.primary_cta_target}>
            {hero.primary_cta_label}
          </a>
          <a className="button button--ghost" href={hero.secondary_cta_target}>
            {hero.secondary_cta_label}
          </a>
        </div>
      </div>

      <div
        className="hero-visual"
        style={{
          background: `linear-gradient(135deg, ${hero.accent_from}, ${hero.accent_to})`,
        }}
      >
        <div className="hero-orbit hero-orbit--one" />
        <div className="hero-orbit hero-orbit--two" />
        <img alt="Featured premium bakery item" src={imageUrl} />
      </div>
    </section>
  );
}
