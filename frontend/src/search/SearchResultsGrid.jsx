import ProductCard from "../components/ProductCard";


export default function SearchResultsGrid({ items, onAddToCart, onViewDetails }) {
  return (
    <div className="product-grid">
      {items.map((product, index) => (
        <ProductCard
          key={product.id}
          emphasis={index % 5 === 0 ? "hero" : index % 3 === 0 ? "wide" : "standard"}
          onAddToCart={onAddToCart}
          onViewDetails={onViewDetails}
          product={product}
        />
      ))}
    </div>
  );
}
