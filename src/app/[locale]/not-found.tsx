"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Container } from "@/components/ui/container";

const TEXT = {
  fr: {
    title: "Page introuvable",
    body: "Cette adresse ne mène nulle part. Revenez à l'accueil pour préparer votre voyage.",
    home: "Retour à l'accueil",
  },
  en: {
    title: "Page not found",
    body: "This address leads nowhere. Head back home to plan your trip.",
    home: "Back to home",
  },
  zh: {
    title: "页面不存在",
    body: "这个地址找不到页面。返回首页继续规划行程。",
    home: "返回首页",
  },
} as const;

// Page 404 affichée pour toute route inconnue sous une langue. Elle ne reçoit
// pas les paramètres de la route : la langue est lue dans l'adresse.
export default function NotFound() {
  const segment = usePathname()?.split("/")[1];
  const locale = segment === "en" || segment === "zh" ? segment : "fr";
  const t = TEXT[locale];
  return (
    <Container className="flex min-h-[60vh] flex-col items-center justify-center text-center">
      <span className="text-accent font-mono text-sm">404</span>
      <h1 className="text-foreground mt-3 text-3xl font-semibold tracking-tight">
        {t.title}
      </h1>
      <p className="text-muted mt-2 max-w-sm">{t.body}</p>
      <Link
        href={`/${locale}`}
        className="bg-accent text-accent-foreground hover:bg-accent/90 mt-6 inline-flex items-center rounded-full px-5 py-2.5 text-sm font-semibold transition-colors"
      >
        {t.home}
      </Link>
    </Container>
  );
}
