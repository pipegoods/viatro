/** Elemento HTML `<install>` (Chrome/Edge 148+, origin trial) */
interface HTMLInstallElement extends HTMLElement {
  readonly invalidReason: string | null;
  installurl?: string;
  manifestid?: string;
}

interface HTMLInstallElementEventMap extends HTMLElementEventMap {
  promptaction: Event;
  promptdismiss: Event;
  validationstatuschanged: Event;
}

interface Window {
  HTMLInstallElement?: typeof HTMLInstallElement;
}

interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  readonly userChoice: Promise<{
    outcome: "accepted" | "dismissed";
    platform: string;
  }>;
  prompt(): Promise<void>;
}

interface WindowEventMap {
  beforeinstallprompt: BeforeInstallPromptEvent;
}
