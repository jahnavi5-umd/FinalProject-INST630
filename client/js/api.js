/**
 * Data / API Client (Model layer).
 * - In full-stack mode (Vercel deployment or localhost:3000 / :5000 with Express),
 *   sends authenticated JSON requests to `/api/*` using httpOnly cookies + an
 *   in-memory/sessionStorage Bearer fallback and the CSRF `X-Requested-With` header.
 * - In standalone mode (VS Code Live Server or direct static HTML serving),
 *   routes requests to `./demoStore.js` (backed by `./data/seed.json` + localStorage)
 *   so every feature runs cleanly with zero console 404/401 network errors.
 */

import { handleDemoRequest, resetDemoData } from "./demoStore.js";

const metaUrl =
  document.querySelector('meta[name="terplink-api-url"]')?.getAttribute("content") || "";
const rawBase = String(window.TERPLINK_API_URL ?? metaUrl ?? "")
  .trim()
  .replace(/\/+$/, "");
const API_BASE = rawBase.endsWith("/api") ? rawBase.slice(0, -4) : rawBase;

function detectStandaloneMode() {
  const params = new URLSearchParams(window.location.search);
  if (params.get("mode") === "demo") return true;
  if (params.get("mode") === "api") return false;
  if (API_BASE) return false;
  const { protocol, hostname, port, pathname } = window.location;
  if (protocol === "file:") return true;
  if (pathname.endsWith(".html") || pathname.startsWith("/client/")) return true;
  const isLocal = hostname === "localhost" || hostname === "127.0.0.1" || hostname === "[::1]";
  if (isLocal && port !== "3000" && port !== "5000") return true;
  return false;
}

export const isStandaloneMode = detectStandaloneMode();
export { resetDemoData };

const TOKEN_STORAGE_KEY = "tl_session_token";
let memoryToken = null;
try {
  memoryToken = sessionStorage.getItem(TOKEN_STORAGE_KEY) || null;
} catch {
  /* sessionStorage unavailable */
}

export function setSessionToken(token) {
  memoryToken = token || null;
  try {
    if (memoryToken) {
      sessionStorage.setItem(TOKEN_STORAGE_KEY, memoryToken);
    } else {
      sessionStorage.removeItem(TOKEN_STORAGE_KEY);
    }
  } catch {
    /* ignore storage errors */
  }
}

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

async function request(method, url, body) {
  if (isStandaloneMode) {
    try {
      return await handleDemoRequest(method, url, body);
    } catch (err) {
      throw new ApiError(err?.message || "Request failed", err?.status || 400);
    }
  }

  const res = await fetch(`${API_BASE}/api${url}`, {
    method,
    credentials: API_BASE ? "include" : "same-origin",
    headers: {
      "X-Requested-With": "XMLHttpRequest",
      ...(memoryToken ? { Authorization: `Bearer ${memoryToken}` } : {}),
      ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  let data = null;
  try {
    data = await res.json();
  } catch {
    /* empty body */
  }
  if (!res.ok) {
    throw new ApiError(data?.error || `Request failed (${res.status})`, res.status);
  }
  return data;
}

export const api = {
  get: (url) => request("GET", url),
  post: (url, body = {}) => request("POST", url, body),
  put: (url, body = {}) => request("PUT", url, body),
  del: (url) => request("DELETE", url),
};
