// React.lazy caches a rejected import for the lifetime of the current document.
// If a deployment changed the chunk names, a fresh document can recover it.
const reloadAttemptKey = "drivepilot:route-asset-reload-attempted";

export function isRouteAssetLoadError(error: unknown): boolean {
  if (!(error instanceof Error)) return false;

  // Chromium, Firefox, Safari and Vite's CSS dependency preloader.
  return /^(?:Failed to fetch dynamically imported module|error loading dynamically imported module|Importing a module script failed|Unable to preload CSS for)(?:[:.\s]|$)/i.test(
    error.message,
  );
}

interface RecoveryEnvironment {
  online: boolean;
  getStorage: () => Pick<Storage, "getItem" | "setItem">;
  reload: () => void;
}

/** Allow just one automatic reload per tab session. If it fails, keep the
 * normal error screen and let the visitor decide whether to try again. */
export function recoverRouteAsset(
  error: unknown,
  environment: RecoveryEnvironment,
): boolean {
  if (!environment.online || !isRouteAssetLoadError(error)) return false;

  try {
    const storage = environment.getStorage();
    if (storage.getItem(reloadAttemptKey) !== null) return false;
    // Persist the guard before navigating, including when nested boundaries fail.
    storage.setItem(reloadAttemptKey, "1");
    environment.reload();
    return true;
  } catch {
    // Without a reliable guard (e.g. blocked storage), never auto-reload.
    return false;
  }
}
