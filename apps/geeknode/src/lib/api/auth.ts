/**
 * Client-side password gate.
 *
 * The site is publicly reachable, but every /api/* call requires a shared
 * password sent as `x-gn-password`. The password is held in localStorage
 * after a one-time login on /login. On any 401 from the API, the password
 * is cleared and the caller should redirect to /login.
 *
 * No security claims beyond "casual abuse stopper" — anyone with the
 * password can drain credits. Backstop: Anthropic spending cap.
 */

const STORAGE_KEY = "gn_password";
export const AUTH_HEADER = "x-gn-password";

export function getPassword(): string | null {
  try {
    return window.localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

export function setPassword(p: string): void {
  window.localStorage.setItem(STORAGE_KEY, p);
}

export function clearPassword(): void {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    /* no-op */
  }
}

export function hasPassword(): boolean {
  return Boolean(getPassword());
}

/** Wraps fetch to attach `x-gn-password` and surface 401s for redirect. */
export async function authedFetch(
  input: RequestInfo,
  init: RequestInit = {}
): Promise<Response> {
  const password = getPassword();
  const headers = new Headers(init.headers);
  if (password) headers.set(AUTH_HEADER, password);
  const res = await fetch(input, { ...init, headers });
  if (res.status === 401) {
    clearPassword();
    if (typeof window !== "undefined" && window.location.pathname !== "/login") {
      window.location.assign("/login");
    }
  }
  return res;
}
