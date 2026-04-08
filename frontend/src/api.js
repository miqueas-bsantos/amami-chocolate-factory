export const API_BASE = import.meta.env.VITE_API_BASE ?? "http://127.0.0.1:8000";
export const MANAGER_PAGE_SIZE = 20;
const CACHE_PREFIX = "amami-cache";
const CACHE_TTL_MS = 1000 * 60 * 10;

import { authFetch, authUploadFetch } from "./auth/authFetch";
import { trackApiRequest } from "./loading/requestActivity";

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

  return trackApiRequest(async () => {
    const response = await fetch(`${API_BASE}${path}`, {
      headers: {
        "Content-Type": "application/json",
        ...(options.headers ?? {}),
      },
      ...options,
    });

    const rawText = await response.text();
    const data = rawText ? JSON.parse(rawText) : null;
    if (!response.ok) {
      throw new Error(data.detail ?? "Request failed");
    }

    if (options.method === undefined) {
      setCached(cacheKey, data);
    }

    return data;
  });
}


function managerRequest(path, { accessToken, onUnauthorized, method = "GET", body } = {}) {
  return authFetch(path, {
    accessToken,
    onUnauthorized,
    method,
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
}


export function toCurrencyLabel(priceCents) {
  return `$${(priceCents / 100).toFixed(2)}`;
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

export function fetchProductSearch(query) {
  const search = query.trim();
  return requestJson(`/api/products/search?q=${encodeURIComponent(search)}`, {}, { cacheKey: `product-search:${search.toLowerCase()}` });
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


export function fetchManagerOrders({ accessToken, onUnauthorized, page = 1, search = "" }) {
  const query = new URLSearchParams({ page: String(page) });
  const trimmedSearch = search.trim();
  if (trimmedSearch) {
    query.set("search", trimmedSearch);
  }

  return managerRequest(`/api/admin/orders?${query.toString()}`, {
    accessToken,
    onUnauthorized,
  });
}


export function fetchManagerOrderDetail({ accessToken, onUnauthorized, orderId }) {
  return managerRequest(`/api/admin/orders/${orderId}`, {
    accessToken,
    onUnauthorized,
  });
}


export function updateManagerOrderStatus({ accessToken, onUnauthorized, orderId, status }) {
  return managerRequest(`/api/admin/orders/${orderId}/status`, {
    accessToken,
    onUnauthorized,
    method: "PATCH",
    body: { status },
  });
}


export function fetchManagerSalesSummary({ accessToken, onUnauthorized, startDate, endDate }) {
  const query = new URLSearchParams();
  if (startDate) {
    query.set("start_date", startDate);
  }
  if (endDate) {
    query.set("end_date", endDate);
  }
  const suffix = query.toString() ? `?${query.toString()}` : "";
  return managerRequest(`/api/admin/sales-summary${suffix}`, {
    accessToken,
    onUnauthorized,
  });
}


export function fetchManagerProducts({ accessToken, onUnauthorized, page = 1, search = "" }) {
  const query = new URLSearchParams({ page: String(page) });
  const trimmedSearch = search.trim();
  if (trimmedSearch) {
    query.set("search", trimmedSearch);
  }

  return managerRequest(`/api/admin/products?${query.toString()}`, {
    accessToken,
    onUnauthorized,
  });
}


export function fetchManagerProductDetail({ accessToken, onUnauthorized, productId }) {
  return managerRequest(`/api/admin/products/${productId}`, {
    accessToken,
    onUnauthorized,
  });
}


export function createManagerProduct({ accessToken, onUnauthorized, payload }) {
  return managerRequest("/api/admin/products", {
    accessToken,
    onUnauthorized,
    method: "POST",
    body: payload,
  });
}


export function updateManagerProduct({ accessToken, onUnauthorized, productId, payload }) {
  return managerRequest(`/api/admin/products/${productId}`, {
    accessToken,
    onUnauthorized,
    method: "PATCH",
    body: payload,
  });
}


export function uploadManagerProductImage({ accessToken, onUnauthorized, productId, file, isPrimary = false }) {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("isPrimary", String(isPrimary));
  return authUploadFetch(`/api/admin/products/${productId}/images`, {
    accessToken,
    onUnauthorized,
    method: "POST",
    body: formData,
  });
}


export function updateManagerProductImage({ accessToken, onUnauthorized, productId, imageId, isPrimary }) {
  return managerRequest(`/api/admin/products/${productId}/images/${imageId}`, {
    accessToken,
    onUnauthorized,
    method: "PATCH",
    body: { is_primary: isPrimary },
  });
}


export function reorderManagerProductImages({ accessToken, onUnauthorized, productId, imageIds }) {
  return managerRequest(`/api/admin/products/${productId}/images/reorder`, {
    accessToken,
    onUnauthorized,
    method: "POST",
    body: { image_ids: imageIds },
  });
}


export function deleteManagerProductImage({ accessToken, onUnauthorized, productId, imageId }) {
  return managerRequest(`/api/admin/products/${productId}/images/${imageId}`, {
    accessToken,
    onUnauthorized,
    method: "DELETE",
  });
}


export function fetchManagerPromotions({ accessToken, onUnauthorized }) {
  return managerRequest("/api/admin/promotions", {
    accessToken,
    onUnauthorized,
  });
}


export function createManagerPromotion({ accessToken, onUnauthorized, payload }) {
  return managerRequest("/api/admin/promotions", {
    accessToken,
    onUnauthorized,
    method: "POST",
    body: payload,
  });
}


export function updateManagerPromotion({ accessToken, onUnauthorized, promotionId, payload }) {
  return managerRequest(`/api/admin/promotions/${promotionId}`, {
    accessToken,
    onUnauthorized,
    method: "PATCH",
    body: payload,
  });
}


export function deleteManagerPromotion({ accessToken, onUnauthorized, promotionId }) {
  return managerRequest(`/api/admin/promotions/${promotionId}`, {
    accessToken,
    onUnauthorized,
    method: "DELETE",
  });
}


export function setManagerProductHero({ accessToken, onUnauthorized, productId }) {
  return managerRequest(`/api/admin/products/${productId}/hero`, {
    accessToken,
    onUnauthorized,
    method: "POST",
  });
}
