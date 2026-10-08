/** Discard records persisted by older versions of the portal. */
export function clearPrivateBrowserCache() {
  if (typeof window === "undefined") return;
  try {
    for (const key of ["rh_enactus_members", "rh_enactus_pops", "rh_enactus_repo_docs", "rh_auth", "rh_user_name", "rh_user_email", "rh_user_role"]) {
      localStorage.removeItem(key);
    }
  } catch { /* Storage may be unavailable; public rendering never reads it. */ }
}
