import Link from "next/link";

export function AppFooter() {
  return (
    <footer className="mt-8 border-t border-border pt-6 pb-2">
      <p className="text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} Viatro ·{" "}
        <Link
          href="/privacidad"
          className="underline-offset-2 hover:text-foreground hover:underline"
        >
          Privacidad
        </Link>
        {" · "}
        <Link
          href="/terminos"
          className="underline-offset-2 hover:text-foreground hover:underline"
        >
          Términos
        </Link>
      </p>
    </footer>
  );
}
