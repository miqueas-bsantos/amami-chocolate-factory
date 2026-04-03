import { createContext, createElement, useContext, useEffect, useMemo, useState } from "react";


const STORAGE_KEY = "amami-cart";
const CartContext = createContext(null);


function readCart() {
  if (typeof window === "undefined") {
    return [];
  }

  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    return [];
  }

  try {
    return JSON.parse(raw);
  } catch {
    return [];
  }
}


function useCartState() {
  const [items, setItems] = useState(() => readCart());

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }

    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items]);

  function addItem(product, quantity) {
    setItems((currentItems) => {
      const existingItem = currentItems.find((item) => item.productId === product.id);
      if (existingItem) {
        return currentItems.map((item) =>
          item.productId === product.id
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      }

      return [
        {
          productId: product.id,
          slug: product.slug,
          name: product.name,
          quantity,
          priceCents: product.price_cents,
          priceLabel: product.price_label,
        },
        ...currentItems,
      ];
    });
  }

  function updateItemQuantity(productId, quantity) {
    setItems((currentItems) =>
      currentItems
        .map((item) =>
          item.productId === productId
            ? { ...item, quantity: Math.max(1, quantity) }
            : item
        )
    );
  }

  function removeItem(productId) {
    setItems((currentItems) => currentItems.filter((item) => item.productId !== productId));
  }

  function clearCart() {
    setItems([]);
  }

  const subtotalCents = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity * (item.priceCents ?? 0), 0),
    [items]
  );

  const value = useMemo(
    () => ({
      items,
      addItem,
      updateItemQuantity,
      removeItem,
      clearCart,
      itemCount: items.reduce((sum, item) => sum + item.quantity, 0),
      subtotalCents,
      subtotalLabel: `$${(subtotalCents / 100).toFixed(2)}`,
    }),
    [items, subtotalCents]
  );

  return value;
}


export function CartProvider({ children }) {
  const value = useCartState();
  return createElement(CartContext.Provider, { value }, children);
}


export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within a CartProvider");
  }

  return context;
}
