import { ArrowRight } from "lucide-react";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { localizedPath } from "@/lib/navigation";
import { Container } from "@/components/ui/container";
import { ButtonLink } from "@/components/ui/button";

// Bandeau d'appel à l'action en fin de page.
export function CtaBand({
  locale,
  dict,
}: {
  locale: Locale;
  dict: Dictionary;
}) {
  return (
    <section id="cta" className="scroll-mt-20 py-20 sm:py-24">
      <Container>
        <div className="rounded-card border-border bg-foreground relative overflow-hidden border px-6 py-16 text-center">
          <div
            aria-hidden
            className="bg-accent/30 pointer-events-none absolute -top-16 -right-16 size-64 rounded-full blur-3xl"
          />
          <div className="relative">
            <h2 className="text-background text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
              {dict.cta.title}
            </h2>
            <p className="text-background/70 mx-auto mt-3 max-w-md text-pretty">
              {dict.cta.subtitle}
            </p>
            <div className="mt-8 flex justify-center">
              <ButtonLink
                href={`${localizedPath("/route-planner", locale)}?mode=base`}
                size="lg"
              >
                {dict.cta.button}
                <ArrowRight className="size-4" />
              </ButtonLink>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
