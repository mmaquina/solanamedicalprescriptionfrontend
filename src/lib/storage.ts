"use client";

/** Local storage helpers wrapped for SSR safety. */

const TOKEN_KEY = "access_token";

// PUBLIC_INTERFACE
export function setToken(token: string) {
  /** Save JWT access token to localStorage. */
  if (typeof window === "undefined") return;
  localStorage.setItem(TOKEN_KEY, token);
}

// PUBLIC_INTERFACE
export function getToken(): string | null {
  /** Get JWT token from localStorage. */
  if (typeof window === "undefined") return null;
  return localStorage.getItem(TOKEN_KEY);
}

// PUBLIC_INTERFACE
export function clearToken() {
  /** Remove JWT token. */
  if (typeof window === "undefined") return;
  localStorage.removeItem(TOKEN_KEY);
}
