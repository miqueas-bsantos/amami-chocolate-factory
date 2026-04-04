const API_BASE = import.meta.env.VITE_API_BASE ?? "http://127.0.0.1:8000";

import { trackApiRequest } from "../loading/requestActivity";


async function parseJson(response) {
  const text = await response.text();
  if (!text) {
    return null;
  }

  try {
    return JSON.parse(text);
  } catch {
    return { detail: text };
  }
}


export async function authFetch(path, { accessToken, onUnauthorized, ...options } = {}) {
  return trackApiRequest(async () => {
    const response = await fetch(`${API_BASE}${path}`, {
      ...options,
      headers: {
        ...(options.body instanceof FormData ? {} : { "Content-Type": "application/json" }),
        ...(options.headers ?? {}),
        ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
      },
    });

    const data = await parseJson(response);
    if (response.status === 401 || response.status === 403) {
      onUnauthorized?.(response, data);
    }

    if (!response.ok) {
      throw new Error(data?.detail ?? "Admin request failed.");
    }

    return data;
  });
}


export function fetchAdminIdentity(accessToken, onUnauthorized) {
  return authFetch("/api/admin/me", {
    accessToken,
    onUnauthorized,
  });
}


export function authUploadFetch(path, { accessToken, onUnauthorized, body, ...options } = {}) {
  return authFetch(path, {
    ...options,
    accessToken,
    onUnauthorized,
    body,
    headers: {
      ...(options.headers ?? {}),
    },
  });
}