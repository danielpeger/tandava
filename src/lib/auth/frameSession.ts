/**
 * A framed copy of this app (the website-embed preview, or the widget on a
 * studio's site) must not join the parent's login.
 *
 * The preview is same-origin, so a normal client reads the parent's session
 * and broadcasts SIGNED_IN. The page treats that as a new sign-in, unmounts,
 * and the new frame announces again.
 */

export function isFramedWindow(win: { self: unknown; top: unknown } | null | undefined): boolean {
  if (!win) return false;
  try {
    return win.self !== win.top;
  } catch {
    // A cross-origin parent can refuse the `top` read. This document is still framed.
    return true;
  }
}

export function supabaseAuthOptions(framed: boolean): {
  autoRefreshToken: boolean;
  persistSession: boolean;
  detectSessionInUrl: boolean;
} {
  const shared = !framed;
  return {
    autoRefreshToken: shared,
    persistSession: shared,
    detectSessionInUrl: shared,
  };
}
