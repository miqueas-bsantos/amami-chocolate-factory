import { Link } from "react-router-dom";


export default function Header({ cartCount }) {
  return (
    <header className="site-header">
      <Link className="brand-mark" to="/">
        <span className="brand-mark__badge">AC</span>
        <span>
          <strong>Amami</strong>
          <small>Chocolate Factory</small>
        </span>
      </Link>

      <nav className="site-nav" aria-label="Primary">
        <a href="/#collections">Collections</a>
        <a href="/#featured">Featured</a>
        <a href="/#shop">Shop</a>
      </nav>

      <Link className="header-cta" to={cartCount ? "/checkout" : "/#shop"}>
        {cartCount ? "Checkout" : "Order Now"}
      </Link>

      <Link className="cart-pill" aria-label={`${cartCount} items in cart`} to="/checkout">
        Cart {cartCount}
      </Link>
    </header>
  );
}
