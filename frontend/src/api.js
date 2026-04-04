export const API_BASE = import.meta.env.VITE_API_BASE ?? "http://127.0.0.1:8000";
const CACHE_PREFIX = "amami-cache";
const CACHE_TTL_MS = 1000 * 60 * 10;

function getCached(cacheKey) {
  if (!cacheKey) {
    return null;
  }

  const raw = window.localStorage.getItem(`${CACHE_PREFIX}:${cacheKey}`);
  if (!raw) {
    return null;
  }

  try {
    const parsed = JSON.parse(raw);
    if (Date.now() - parsed.savedAt > CACHE_TTL_MS) {
      window.localStorage.removeItem(`${CACHE_PREFIX}:${cacheKey}`);
      return null;
    }
    return parsed.value;
  } catch {
    window.localStorage.removeItem(`${CACHE_PREFIX}:${cacheKey}`);
    return null;
  }
}

function setCached(cacheKey, value) {
  if (!cacheKey) {
    return;
  }

  window.localStorage.setItem(
    `${CACHE_PREFIX}:${cacheKey}`,
    JSON.stringify({ savedAt: Date.now(), value })
  );
}

async function requestJson(path, options = {}, settings = {}) {
  const { cacheKey, forceRefresh = false } = settings;

  if (options.method === undefined && !forceRefresh) {
    const cached = getCached(cacheKey);
    if (cached) {
      return cached;
    }
  }

  const response = await fetch(`${API_BASE}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...(options.headers ?? {}),
    },
    ...options,
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.detail ?? "Request failed");
  }

  if (options.method === undefined) {
    setCached(cacheKey, data);
  }

  return data;
}

export function fetchHomepage() {
  return requestJson("/api/homepage?page=1&page_size=4", {}, { cacheKey: "homepage:1" });
}

export function fetchProductsPage(page) {
  return requestJson(`/api/products?page=${page}&page_size=4`, {}, { cacheKey: `products:${page}` });
}

export function fetchProduct(slug) {
  return requestJson(`/api/products/${slug}`, {}, { cacheKey: `product:${slug}` });
}

export function addCartItem(productId, quantity = 1) {
  return requestJson(
    "/api/cart/items",
    {
      method: "POST",
      body: JSON.stringify({ product_id: productId, quantity }),
    },
    {}
  );
}

export function submitOrder(payload) {
  return requestJson(
    "/api/checkout",
    {
      method: "POST",
      body: JSON.stringify(payload),
    },
    {}
  );
}
