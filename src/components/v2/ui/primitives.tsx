import Link from "next/link";
import { ChevronRight } from "lucide-react";
import type { WikiLeadImage } from "@/lib/api/providers/wiki-image";

/** Une image distante : seule l'URL de la vignette sert ici. */
type Img = Pick<WikiLeadImage, "url">;
import type { CityRegion } from "@/data/cities";
import { ResponsiveRemoteImage } from "@/components/ui/remote-image";
import { throughSite } from "@/lib/media-proxy";

/** Classe de couleur de ligne pour une région. */
export function regionClass(region: CityRegion): string {
  return `s-r-${region}`;
}

/** Titre de section avec lien « tout voir » à droite. */
export function SectionHead({
  title,
  href,
  linkLabel,
  as: Tag = "h2",
}: {
  title: string;
  href?: string;
  linkLabel?: string;
  as?: "h2" | "h3";
}) {
  return (
    <div className="s-sh">
      <Tag className="s-h2">{title}</Tag>
      {href && linkLabel ? <Link href={href}>{linkLabel}</Link> : null}
    </div>
  );
}

/** Image de fond d'un bloc photo, ou rien si l'image manque. */
export function Backdrop({
  image,
  priority = false,
}: {
  image: WikiLeadImage | null | undefined;
  priority?: boolean;
}) {
  if (!image) return null;
  return (
    <ResponsiveRemoteImage
      url={image.url}
      largeUrl={image.largeUrl}
      alt=""
      className="object-cover"
      priority={priority}
    />
  );
}

/** Vignette carrée ou rectangulaire, chargée paresseusement. */
export function Thumb({
  image,
  className = "s-th",
  width = 84,
  height = 72,
  fill = false,
  fallback,
}: {
  image: Img | null | undefined;
  className?: string;
  width?: number;
  height?: number;
  /** La taille vient de `className` au lieu de width et height. */
  fill?: boolean;
  /** Affiché à la place de l'image quand elle manque, à la même taille. */
  fallback?: (size: {
    className: string;
    style?: React.CSSProperties;
  }) => React.ReactNode;
}) {
  const size = fill ? undefined : { width, height };
  if (!image && fallback) return fallback({ className, style: size });
  if (!image) {
    return (
      <span
        aria-hidden
        className={`${className} flex-none rounded-md bg-[var(--s-sb)]`}
        style={size}
      />
    );
  }
  return (
    // Vignette Wikimedia servie par le site ; next/image non optimisé n'apporte rien ici.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={throughSite(image.url)}
      alt=""
      loading="lazy"
      decoding="async"
      className={className}
      style={size}
    />
  );
}

/** Panneau de ville : photo, caractères, nom, bandeau de région. */
export function CitySign({
  href,
  hanzi,
  name,
  sub,
  region,
  regionLabel,
  image,
  width = 148,
}: {
  href: string;
  hanzi: string;
  name: string;
  sub?: string;
  region: CityRegion;
  regionLabel: string;
  image?: Img | null;
  width?: number;
}) {
  return (
    <Link href={href} className="s-sign" style={{ flexBasis: width }}>
      {image ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={throughSite(image.url)}
          alt=""
          loading="lazy"
          decoding="async"
        />
      ) : null}
      <div className="s-p">
        <div className="s-hz" lang="zh-Hans">
          {hanzi}
        </div>
        {name !== hanzi ? <div className="s-name">{name}</div> : null}
        {sub ? <div className="s-xs s-mut mt-0.5">{sub}</div> : null}
      </div>
      <div className={`s-band ${regionClass(region)}`}>{regionLabel}</div>
    </Link>
  );
}

/** Ligne d'événement : date en gros, titre, lieu, type, vignette. */
export function EventRow({
  href,
  day,
  weekday,
  title,
  place,
  kind,
  region,
  image,
}: {
  href: string;
  day: string;
  weekday: string;
  title: string;
  place: string;
  kind: string;
  region: CityRegion;
  image?: Img | null;
}) {
  return (
    <Link href={href} className="s-row">
      <div className="s-d">
        <b>{day}</b>
        <span>{weekday}</span>
      </div>
      <div className="s-i">
        <div className="s-t">{title}</div>
        <div className="s-m">
          <i className={`s-sq ${regionClass(region)}`} />
          <span>{place}</span>
        </div>
        <div className="s-m mt-0.5">
          <span>{kind}</span>
        </div>
      </div>
      {image !== undefined ? <Thumb image={image} /> : null}
    </Link>
  );
}

/** Carte photo avec titre posé sur un dégradé. */
export function PhotoCard({
  href,
  title,
  sub,
  image,
  height = 150,
}: {
  href: string;
  title: string;
  sub?: string;
  image: Img | null | undefined;
  height?: number;
}) {
  return (
    <Link
      href={href}
      className="s-pc bg-[var(--s-navy-fill)]"
      style={{ height }}
    >
      {image ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={throughSite(image.url)}
          alt=""
          loading="lazy"
          decoding="async"
        />
      ) : null}
      <div className="s-tx">
        <div className="s-h3 text-[17px]">{title}</div>
        {sub ? <div className="s-sm mt-0.5 opacity-85">{sub}</div> : null}
      </div>
    </Link>
  );
}

/** Ligne de lien avec chevron. */
export function LinkRow({
  href,
  children,
  aside,
}: {
  href: string;
  children: React.ReactNode;
  aside?: React.ReactNode;
}) {
  return (
    <Link href={href} className="s-lrow">
      <span className="min-w-0">{children}</span>
      <span className="flex flex-none items-center gap-2 text-[var(--s-mut)]">
        {aside}
        <ChevronRight className="size-[18px]" aria-hidden />
      </span>
    </Link>
  );
}
