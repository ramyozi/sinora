import { ExternalLink } from "lucide-react";
import { Container } from "@/components/ui/container";

type Section =
  | { title: string; items: string[] }
  | { title: string; paragraphs: string[] };

export interface LegalPageProps {
  title: string;
  intro: string;
  sections: Section[];
  footnote?: string;
  links?: { href: string; label: string }[];
}

// Gabarit des pages de texte (a propos, confidentialite).
export function LegalPage({
  title,
  intro,
  sections,
  footnote,
  links,
}: LegalPageProps) {
  return (
    <Container className="py-10 sm:py-16">
      <article className="mx-auto max-w-2xl">
        <h1 className="text-foreground text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
          {title}
        </h1>
        <p className="text-muted mt-4 text-lg text-pretty">{intro}</p>

        {sections.map((section) => (
          <section key={section.title} className="mt-10">
            <h2 className="text-foreground text-xl font-semibold">
              {section.title}
            </h2>
            {"items" in section ? (
              <ul className="text-foreground marker:text-accent mt-3 list-disc space-y-2 pl-5 leading-relaxed">
                {section.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            ) : (
              section.paragraphs.map((p) => (
                <p key={p} className="text-foreground mt-3 leading-relaxed">
                  {p}
                </p>
              ))
            )}
          </section>
        ))}

        {links && links.length > 0 && (
          <div className="mt-8 flex flex-wrap gap-3">
            {links.map((link) => (
              <a
                key={link.href}
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                className="border-border text-foreground hover:border-accent/40 hover:text-accent inline-flex h-10 items-center gap-2 rounded-lg border px-4 text-sm font-medium transition-colors"
              >
                {link.label}
                <ExternalLink className="size-3.5" />
              </a>
            ))}
          </div>
        )}

        {footnote && <p className="text-muted mt-10 text-sm">{footnote}</p>}
      </article>
    </Container>
  );
}
