import { useNavigate, useSearchParams } from "react-router-dom";
import { useState } from "react";

import { addCartItem } from "../api";
import Header from "../components/Header";
import StorefrontBackground from "../components/StorefrontBackground";
import SearchResultsGrid from "./SearchResultsGrid";
import { useCart } from "../hooks/useCart";
import { useProductSearch } from "./useProductSearch";


export default function SearchResultsPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const query = searchParams.get("q") ?? "";
  const { addItem, itemCount } = useCart();
  const { error, items, status, totalItems } = useProductSearch(query);
  const [notice, setNotice] = useState("");

  async function handleAddToCart(product) {
    try {
      const response = await addCartItem(product.id, 1);
      addItem(product, response.quantity);
      setNotice(response.message);
    } catch (addError) {
      setNotice(addError.message);
    }
  }

  function handleViewDetails(slug) {
    navigate(`/products/${slug}`);
  }

  return (
    <StorefrontBackground>
      <div className="page-shell">
        <Header cartCount={itemCount} />
        {notice ? <div className="toast-notice">{notice}</div> : null}

        <main className="search-results-page">
          <section className="search-results-header">
            <p className="eyebrow">Search</p>
            <h1>Find your next pastry moment</h1>
            {query.trim() ? <p>Showing results for "{query.trim()}".</p> : <p>Use the header search bar to find products across the catalog.</p>}
          </section>

          {status === "loading" ? <p className="status-panel">Searching the bakery shelves...</p> : null}
          {status === "error" ? <p className="status-panel">{error}</p> : null}
          {status === "idle" ? <p className="status-panel">Enter a product term in the header to see matching products.</p> : null}

          {status === "empty" ? (
            <section className="search-empty-state">
              <p className="eyebrow">No matches</p>
              <h2>No products matched your search.</h2>
              <p>Try another name, collection, or dessert keyword.</p>
            </section>
          ) : null}

          {status === "results" ? (
            <section className="search-results-content">
              <div className="section-header">
                <div>
                  <p className="eyebrow">Search Results</p>
                  <h2>{totalItems} matching products</h2>
                  <p>Open a product detail or add it straight to the cart.</p>
                </div>
              </div>
              <SearchResultsGrid items={items} onAddToCart={handleAddToCart} onViewDetails={handleViewDetails} />
            </section>
          ) : null}
        </main>
      </div>
    </StorefrontBackground>
  );
}
