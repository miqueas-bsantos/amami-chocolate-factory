import { useEffect, useMemo, useRef, useState } from "react";
import Avatar from "@mui/material/Avatar";
import CssBaseline from "@mui/material/CssBaseline";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import { ThemeProvider } from "@mui/material/styles";
import { Route, Routes, useNavigate, useParams } from "react-router-dom";
import AccountCircleRoundedIcon from "@mui/icons-material/AccountCircleRounded";
import CategoryRoundedIcon from "@mui/icons-material/CategoryRounded";
import HomeRoundedIcon from "@mui/icons-material/HomeRounded";
import LocalMallRoundedIcon from "@mui/icons-material/LocalMallRounded";
import LoginRoundedIcon from "@mui/icons-material/LoginRounded";
import SearchRoundedIcon from "@mui/icons-material/SearchRounded";
import ShoppingBagRoundedIcon from "@mui/icons-material/ShoppingBagRounded";

import { addCartItem, fetchProduct, submitOrder } from "./api";
import AdminHomePage from "./admin/AdminHomePage";
import AdminLayout from "./admin/AdminLayout";
import AdminLoginPage from "./admin/AdminLoginPage";
import AdminOrdersPage from "./admin/AdminOrdersPage";
import AdminPromotionsPage from "./admin/AdminPromotionsPage";
import AdminProductsPage from "./admin/AdminProductsPage";
import ForgotPasswordPage from "./admin/ForgotPasswordPage";
import { AuthProvider } from "./auth/AuthProvider";
import { RequireAdminRoute } from "./auth/RequireAdminRoute";
import { AppButton } from "./components/AppButton";
import Header from "./components/Header";
import { CartProvider, useCart } from "./hooks/useCart";
import { selectProductImageVariant } from "./image/selectProductImageVariant";
import GlobalLoadingIndicator from "./loading/GlobalLoadingIndicator";
import SearchResultsPage from "./search/SearchResultsPage";
import { useHomepage } from "./hooks/useHomepage";
import { appTheme } from "./theme";
import { useProductSearch } from "./search/useProductSearch";


function CartPreview({ className = "" }) {
  const { items, subtotalLabel } = useCart();

  if (!items.length) {
    return (
      <aside className={`cart-preview ${className}`.trim()}>
        <p className="eyebrow">Cart</p>
        <h3>Your box is still empty</h3>
        <p>Add cakes or pastries from the homepage to keep building your order.</p>
      </aside>
    );
  }

  return (
    <aside className={`cart-preview ${className}`.trim()}>
      <p className="eyebrow">Cart</p>
      <h3>Ready to checkout</h3>
      <ul>
        {items.slice(0, 3).map((item) => (
          <li key={item.productId}>
            <span>{item.name}</span>
            <strong>
              {item.quantity} x {item.priceLabel}
            </strong>
          </li>
        ))}
      </ul>
      <div className="cart-preview__summary">
        <span>Subtotal</span>
        <strong>{subtotalLabel}</strong>
      </div>
      <AppButton className="button button--solid cart-preview__cta" to="/checkout">
        Continue to checkout
      </AppButton>
    </aside>
  );
}


function useTransientCartPreview() {
  const [phase, setPhase] = useState("hidden");
  const timersRef = useRef([]);

  useEffect(() => {
    return () => {
      timersRef.current.forEach((timer) => window.clearTimeout(timer));
    };
  }, []);

  function showCartPreview() {
    timersRef.current.forEach((timer) => window.clearTimeout(timer));
    timersRef.current = [];

    setPhase("visible");

    timersRef.current.push(
      window.setTimeout(() => {
        setPhase("fading");
      }, 1600)
    );

    timersRef.current.push(
      window.setTimeout(() => {
        setPhase("hidden");
      }, 2000)
    );
  }

  return {
    cartPreviewClassName: phase === "fading" ? "cart-preview--fading" : "cart-preview--visible",
    isCartPreviewVisible: phase !== "hidden",
    showCartPreview,
  };
}


function useTimedNotice(notice, clearNotice) {
  useEffect(() => {
    if (!notice) {
      return undefined;
    }

    const timeout = window.setTimeout(() => clearNotice(""), 2600);
    return () => window.clearTimeout(timeout);
  }, [notice, clearNotice]);
}


function DiscoveryCard({ product, onAddToCart, onViewDetails }) {
  const imageUrl = selectProductImageVariant(product.image_variants, "homepage-card", product.image_url);

  return (
    <article className="discovery-card">
      <button className="discovery-card__image" onClick={() => onViewDetails(product.slug)} type="button">
        <img alt={product.name} loading="lazy" src={imageUrl} />
        <div className="discovery-card__overlay">
          <p>{product.tagline || product.description || "Handcrafted chocolate creation"}</p>
        </div>
      </button>

      <div className="discovery-card__meta">
        <p>{product.name || product.tagline || product.description}</p>
        <AppButton className="button button--solid button--small" onClick={() => onAddToCart(product)} small>
          Add
        </AppButton>
      </div>
    </article>
  );
}


function DiscoveryCardSkeleton() {
  return (
    <article aria-hidden="true" className="discovery-card discovery-card--skeleton">
      <div className="discovery-card__image discovery-card__image--skeleton" />
      <div className="discovery-card__meta discovery-card__meta--skeleton">
        <span className="skeleton-line skeleton-line--title" />
        <span className="skeleton-line skeleton-line--button" />
      </div>
    </article>
  );
}


function HomePage() {
  const navigate = useNavigate();
  const { addItem, itemCount } = useCart();
  const [isFocused, setIsFocused] = useState(false);
  const [query, setQuery] = useState("");
  const liveQuery = useMemo(() => {
    const trimmed = query.trim();
    return trimmed.length >= 2 ? trimmed : "";
  }, [query]);
  const { items, status } = useProductSearch(liveQuery);
  const suggestionItems = items.slice(0, 5);
  const showSuggestions = isFocused && liveQuery && (status === "loading" || status === "results" || status === "empty");
  const {
    hero,
    promotions,
    sections,
    hasMore,
    isLoading,
    isLoadingMore,
    error,
    loadMore,
  } = useHomepage();
  
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    setQuery(params.get("q") ?? "");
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


  const [notice, setNotice] = useState("");
  const [profileAnchor, setProfileAnchor] = useState(null);
  const sentinelRef = useRef(null);
  const loadMoreLockRef = useRef(false);
  const { cartPreviewClassName, isCartPreviewVisible, showCartPreview } = useTransientCartPreview();

  useEffect(() => {
    if (!hasMore || !sentinelRef.current || isLoading || isLoadingMore) {
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const isVisible = entries.some((entry) => entry.isIntersecting);
        if (!isVisible || loadMoreLockRef.current) {
          return;
        }

        loadMoreLockRef.current = true;
        Promise.resolve(loadMore()).finally(() => {
          loadMoreLockRef.current = false;
        });
      },
      { rootMargin: "180px" }
    );

    observer.observe(sentinelRef.current);
    return () => observer.disconnect();
  }, [hasMore, isLoading, isLoadingMore, loadMore, sections.length]);

  useTimedNotice(notice, setNotice);

  async function handleAddToCart(product) {
    try {
      const response = await addCartItem(product.id, 1);
      addItem(product, response.quantity);
      setNotice(response.message);
      showCartPreview();
    } catch (addError) {
      setNotice(addError.message);
    }
  }

  function handleViewDetails(slug) {
    navigate(`/products/${slug}`);
  }


  const navItems = useMemo(
    () => [
      { label: "Home", href: "/", icon: <HomeRoundedIcon fontSize="small" /> },
      { label: "Login", href: "/admin/login", icon: <LoginRoundedIcon fontSize="small" /> },
      { label: "Cart", href: "/checkout", icon: <ShoppingBagRoundedIcon fontSize="small" /> },
      { label: "Checkout", href: "/checkout", icon: <LocalMallRoundedIcon fontSize="small" /> },
      { label: "Collections", href: "#collections", icon: <CategoryRoundedIcon fontSize="small" /> },
      { label: "Shop", href: "#shop", icon: <AccountCircleRoundedIcon fontSize="small" /> },
    ],
    []
  );

  const allProducts = useMemo(
    () => sections.flatMap((section) => section.products),
    [sections]
  );

  const primaryProducts = useMemo(
    () => allProducts.filter((_, index) => index % 3 !== 2),
    [allProducts]
  );

  const extendedProducts = useMemo(
    () => allProducts.filter((_, index) => index % 3 === 2),
    [allProducts]
  );

  const collectionLinks = useMemo(
    () => sections.map((section) => ({ id: section.id, title: section.title })),
    [sections]
  );

  const hasInitialContent = Boolean(hero);
  const initialSkeletons = useMemo(() => Array.from({ length: 6 }, (_, index) => `initial-${index}`), []);
  const loadingMoreSkeletons = useMemo(() => Array.from({ length: 3 }, (_, index) => `more-${index}`), []);

  return (
    <div className="page-shell">
      <div className="discovery-layout" id="collections">
        <aside className="discovery-sidebar">
          <a className="discovery-brand" href="/">
            <span>AC</span>
          </a>

          <nav aria-label="Primary" className="discovery-nav">
            {navItems.map((item) => (
              <a className="discovery-nav__item" href={item.href} key={item.label}>
                {item.icon}
                <span>{item.label}</span>
              </a>
            ))}
          </nav>
        </aside>

        <main className="discovery-main" id="shop">
          <header className="discovery-topbar">
            <form className="discovery-search" onSubmit={handleSubmit} role="search">
              <SearchRoundedIcon fontSize="small" />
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

            <div className="discovery-profile">
              {/* <button
                aria-controls={profileAnchor ? "profile-menu" : undefined}
                aria-expanded={profileAnchor ? "true" : undefined}
                aria-haspopup="true"
                className="discovery-profile__trigger"
                onClick={(event) => setProfileAnchor(event.currentTarget)}
                type="button"
              >
                <Avatar sx={{ width: 34, height: 34 }}>A</Avatar>
                <span>Profile</span>
              </button> */}

              <Menu
                anchorEl={profileAnchor}
                id="profile-menu"
                onClose={() => setProfileAnchor(null)}
                open={Boolean(profileAnchor)}
              >
                <MenuItem onClick={() => setProfileAnchor(null)}>My account</MenuItem>
                <MenuItem onClick={() => setProfileAnchor(null)}>Saved ideas</MenuItem>
                <MenuItem onClick={() => setProfileAnchor(null)}>Sign out</MenuItem>
              </Menu>
            </div>
          </header>

          <section className="discovery-collections">
            {collectionLinks.map((collection) => (
              <a href={`#${collection.id}`} key={collection.id}>{collection.title}</a>
            ))}
          </section>

          <section className="discovery-feed">
            <div className="discovery-column discovery-column--primary">
              {promotions.map((promotion) => (
                <button
                  className="discovery-highlight"
                  key={promotion.id}
                  onClick={() => handleViewDetails(promotion.target_slug)}
                  style={{
                    background: `linear-gradient(135deg, ${promotion.accent_from}, ${promotion.accent_to})`,
                  }}
                  type="button"
                >
                  <p>{promotion.eyebrow || "Highlight"}</p>
                  <h2>{promotion.title}</h2>
                  <span>{promotion.cta_label || "Explore"}</span>
                </button>
              ))}

              {sections.map((section) => (
                <div className="discovery-section-label" id={section.id} key={section.id}>
                  <h3>{section.title}</h3>
                  <p>{section.description}</p>
                  <div className="discovery-masonry">
                    {section.products.map((product) => (
                      <DiscoveryCard
                        key={`primary-${product.id}`}
                        onAddToCart={handleAddToCart}
                        onViewDetails={handleViewDetails}
                        product={product}
                      />
                    ))}

                    {isLoading && !sections.length
                      ? initialSkeletons.map((skeletonKey) => <DiscoveryCardSkeleton key={skeletonKey} />)
                      : null}

                    {isLoadingMore
                      ? loadingMoreSkeletons.map((skeletonKey) => <DiscoveryCardSkeleton key={skeletonKey} />)
                      : null}
                  </div>                  
                </div>
              ))}

              {isLoading && !sections.length ? (
                <div className="discovery-section-label" aria-hidden="true">
                  <h3>Loading products</h3>
                  <p>Preparing the next batch of cards...</p>
                  <div className="discovery-masonry">
                    {initialSkeletons.map((skeletonKey) => (
                      <DiscoveryCardSkeleton key={`fallback-${skeletonKey}`} />
                    ))}
                  </div>
                </div>
              ) : null}


            </div>

            <aside className="discovery-column discovery-column--extended">
              <div className="discovery-masonry discovery-masonry--extended">
                {extendedProducts.map((product) => (
                  <DiscoveryCard
                    key={`extended-${product.id}`}
                    onAddToCart={handleAddToCart}
                    onViewDetails={handleViewDetails}
                    product={product}
                  />
                ))}

                {isLoading && !extendedProducts.length
                  ? initialSkeletons.slice(0, 3).map((skeletonKey) => <DiscoveryCardSkeleton key={`extended-${skeletonKey}`} />)
                  : null}

                {isLoadingMore
                  ? loadingMoreSkeletons.slice(0, 1).map((skeletonKey) => <DiscoveryCardSkeleton key={`extended-more-${skeletonKey}`} />)
                  : null}
              </div>
            </aside>
          </section>

          {hasMore ? <div className="scroll-sentinel" ref={sentinelRef} /> : null}
          {isLoadingMore ? <p className="status-inline">Loading more pastries...</p> : null}
        </main>
      </div>

      {notice ? <div className="toast-notice">{notice}</div> : null}

      {isLoading && !hasInitialContent ? <p className="status-panel">Loading the bakery floor...</p> : null}
      {error && !hasInitialContent ? <p className="status-panel">{error}</p> : null}
      {isCartPreviewVisible ? <CartPreview className={cartPreviewClassName} /> : null}
    </div>
  );
}


function ProductDetailPage() {
  const navigate = useNavigate();
  const { slug } = useParams();
  const { addItem, itemCount } = useCart();
  const [product, setProduct] = useState(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const { cartPreviewClassName, isCartPreviewVisible, showCartPreview } = useTransientCartPreview();

  useEffect(() => {
    let active = true;

    async function loadProduct() {
      try {
        const payload = await fetchProduct(slug);
        if (active) {
          setProduct(payload);
          setError("");
        }
      } catch (loadError) {
        if (active) {
          setError(loadError.message);
        }
      }
    }

    loadProduct();
    return () => {
      active = false;
    };
  }, [slug]);

  useTimedNotice(notice, setNotice);

  const priceLabel = useMemo(() => product?.price_label ?? "", [product]);
  const detailImageUrl = useMemo(
    () => selectProductImageVariant(product?.image_variants, "detail-hero", product?.image_url ?? ""),
    [product]
  );

  async function handleAddToCart() {
    if (!product) {
      return;
    }

    try {
      const response = await addCartItem(product.id, 1);
      addItem(product, response.quantity);
      setNotice(response.message);
      showCartPreview();
    } catch (addError) {
      setNotice(addError.message);
    }
  }

  return (
    <div className="page-shell">
      <Header cartCount={itemCount} />
      {notice ? <div className="toast-notice">{notice}</div> : null}

      <main className="detail-page">
        <AppButton className="button button--ghost" onClick={() => navigate("/")} tone="ghost">
          Back to homepage
        </AppButton>

        {error ? <p className="status-panel">{error}</p> : null}
        {!product && !error ? <p className="status-panel">Preparing the product detail...</p> : null}

        {product ? (
          <section className="detail-layout">
            <div
              className="detail-visual"
              style={{
                background: `linear-gradient(135deg, ${product.accent_from}, ${product.accent_to})`,
              }}
            >
              <img alt={product.name} src={detailImageUrl} />
            </div>

            <div className="detail-copy">
              <p className="eyebrow">{product.collection}</p>
              <h1>{product.name}</h1>
              <p className="detail-tagline">{product.tagline}</p>
              <p>{product.description}</p>

              <div className="detail-meta">
                <strong>{priceLabel}</strong>
                <span>{product.inventory_count} available for local fulfillment</span>
              </div>

              <div className="hero-actions">
                <AppButton className="button button--solid" onClick={handleAddToCart}>
                  Order Now
                </AppButton>
                <AppButton className="button button--ghost" onClick={() => navigate("/checkout")} tone="ghost">
                  Go to checkout
                </AppButton>
              </div>
            </div>
          </section>
        ) : null}
        {isCartPreviewVisible ? <CartPreview className={cartPreviewClassName} /> : null}
      </main>
    </div>
  );
}


function CheckoutPage() {
  const navigate = useNavigate();
  const {
    items,
    itemCount,
    subtotalLabel,
    updateItemQuantity,
    removeItem,
    clearCart,
  } = useCart();
  const [form, setForm] = useState({
    customer_name: "",
    customer_email: "",
    customer_phone: "",
    delivery_notes: "",
  });
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmation, setConfirmation] = useState(null);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((currentForm) => ({ ...currentForm, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (!items.length) {
      setError("Add at least one product before checking out.");
      return;
    }

    try {
      setIsSubmitting(true);
      setError("");
      const response = await submitOrder({
        ...form,
        items: items.map((item) => ({
          product_id: item.productId,
          quantity: item.quantity,
        })),
      });
      setConfirmation(response);
      clearCart();
    } catch (submitError) {
      setError(submitError.message);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="page-shell">
      <Header cartCount={itemCount} />

      <main className="checkout-page">
        <section className="checkout-shell">
          <div className="checkout-panel">
            <p className="eyebrow">Checkout</p>
            <h1>Finalize your order</h1>
            <p className="checkout-intro">
              Review your cart, leave delivery notes, and confirm the bakery order in one step.
            </p>

            {confirmation ? (
              <section className="confirmation-panel">
                <p className="eyebrow">Order Confirmed</p>
                <h2>{confirmation.order_number}</h2>
                <p>{confirmation.message}</p>
                <div className="checkout-summary__row checkout-summary__row--total">
                  <span>Total</span>
                  <strong>{confirmation.subtotal_label}</strong>
                </div>
                <ul className="confirmation-list">
                  {confirmation.items.map((item) => (
                    <li key={item.product_id}>
                      <span>
                        {item.name} x {item.quantity}
                      </span>
                      <strong>{item.line_total_label}</strong>
                    </li>
                  ))}
                </ul>
                <div className="hero-actions">
                  <AppButton className="button button--solid" onClick={() => navigate("/")}>
                    Continue browsing
                  </AppButton>
                </div>
              </section>
            ) : (
              <form className="checkout-form" onSubmit={handleSubmit}>
                <label>
                  Full name
                  <input
                    name="customer_name"
                    onChange={handleChange}
                    required
                    type="text"
                    value={form.customer_name}
                  />
                </label>
                <label>
                  Email
                  <input
                    name="customer_email"
                    onChange={handleChange}
                    required
                    type="text"
                    value={form.customer_email}
                  />
                </label>
                <label>
                  Phone
                  <input
                    name="customer_phone"
                    onChange={handleChange}
                    type="tel"
                    value={form.customer_phone}
                  />
                </label>
                <label>
                  Delivery notes
                  <textarea
                    name="delivery_notes"
                    onChange={handleChange}
                    placeholder="Gate code, celebration note, or delivery timing."
                    rows="4"
                    value={form.delivery_notes}
                  />
                </label>

                {error ? <p className="status-panel">{error}</p> : null}

                <div className="hero-actions">
                  <AppButton className="button button--solid" disabled={isSubmitting || !items.length} type="submit">
                    {isSubmitting ? "Confirming..." : "Place order"}
                  </AppButton>
                  <AppButton className="button button--ghost" to="/" tone="ghost">
                    Keep shopping
                  </AppButton>
                </div>
              </form>
            )}
          </div>

          <aside className="checkout-summary">
            <p className="eyebrow">Order Summary</p>
            <h2>{items.length ? `${itemCount} items selected` : "Your cart is empty"}</h2>
            <p>
              {items.length
                ? "Adjust quantities before confirming the order."
                : "Return to the homepage and add products before checking out."}
            </p>

            {items.length ? (
              <ul className="checkout-list">
                {items.map((item) => (
                  <li className="checkout-item" key={item.productId}>
                    <div>
                      <strong>{item.name}</strong>
                      <p>{item.priceLabel} each</p>
                    </div>

                    <div className="checkout-item__controls">
                      <div className="quantity-stepper">
                        <AppButton
                          className="button button--inline"
                          onClick={() => updateItemQuantity(item.productId, item.quantity - 1)}
                          small
                          tone="inline"
                          type="button"
                        >
                          -
                        </AppButton>
                        <span>{item.quantity}</span>
                        <AppButton
                          className="button button--inline"
                          onClick={() => updateItemQuantity(item.productId, item.quantity + 1)}
                          small
                          tone="inline"
                          type="button"
                        >
                          +
                        </AppButton>
                      </div>

                      <AppButton className="button button--ghost" onClick={() => removeItem(item.productId)} tone="ghost" type="button">
                        Remove
                      </AppButton>
                    </div>
                  </li>
                ))}
              </ul>
            ) : null}

            <div className="checkout-summary__row checkout-summary__row--total">
              <span>Subtotal</span>
              <strong>{subtotalLabel}</strong>
            </div>
          </aside>
        </section>
      </main>
    </div>
  );
}


function AppRoutes() {
  return (
    <Routes>
      <Route element={<HomePage />} path="/" />
      <Route element={<SearchResultsPage />} path="/search" />
      <Route element={<ProductDetailPage />} path="/products/:slug" />
      <Route element={<CheckoutPage />} path="/checkout" />
      <Route element={<RequireAdminRoute mode="guest" />}>
        <Route element={<AdminLoginPage />} path="/admin/login" />
        <Route element={<ForgotPasswordPage />} path="/admin/forgot-password" />
      </Route>
      <Route element={<RequireAdminRoute />} path="/admin">
        <Route element={<AdminLayout />}>
          <Route element={<AdminHomePage />} index />
          <Route element={<AdminOrdersPage />} path="orders" />
          <Route element={<AdminPromotionsPage />} path="promotions" />
          <Route element={<AdminProductsPage />} path="products" />
        </Route>
      </Route>
    </Routes>
  );
}


export default function App() {
  return (
    <ThemeProvider theme={appTheme}>
      <CssBaseline />
      <GlobalLoadingIndicator />
      <AuthProvider>
        <CartProvider>
          <AppRoutes />
        </CartProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
