const LOOPBACK_HOSTS = new Set([
  "localhost",
  "127.0.0.1",
  "0.0.0.0",
  "::1",
  "[::1]",
]);

/**
 * Returns a browser-safe API URL, suppressing loopback or insecure HTTP targets
 * when the site is accessed from a public or HTTPS origin so browsers do not
 * trigger Local Network Access prompts or Mixed Content errors.
 */
export function resolveClientApiUrl(rawUrl?: string): string | null {
  const trimmed = rawUrl?.trim();
  if (!trimmed) return null;

  if (typeof window === "undefined") return trimmed;

  try {
    const target = new URL(trimmed, window.location.origin);
    const currentHost = window.location.hostname.toLowerCase();
    const targetHost = target.hostname.toLowerCase();

    const isLocalOrigin = LOOPBACK_HOSTS.has(currentHost);
    const isLocalTarget =
      LOOPBACK_HOSTS.has(targetHost) || targetHost.endsWith(".local");

    if (!isLocalOrigin && isLocalTarget) {
      return null;
    }

    if (window.location.protocol === "https:" && target.protocol === "http:") {
      return null;
    }

    return trimmed;
  } catch {
    return null;
  }
}

/**
 * Checks whether the current user has admin permissions via preview flag or auth endpoint.
 */
export async function checkAdminSession(): Promise<boolean> {
  if (process.env.NEXT_PUBLIC_ADMIN_PREVIEW === "true") {
    return true;
  }

  const authMeUrl = resolveClientApiUrl(process.env.NEXT_PUBLIC_AUTH_ME_URL);
  if (!authMeUrl) return false;

  try {
    const response = await fetch(authMeUrl, { credentials: "include" });
    if (!response.ok) return false;
    const session = (await response.json()) as {
      role?: string;
      isAdmin?: boolean;
      user?: { role?: string };
    };
    return (
      session.isAdmin === true ||
      session.role === "admin" ||
      session.user?.role === "admin"
    );
  } catch {
    return false;
  }
}

