import {
  RemoteImage,
  ResponsiveRemoteImage,
} from "@/components/ui/remote-image";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowLeft,
  BookOpen,
  ExternalLink,
  Clock,
  Compass,
  Heart,
  Lightbulb,
  MapPin,
  ScrollText,
  Sparkle,
  Sparkles,
  Star,
  Sunrise,
  Ticket,
  Train,
  Users,
  Wallet,
  Wind,
} from "lucide-react";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import type { Activity } from "@/data/activities";
import { categoryMeta, groupGradient } from "@/data/activities/tags";
import type { WikiLeadImage } from "@/lib/api/providers/wiki-image";
import { localizedPath } from "@/lib/navigation";
import { MapNavigationMenu } from "@/components/ui/map-navigation-menu";
import { categoryIcon, formatDuration } from "./activity-visuals";
import { ActivityCard } from "./activity-card";
import { Thumb } from "@/components/v2/ui/primitives";
import { ActivityTile } from "@/components/v2/activities/activity-tile";

interface RelatedEntry {
  activity: Activity;
  image: WikiLeadImage | null;
  cityName: string;
  score: number;
}

interface Props {
  activity: Activity;
  cover: WikiLeadImage | null;
  gallery: WikiLeadImage[];
  cityName: string;
  score: number;
  related: RelatedEntry[];
  locale: Locale;
  dict: Dictionary;
  /** Sans retour, en-tête ni faits clés : la bêta 2.0 affiche les siens. */
  bodyOnly?: boolean;
}

// Page de detail immersive d'une activite : hero, faits cles, sections
// editoriales chaleureuses, infos pratiques, avis et activites liees.
export function ActivityDetail({
  activity,
  cover,
  gallery,
  cityName,
  score,
  related,
  locale,
  dict,
  bodyOnly = false,
}: Props) {
  const a = dict.activities;
  const d = a.detail;
  const meta = categoryMeta[activity.category];
  const Icon = categoryIcon[activity.category];
  const gradient = groupGradient[meta.group];
  const im = activity.immersion;
  const v = activity.voyage;
  const o = activity.osm;
  // Infos pratiques : la fiche Wikivoyage d'abord, sinon OpenStreetMap.
  const hours = v?.hours ?? o?.hours;
  const address = v?.address ?? o?.address;
  const website = v?.website ?? o?.website;

  const duration = formatDuration(
    activity.duration.minMinutes,
    activity.duration.maxMinutes,
    a.durationFormat.hShort,
    a.durationFormat.minShort,
  );
  const bestTime = activity.bestTime.map((m) => a.dayMoments[m]).join(" · ");
  const seasons = activity.recommendedSeasons
    .map((s) => a.seasons[s])
    .join(" · ");
  const plannerHref = `${localizedPath("/route-planner", locale)}?cities=${activity.citySlug}`;

  return (
    <div className="space-y-8">
      {!bodyOnly && (
        <>
          {/* Retour. */}
          <Link
            href={localizedPath("/activites", locale)}
            className="text-muted hover:text-foreground inline-flex items-center gap-1.5 text-sm transition-colors"
          >
            <ArrowLeft className="size-4" />
            {d.backToList}
          </Link>

          {/* Hero. */}
          <header
            className={`rounded-card relative overflow-hidden bg-gradient-to-br ${gradient}`}
          >
            <div className="relative aspect-[21/9] min-h-[240px]">
              {cover ? (
                <ResponsiveRemoteImage
                  url={cover.url}
                  largeUrl={cover.largeUrl}
                  alt={activity.title[locale]}
                  priority
                  className="object-cover"
                />
              ) : (
                <div
                  className="text-foreground/30 absolute inset-0 grid place-items-center"
                  aria-hidden
                >
                  <Icon className="size-20" />
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />
              {cover && activity.coverIsIllustration ? (
                <span className="bg-background/85 text-foreground absolute top-3 right-3 rounded-full px-3 py-1 text-xs font-medium backdrop-blur">
                  {a.illustrationNote}
                </span>
              ) : null}

              <div className="absolute inset-x-0 bottom-0 p-5 sm:p-7">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="bg-background/90 text-foreground inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium backdrop-blur">
                    <span aria-hidden>{meta.emoji}</span>
                    {a.categories[activity.category]}
                  </span>
                  <span className="bg-accent text-accent-foreground inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold">
                    <Sparkle className="size-3" />
                    {score}
                    <span className="font-normal opacity-80">
                      / {d.scoreOutOf}
                    </span>
                  </span>
                </div>
                <h1 className="mt-2 text-2xl font-semibold tracking-tight text-balance text-white sm:text-4xl">
                  {activity.title[locale]}
                </h1>
                <div className="mt-1.5 flex flex-wrap items-center gap-3 text-sm text-white/85">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="size-4" />
                    {activity.district[locale] === cityName
                      ? cityName
                      : `${activity.district[locale]}, ${cityName}`}
                  </span>
                  {activity.reviewCount > 0 && (
                    <span className="inline-flex items-center gap-1">
                      <Star className="size-4 fill-amber-400 text-amber-400" />
                      {activity.rating.toFixed(1)} ({activity.reviewCount})
                    </span>
                  )}
                </div>
              </div>
            </div>
          </header>
        </>
      )}

      {/* Badges immersifs. */}
      {activity.badges.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {activity.badges.map((badge) => (
            <span
              key={badge}
              className="bg-accent/10 text-accent rounded-full px-3 py-1 text-xs font-semibold"
            >
              {a.badges[badge]}
            </span>
          ))}
        </div>
      )}

      {/* Faits cles. */}
      {!bodyOnly && (
        <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Fact icon={Clock} label={d.durationLabel} value={duration} />
          <Fact
            icon={Wallet}
            label={d.budgetLabel}
            value={a.budgets[activity.budget]}
          />
          <Fact
            icon={Compass}
            label={d.difficultyLabel}
            value={a.difficulties[activity.difficulty]}
          />
          <Fact
            icon={Users}
            label={d.crowdLabel}
            value={a.crowds[activity.crowd]}
          />
        </section>
      )}

      {/* Resume + description longue. */}
      <section className="space-y-3">
        <p className="text-foreground text-lg text-pretty">
          {activity.summary[locale]}
        </p>
        {activity.longDescription &&
          (locale !== "en" &&
          activity.longDescription[locale] === activity.longDescription.en ? (
            // Pas de texte dans cette langue : le texte anglais, signalé.
            <div>
              <p lang="en" className="text-muted leading-relaxed text-pretty">
                {activity.longDescription.en}
              </p>
              {d.descriptionInEnglish && (
                <p className="text-muted mt-1 text-xs">
                  {d.descriptionInEnglish}
                </p>
              )}
            </div>
          ) : (
            <p className="text-muted leading-relaxed text-pretty">
              {activity.longDescription[locale]}
            </p>
          ))}
      </section>

      {/* Fiche Wikivoyage : texte d'origine (anglais), avec sa source et sa
          licence CC BY-SA comme l'exige celle-ci. */}
      {v?.text && (
        <section className="rounded-card border-border bg-surface border p-5">
          <h2 className="text-foreground flex items-center gap-2 text-lg font-semibold">
            <BookOpen className="text-accent size-5" />
            {d.voyageTitle}
          </h2>
          {d.voyageInEnglish && (
            <p className="text-muted mt-1 text-xs">{d.voyageInEnglish}</p>
          )}
          <p
            lang="en"
            className="text-foreground mt-3 leading-relaxed text-pretty"
          >
            {v.text}
          </p>
          <p className="text-muted mt-3 text-xs">
            {d.voyageCredit}{" "}
            <a
              href={v.url}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-foreground underline"
            >
              Wikivoyage
            </a>
            ,{" "}
            <a
              href="https://creativecommons.org/licenses/by-sa/4.0/deed.fr"
              target="_blank"
              rel="noopener noreferrer license"
              className="hover:text-foreground underline"
            >
              CC BY-SA 4.0
            </a>
          </p>
        </section>
      )}

      {/* Pourquoi y aller : section editoriale, absente du tier generated. */}
      {im && im.whyGo.length > 0 && (
        <section className="rounded-card border-border bg-surface border p-5">
          <h2 className="text-foreground flex items-center gap-2 text-lg font-semibold">
            <Sparkles className="text-accent size-5" />
            {d.whyGo}
          </h2>
          <ul className="mt-3 grid gap-2 sm:grid-cols-2">
            {im.whyGo.map((reason, i) => (
              <li
                key={i}
                className="bg-background text-foreground flex gap-2 rounded-lg p-3 text-sm"
              >
                <Sparkle className="text-accent mt-0.5 size-4 shrink-0" />
                {reason[locale]}
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Sections immersives + infos pratiques. */}
      <div className="grid gap-6 lg:grid-cols-[1fr_20rem]">
        <div className="space-y-4">
          {im?.ambiance && (
            <Editorial icon={Wind} title={d.ambiance}>
              {im.ambiance[locale]}
            </Editorial>
          )}
          {im?.idealMoment && (
            <Editorial icon={Sunrise} title={d.idealMoment}>
              {im.idealMoment[locale]}
            </Editorial>
          )}
          {im?.localTip && (
            <Editorial icon={Lightbulb} title={d.localTip} tone="accent">
              {im.localTip[locale]}
            </Editorial>
          )}
          {im?.perfectFor && im.perfectFor.length > 0 && (
            <div className="rounded-card border-border bg-surface border p-4">
              <h3 className="text-foreground flex items-center gap-2 text-sm font-semibold">
                <Heart className="text-accent size-4" />
                {d.perfectFor}
              </h3>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {im.perfectFor.map((p, i) => (
                  <span
                    key={i}
                    className="bg-surface-muted text-foreground rounded-full px-2.5 py-1 text-xs"
                  >
                    {p[locale]}
                  </span>
                ))}
              </div>
            </div>
          )}
          {im?.avoid && im.avoid.length > 0 && (
            <div className="rounded-card border border-amber-500/30 bg-amber-500/5 p-4">
              <h3 className="text-foreground flex items-center gap-2 text-sm font-semibold">
                <AlertTriangle className="size-4 text-amber-800 dark:text-amber-400" />
                {d.avoid}
              </h3>
              <ul className="mt-2 space-y-1.5">
                {im.avoid.map((item, i) => (
                  <li key={i} className="text-muted text-sm">
                    {item[locale]}
                  </li>
                ))}
              </ul>
            </div>
          )}
          {/* Note de provenance pour le tier generated : transparence sur
              l'origine ouverte de la fiche. */}
          {activity.source === "generated" && (
            <p className="rounded-card border-border bg-surface-muted text-muted border p-3 text-xs">
              {o ? (
                <>
                  {d.osmNote}{" "}
                  <a
                    href={o.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-foreground underline"
                  >
                    © {d.osmCredit}
                  </a>{" "}
                  (ODbL)
                </>
              ) : activity.slug.startsWith("wv-") ? (
                d.voyageNote
              ) : (
                d.generatedNote
              )}
            </p>
          )}
        </div>

        {/* Infos pratiques. */}
        <aside className="rounded-card border-border bg-surface space-y-3 border p-4">
          <h2 className="text-muted text-sm font-semibold tracking-wide uppercase">
            {d.practical}
          </h2>
          {(activity.openingHours || hours) && (
            <Practical icon={Ticket} label={d.openingHours}>
              {activity.openingHours?.[locale] ?? (
                <span lang="en">{hours}</span>
              )}
            </Practical>
          )}
          {(activity.pricing || v?.price) && (
            <Practical icon={Wallet} label={d.pricing}>
              {activity.pricing?.[locale] ?? <span lang="en">{v?.price}</span>}
            </Practical>
          )}
          {(activity.transportTips || v?.directions) && (
            <Practical icon={Train} label={d.transport}>
              {activity.transportTips?.[locale] ?? (
                <span lang="en">{v?.directions}</span>
              )}
            </Practical>
          )}
          {address && (
            <Practical icon={MapPin} label={d.address}>
              <span lang="en">{address}</span>
            </Practical>
          )}
          {website && (
            <Practical icon={ExternalLink} label={d.website}>
              <a
                href={website}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-foreground break-all underline"
              >
                {website.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "")}
              </a>
            </Practical>
          )}
          <Practical icon={Sunrise} label={d.bestTime}>
            {bestTime}
          </Practical>
          <Practical icon={Compass} label={d.seasons}>
            {seasons}
          </Practical>
          <Practical icon={Users} label={d.setting}>
            {a.settings[activity.setting]} ·{" "}
            {a.touristLevels[activity.touristLevel]}
          </Practical>
          {activity.accessibility?.notes && (
            <Practical icon={Heart} label={d.accessibility}>
              {activity.accessibility.notes[locale]}
            </Practical>
          )}
          <div className="border-border space-y-2 border-t pt-3">
            <MapNavigationMenu
              place={{
                name: activity.title[locale],
                city: cityName,
                lat: activity.coordinates.lat,
                lng: activity.coordinates.lng,
              }}
              buttonLabel={dict.maps.button}
              title={dict.maps.title}
              chinaHint={dict.maps.chinaHint}
            />
            <Link
              href={plannerHref}
              className="bg-accent text-accent-foreground hover:bg-accent/90 flex w-full items-center justify-center gap-2 rounded-lg px-3 py-2.5 text-sm font-semibold transition-colors"
            >
              <Compass className="size-4" />
              {d.planTrip}
            </Link>
          </div>
        </aside>
      </div>

      {/* Etiquette + avertissements. */}
      {(activity.localEtiquette || activity.warnings) && (
        <section className="grid gap-3 sm:grid-cols-2">
          {activity.localEtiquette && activity.localEtiquette.length > 0 && (
            <div className="rounded-card border-border bg-surface border p-4">
              <h3 className="text-foreground flex items-center gap-2 text-sm font-semibold">
                <ScrollText className="text-accent size-4" />
                {d.etiquette}
              </h3>
              <ul className="mt-2 space-y-1.5">
                {activity.localEtiquette.map((item, i) => (
                  <li key={i} className="text-muted text-sm">
                    {item[locale]}
                  </li>
                ))}
              </ul>
            </div>
          )}
          {activity.warnings && activity.warnings.length > 0 && (
            <div className="rounded-card border border-amber-500/30 bg-amber-500/5 p-4">
              <h3 className="text-foreground flex items-center gap-2 text-sm font-semibold">
                <AlertTriangle className="size-4 text-amber-800 dark:text-amber-400" />
                {d.warnings}
              </h3>
              <ul className="mt-2 space-y-1.5">
                {activity.warnings.map((item, i) => (
                  <li key={i} className="text-muted text-sm">
                    {item[locale]}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>
      )}

      {/* Avis. */}
      {activity.reviews && activity.reviews.length > 0 && (
        <section>
          <h2 className="text-foreground text-lg font-semibold">{d.reviews}</h2>
          <div className="mt-3 space-y-3">
            {activity.reviews.map((review) => (
              <article
                key={review.id}
                className="rounded-card border-border bg-surface border p-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-foreground text-sm font-semibold">
                    {review.author}
                  </span>
                  <span className="inline-flex items-center gap-1 text-sm">
                    <Star className="size-4 fill-amber-400 text-amber-400" />
                    {review.rating}
                  </span>
                </div>
                <p className="text-accent mt-1 text-sm font-medium">
                  {review.highlight[locale]}
                </p>
                <p className="text-muted mt-1 text-sm">{review.body[locale]}</p>
                {review.crowdInsight && (
                  <p className="text-muted mt-2 flex gap-1.5 text-xs">
                    <Users className="text-accent size-3.5 shrink-0" />
                    {review.crowdInsight[locale]}
                  </p>
                )}
                {review.localTip && (
                  <p className="text-muted mt-1 flex gap-1.5 text-xs">
                    <Lightbulb className="text-accent size-3.5 shrink-0" />
                    {review.localTip[locale]}
                  </p>
                )}
              </article>
            ))}
          </div>
        </section>
      )}

      {/* Galerie. */}
      {gallery.length > 0 && (
        <section>
          <h2 className="text-foreground text-lg font-semibold">{d.gallery}</h2>
          <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {gallery.map((img, i) => (
              <div
                key={i}
                className="rounded-card bg-surface-muted relative aspect-[4/3] overflow-hidden"
              >
                <RemoteImage
                  src={img.url}
                  alt={`${activity.title[locale]} ${i + 1}`}
                  fill
                  sizes="(max-width: 640px) 50vw, 33vw"
                  className="object-cover"
                />
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Activites liees. */}
      {related.length > 0 && (
        <section>
          <h2 className="text-foreground text-lg font-semibold">{d.related}</h2>
          {bodyOnly ? (
            // Bêta 2.0 : mêmes lignes que la liste des lieux.
            <ul className="mt-3 grid gap-3 lg:grid-cols-3">
              {related.map(({ activity: r, image, cityName: city }) => (
                <li key={r.slug} className="s-card">
                  <Link
                    href={localizedPath(`/activites/${r.slug}`, locale)}
                    className="s-row"
                  >
                    <Thumb
                      image={image}
                      width={76}
                      height={76}
                      caption={
                        r.coverIsIllustration ? a.illustration : undefined
                      }
                      fallback={(p) => (
                        <ActivityTile
                          category={r.category}
                          hanzi={r.title.zh}
                          {...p}
                        />
                      )}
                    />
                    <div className="s-i">
                      <div className="s-m">{a.categories[r.category]}</div>
                      <div className="s-t mt-0.5">{r.title[locale]}</div>
                      <div className="s-m">{city}</div>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <div className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((entry) => (
                <ActivityCard
                  key={entry.activity.slug}
                  activity={entry.activity}
                  image={entry.image}
                  cityName={entry.cityName}
                  locale={locale}
                  dict={dict}
                  score={entry.score}
                />
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
}

// Carte "fait cle" compacte du bandeau sous le hero.
function Fact({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof Clock;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-card border-border bg-surface border p-3">
      <div className="text-muted flex items-center gap-1.5 text-xs tracking-wide uppercase">
        <Icon className="size-3.5" />
        {label}
      </div>
      <div className="text-foreground mt-1 text-sm font-semibold">{value}</div>
    </div>
  );
}

// Section editoriale chaleureuse (ambiance, moment ideal, conseil local).
function Editorial({
  icon: Icon,
  title,
  tone = "default",
  children,
}: {
  icon: typeof Clock;
  title: string;
  tone?: "default" | "accent";
  children: React.ReactNode;
}) {
  return (
    <div
      className={`rounded-card border p-4 ${
        tone === "accent"
          ? "border-accent/30 bg-accent/5"
          : "border-border bg-surface"
      }`}
    >
      <h3 className="text-foreground flex items-center gap-2 text-sm font-semibold">
        <Icon className="text-accent size-4" />
        {title}
      </h3>
      <p className="text-muted mt-1.5 text-sm leading-relaxed">{children}</p>
    </div>
  );
}

// Ligne d'info pratique de la barre laterale.
function Practical({
  icon: Icon,
  label,
  children,
}: {
  icon: typeof Clock;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="border-border border-t pt-2.5 first-of-type:border-t-0 first-of-type:pt-0">
      <div className="text-muted flex items-center gap-1.5 text-xs font-medium tracking-wide uppercase">
        <Icon className="size-3.5" />
        {label}
      </div>
      <p className="text-foreground mt-0.5 text-sm">{children}</p>
    </div>
  );
}
