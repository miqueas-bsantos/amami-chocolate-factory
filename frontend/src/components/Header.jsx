import { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";

import { useProductSearch } from "../search/useProductSearch";
import { selectProductImageVariant } from "../image/selectProductImageVariant";
import { AppButton } from "./AppButton";


export default function Header({ cartCount }) {
  const location = useLocation();
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [isFocused, setIsFocused] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const liveQuery = useMemo(() => {
    const trimmed = query.trim();
    return trimmed.length >= 2 ? trimmed : "";
  }, [query]);
  const { items, status } = useProductSearch(liveQuery);
  const suggestionItems = items.slice(0, 5);
  const showSuggestions = isFocused && liveQuery && (status === "loading" || status === "results" || status === "empty");

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    setQuery(params.get("q") ?? "");
    setIsMenuOpen(false);
  }, [location.pathname, location.search]);

  function handleSubmit(event) {
    event.preventDefault();
    const trimmedQuery = query.trim();
    if (!trimmedQuery) {
      navigate("/search");
      return;
    }
    navigate(`/search?q=${encodeURIComponent(trimmedQuery)}`);
  }

  function handleSuggestionSelect(slug) {
    setIsFocused(false);
    navigate(`/products/${slug}`);
  }

  return (
    <header className="site-header">
      <Link className="brand-mark" to="/">
        <span className="brand-mark__badge">AC</span>
        <span>
          <strong>Amami</strong>
          <small>Chocolate Factory</small>
        </span>
      </Link>

      <button
        aria-expanded={isMenuOpen}
        aria-label="Toggle menu"
        className="site-nav-toggle"
        onClick={() => setIsMenuOpen((open) => !open)}
        type="button"
      >
        Menu
      </button>

      <nav className={`site-nav ${isMenuOpen ? "site-nav--open" : ""}`.trim()} aria-label="Primary">
        <a href="/#collections">Collections</a>
        <a href="/#shop">Shop</a>
        <Link to="/admin/login">Admin Login</Link>
      </nav>

      <form className="header-search" onSubmit={handleSubmit} role="search">
        <input
          aria-label="Search products"
          aria-expanded={showSuggestions}
          aria-haspopup="listbox"
          className="header-search__input"
          name="q"
          onBlur={() => window.setTimeout(() => setIsFocused(false), 120)}
          onChange={(event) => setQuery(event.target.value)}
          onFocus={() => setIsFocused(true)}
          placeholder="Search cakes, desserts, collections..."
          type="search"
          value={query}
        />
        {/* <button className="header-search__button" type="submit">Search</button> */}

        {showSuggestions ? (
          <div className="header-search__results" role="listbox">
            {status === "loading" ? <p className="header-search__status">Searching...</p> : null}
            {status === "empty" ? <p className="header-search__status">No matching products yet.</p> : null}
            {status === "results" ? (
              <ul className="header-search__list">
                {suggestionItems.map((item) => (
                  <li key={item.id}>
                    <button
                      className="header-search__result"
                      onClick={() => handleSuggestionSelect(item.slug)}
                      onMouseDown={(event) => event.preventDefault()}
                      type="button"
                    >
                      <img alt="" aria-hidden="true" src={selectProductImageVariant(item.image_variants, "header-thumb", item.image_url)} />
                      <span>
                        <strong>{item.name}</strong>
                        <small>
                          {item.collection} · {item.price_label}
                        </small>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        ) : null}
      </form>

      <AppButton className="header-cta" to={cartCount ? "/checkout" : "/#shop"}>
        {cartCount ? "Checkout" : "Order Now"}
      </AppButton>

      <AppButton aria-label={`${cartCount} items in cart`} className="cart-pill" to="/checkout" tone="ghost">
        Cart {cartCount}
      </AppButton>
    </header>
  );
}
