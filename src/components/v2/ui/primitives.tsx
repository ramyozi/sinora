import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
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
  whole = false,
}: {
  image: WikiLeadImage | null | undefined;
  priority?: boolean;
  /** Photo entière sur fond flouté d'elle-même, au lieu d'être recadrée. */
  whole?: boolean;
}) {
  if (!image) return null;
  if (whole)
    return (
      <>
        <ResponsiveRemoteImage
          url={image.url}
          alt=""
          className="s-whole-blur object-cover"
        />
        <ResponsiveRemoteImage
          url={image.url}
          largeUrl={image.largeUrl}
          alt=""
          className="object-contain"
          priority={priority}
        />
      </>
    );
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

/**
 * En-tête des pages de détail : la photo entière (jamais recadrée), sur un
 * fond flouté de la même photo pour les formats étroits, puis le titre dans
 * un bandeau marine.
 */
export function PhotoHero({
  image,
  back,
  watermark,
  caption,
  credit,
  children,
}: {
  image: WikiLeadImage | null | undefined;
  back: { href: string; label: string };
  /** Mention sous la photo, pour une photo d'illustration. */
  caption?: string;
  /** Auteur et licence de la photo, avec le lien vers sa page. */
  credit?: { text: string; href: string };
  watermark?: React.ReactNode;
  children: React.ReactNode;
}) {
  const backLink = (
    <Link
      href={back.href}
      className="s-ib s-backpill absolute top-2 left-2 z-10 pr-3 text-white! lg:top-4 lg:left-6"
    >
      <ChevronLeft className="size-5" aria-hidden />
      {back.label}
    </Link>
  );
  return (
    <section className="s-gnavy relative">
      {image ? (
        <div className="s-whole">
          <ResponsiveRemoteImage
            url={image.url}
            alt=""
            className="s-whole-blur object-cover"
          />
          <ResponsiveRemoteImage
            url={image.url}
            largeUrl={image.largeUrl}
            alt=""
            className="s-whole-img"
            fill={false}
            priority
          />
          {backLink}
          {caption || credit ? (
            <div className="s-notes">
              {caption ? <span className="s-note">{caption}</span> : null}
              {credit ? (
                <a
                  href={credit.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="s-credit"
                >
                  {credit.text}
                </a>
              ) : null}
            </div>
          ) : null}
        </div>
      ) : (
        backLink
      )}
      <div
        className={`s-wrap relative w-full overflow-hidden pb-5 lg:pb-8 ${image ? "pt-4 lg:pt-6" : "pt-16 lg:pt-20"}`}
      >
        {watermark}
        {children}
      </div>
    </section>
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
  caption,
}: {
  image: Img | null | undefined;
  className?: string;
  width?: number;
  height?: number;
  /** La taille vient de `className` au lieu de width et height. */
  fill?: boolean;
  /** Affiché à la place de l'image quand elle manque, à la même taille. */
  /** Petite mention posée sur la photo (« Illustration »). */
  caption?: string;
  fallback?: (size: {
    className: string;
    style?: React.CSSProperties;
  }) => React.ReactNode;
}) {
  const size = fill ? undefined : { width, height };
  if (!image && fallback) return fallback({ className, style: size });
  if (image && fallback) {
    // La vignette dessinée reste dessous : si la photo ne se charge pas, on
    // la voit au lieu d'un trou.
    return (
      <span
        className={`${className} relative block flex-none overflow-hidden rounded-md`}
        style={size}
      >
        {fallback({ className: "absolute inset-0 h-full w-full" })}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={throughSite(image.url)}
          alt=""
          loading="lazy"
          decoding="async"
          className="absolute inset-0 h-full w-full object-cover"
        />
        {caption ? <span className="s-illu">{caption}</span> : null}
      </span>
    );
  }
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

/** Tuile de grille : photo en 4/3, titre sur deux lignes, détails dessous. */
export function Tile({
  href,
  image,
  title,
  titleLang,
  sub,
  meta,
  region,
  tag,
  caption,
  fallback,
}: {
  href: string;
  image: Img | null | undefined;
  title: React.ReactNode;
  titleLang?: string;
  sub?: React.ReactNode;
  meta?: string;
  region?: CityRegion;
  /** Pastille posée sur la photo, en haut à gauche (une date). */
  tag?: string;
  caption?: string;
  fallback?: (size: { className: string }) => React.ReactNode;
}) {
  return (
    <Link href={href} className="s-vtile">
      <span className="s-ph">
        {image ? (
          <span className="absolute inset-0 block">
            <Thumb
              image={image}
              fill
              className="block h-full w-full rounded-none! object-cover"
              caption={caption}
              fallback={fallback}
            />
          </span>
        ) : fallback ? (
          fallback({ className: "absolute inset-0 h-full w-full" })
        ) : null}
        {tag ? <span className="s-tag">{tag}</span> : null}
      </span>
      <span className="s-tb">
        <span className="s-t" lang={titleLang}>
          {title}
        </span>
        {sub ? <span className="s-m">{sub}</span> : null}
        {meta ? (
          <span className="s-m">
            {region ? <i className={`s-sq ${regionClass(region)}`} /> : null}
            <span>{meta}</span>
          </span>
        ) : null}
      </span>
    </Link>
  );
}

/** Ligne compacte, sans image : repère, titre, précision à droite. */
export function CompactRow({
  href,
  lead,
  title,
  aside,
  region,
}: {
  href: string;
  lead?: React.ReactNode;
  title: React.ReactNode;
  aside?: string;
  region?: CityRegion;
}) {
  return (
    <Link href={href} className="s-crow">
      {lead !== undefined ? <span className="s-c1">{lead}</span> : null}
      <span className="s-c2">{title}</span>
      {aside ? (
        <span className="s-c3">
          {region ? <i className={`s-sq ${regionClass(region)}`} /> : null}
          <span className="truncate">{aside}</span>
        </span>
      ) : null}
    </Link>
  );
}
