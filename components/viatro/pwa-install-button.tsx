"use client";

import {
  createElement,
  useCallback,
  useEffect,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { Download, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { supportsHtmlInstallElement } from "@/lib/pwa/register-service-worker";

type PwaInstallButtonProps = {
  className?: string;
  variant?: "default" | "outline" | "secondary" | "ghost";
  size?: "default" | "sm" | "lg";
  showLabel?: boolean;
};

function FallbackInstallButton({
  className,
  variant = "outline",
  size = "sm",
  showLabel = true,
}: PwaInstallButtonProps) {
  const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(
    null
  );
  const [installing, setInstalling] = useState(false);
  const [installed, setInstalled] = useState(false);

  useEffect(() => {
    const onBeforeInstall = (event: Event) => {
      event.preventDefault();
      setDeferred(event as BeforeInstallPromptEvent);
    };

    const onInstalled = () => {
      setInstalled(true);
      setDeferred(null);
    };

    window.addEventListener("beforeinstallprompt", onBeforeInstall);
    window.addEventListener("appinstalled", onInstalled);

    if (window.matchMedia("(display-mode: standalone)").matches) {
      setInstalled(true);
    }

    return () => {
      window.removeEventListener("beforeinstallprompt", onBeforeInstall);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  const handleClick = useCallback(async () => {
    if (!deferred) return;
    setInstalling(true);
    try {
      await deferred.prompt();
      const { outcome } = await deferred.userChoice;
      if (outcome === "accepted") {
        setInstalled(true);
        setDeferred(null);
      }
    } finally {
      setInstalling(false);
    }
  }, [deferred]);

  if (installed) {
    return (
      <p className={cn("text-xs text-muted-foreground", className)}>
        App instalada
      </p>
    );
  }

  if (!deferred) {
    return null;
  }

  return (
    <Button
      type="button"
      variant={variant}
      size={size}
      className={cn("w-full", className)}
      disabled={installing}
      onClick={handleClick}
    >
      {installing ? (
        <Loader2 className="size-4 animate-spin" />
      ) : (
        <Download className="size-4" />
      )}
      {showLabel && (installing ? "Instalando…" : "Instalar app")}
    </Button>
  );
}

function NativeInstallElement({
  className,
  variant = "outline",
  size = "sm",
}: PwaInstallButtonProps) {
  const fallback = (
    <Button
      type="button"
      variant={variant}
      size={size}
      className={cn("w-full", className)}
      asChild
    >
      <span>
        <Download className="size-4" />
        Instalar app
      </span>
    </Button>
  );

  return createElement(
    "install",
    {
      className: cn(
        "inline-flex min-h-9 w-full items-center justify-center",
        className
      ),
    },
    fallback as ReactNode
  );
}

function subscribeToInstallElement() {
  return () => {};
}

export function PwaInstallButton(props: PwaInstallButtonProps) {
  const useNative = useSyncExternalStore(
    subscribeToInstallElement,
    supportsHtmlInstallElement,
    () => false
  );

  if (useNative) {
    return <NativeInstallElement {...props} />;
  }

  return <FallbackInstallButton {...props} />;
}
