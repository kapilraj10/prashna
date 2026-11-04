/**
 * Backend address. Set VITE_API_URL in client/.env, e.g. http://localhost:3001.
 * If it is empty, the client calls the same address it is served from (/api/...).
 */
export const API_URL = (import.meta.env.VITE_API_URL ?? "").trim().replace(/\/+$/, "");

export function apiUrl(path: string): string {
  return `${API_URL}${path}`;
}
