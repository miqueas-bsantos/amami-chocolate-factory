import { API_BASE } from "../api";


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
  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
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
}


export function fetchAdminIdentity(accessToken, onUnauthorized) {
  return authFetch("/api/admin/me", {
    accessToken,
    onUnauthorized,
  });
}