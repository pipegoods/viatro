export function registerServiceWorker(): void {
  if (typeof window === "undefined" || !("serviceWorker" in navigator)) {
    return;
  }

  window.addEventListener("load", () => {
    navigator.serviceWorker.register("/sw.js").catch((error) => {
      console.warn(
        "[Viatro PWA] No se pudo registrar el service worker",
        error
      );
    });
  });
}

export function supportsHtmlInstallElement(): boolean {
  return typeof window !== "undefined" && "HTMLInstallElement" in window;
}
