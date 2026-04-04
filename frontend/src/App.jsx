import { useEffect, useMemo, useRef, useState } from "react";
import CssBaseline from "@mui/material/CssBaseline";
import { ThemeProvider } from "@mui/material/styles";
import { Route, Routes, useNavigate, useParams } from "react-router-dom";

import { addCartItem, fetchProduct, submitOrder } from "./api";
import AdminHomePage from "./admin/AdminHomePage";
import AdminLayout from "./admin/AdminLayout";
import AdminLoginPage from "./admin/AdminLoginPage";
import AdminOrdersPage from "./admin/AdminOrdersPage";
import AdminProductsPage from "./admin/AdminProductsPage";
import ForgotPasswordPage from "./admin/ForgotPasswordPage";
import { AuthProvider } from "./auth/AuthProvider";
import { RequireAdminRoute } from "./auth/RequireAdminRoute";
import { AppButton } from "./components/AppButton";
import FeaturedProduct from "./components/FeaturedProduct";
import Header from "./components/Header";
import HeroSection from "./components/HeroSection";
import ProductCard from "./components/ProductCard";
import PromotionBanner from "./components/PromotionBanner";
import StorefrontBackground from "./components/StorefrontBackground";
import { CartProvider, useCart } from "./hooks/useCart";
import { selectProductImageVariant } from "./image/selectProductImageVariant";
import GlobalLoadingIndicator from "./loading/GlobalLoadingIndicator";
import SearchResultsPage from "./search/SearchResultsPage";
import { useHomepage } from "./hooks/useHomepage";
import { appTheme } from "./theme";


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


function HomePage() {
  const navigate = useNavigate();
  const { addItem, itemCount } = useCart();
  const {
    hero,
    featuredProduct,
    promotions,
    sections,
    hasMore,
    isLoading,
    isLoadingMore,
    error,
    loadMore,
  } = useHomepage();
  const [notice, setNotice] = useState("");
  const sentinelRef = useRef(null);
  const { cartPreviewClassName, isCartPreviewVisible, showCartPreview } = useTransientCartPreview();

  useEffect(() => {
    if (!hasMore || !sentinelRef.current) {
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          loadMore();
        }
      },
      { rootMargin: "180px" }
    );

    observer.observe(sentinelRef.current);
    return () => observer.disconnect();
  }, [hasMore, loadMore, sections.length]);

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

  const hasInitialContent = hero && featuredProduct;

  return (
    <StorefrontBackground>
      <div className="page-shell">
        <Header cartCount={itemCount} />
        {notice ? <div className="toast-notice">{notice}</div> : null}

        {isLoading && !hasInitialContent ? <p className="status-panel">Loading the bakery floor...</p> : null}
        {error && !hasInitialContent ? <p className="status-panel">{error}</p> : null}

        {hasInitialContent ? (
          <main className="homepage">
            <HeroSection hero={hero} />

            <section className="collections-intro" id="collections">
              <div>
                <p className="eyebrow">Curated Collections</p>
                <h2>Scroll through celebration cakes, macarons, and plated dessert edits.</h2>
              </div>
              <AppButton className="button button--ghost" href="#shop" tone="ghost">
                Jump to products
              </AppButton>
            </section>

            <div className="promotion-strip">
              {promotions.map((promotion) => (
                <PromotionBanner
                  key={promotion.id}
                  onViewDetails={handleViewDetails}
                  promotion={promotion}
                />
              ))}
            </div>

            <FeaturedProduct
              onAddToCart={handleAddToCart}
              onViewDetails={handleViewDetails}
              product={featuredProduct}
            />

            <section className="product-sections" id="shop">
              {sections.map((section, sectionIndex) => (
                <section className="product-section" id={section.id} key={section.id}>
                  <div className="section-header">
                    <div>
                      <p className="eyebrow">Section {sectionIndex + 1}</p>
                      <h2>{section.title}</h2>
                      <p>{section.description}</p>
                    </div>
                    <AppButton className="button button--ghost" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })} tone="ghost">
                      Back to top
                    </AppButton>
                  </div>

                  <div className="product-grid">
                    {section.products.map((product, productIndex) => (
                      <ProductCard
                        key={product.id}
                        emphasis={productIndex % 5 === 0 ? "hero" : productIndex % 3 === 0 ? "wide" : "standard"}
                        onAddToCart={handleAddToCart}
                        onViewDetails={handleViewDetails}
                        product={product}
                      />
                    ))}
                  </div>
                </section>
              ))}

              {hasMore ? <div className="scroll-sentinel" ref={sentinelRef} /> : null}
              {isLoadingMore ? <p className="status-inline">Loading more pastries...</p> : null}
              {!hasMore && sections.length ? <p className="status-inline">You have reached the end of today&apos;s menu.</p> : null}
            </section>
            {isCartPreviewVisible ? <CartPreview className={cartPreviewClassName} /> : null}
          </main>
        ) : null}
      </div>
    </StorefrontBackground>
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
    <StorefrontBackground>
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
    </StorefrontBackground>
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
    <StorefrontBackground>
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
    </StorefrontBackground>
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
