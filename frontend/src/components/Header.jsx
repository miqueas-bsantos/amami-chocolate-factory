import { Link } from "react-router-dom";

import { AppButton } from "./AppButton";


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
        <Link to="/admin/login">Admin Login</Link>
      </nav>

      <AppButton className="header-cta" to={cartCount ? "/checkout" : "/#shop"}>
        {cartCount ? "Checkout" : "Order Now"}
      </AppButton>

      <AppButton aria-label={`${cartCount} items in cart`} className="cart-pill" to="/checkout" tone="ghost">
        Cart {cartCount}
      </AppButton>
    </header>
  );
}
