import type { ActivityCategory } from "@/data/activities";
import { categoryIcon } from "@/components/activities/activity-visuals";

type Tone = "table" | "culture" | "nature" | "city";

const TONE: Record<ActivityCategory, Tone> = {
  food: "table",
  cafe: "table",
  "tea-house": "table",
  nightlife: "table",
  karaoke: "table",
  museum: "culture",
  monument: "culture",
  "historic-quarter": "culture",
  spiritual: "culture",
  zen: "culture",
  show: "culture",
  iconic: "culture",
  workshop: "culture",
  cinema: "culture",
  park: "nature",
  nature: "nature",
  hiking: "nature",
  viewpoint: "nature",
  stroll: "nature",
  cruise: "nature",
  excursion: "nature",
  "multi-day": "nature",
  "photo-spot": "nature",
  shopping: "city",
  transport: "city",
  gaming: "city",
  thrill: "nature",
};

/**
 * Vignette dessinée d'un lieu sans photo : couleur de la famille du lieu,
 * premier caractère de son nom chinois comme sur une enseigne, icône de la
 * catégorie. Purement décorative.
 */
export function ActivityTile({
  category,
  hanzi,
  className = "",
  style,
}: {
  category: ActivityCategory;
  hanzi?: string;
  className?: string;
  style?: React.CSSProperties;
}) {
  const Icon = categoryIcon[category];
  const glyph = hanzi ? Array.from(hanzi.trim())[0] : undefined;
  return (
    <span
      aria-hidden
      className={`s-tile s-tile-${TONE[category]} ${className}`}
      style={style}
    >
      {glyph ? (
        <>
          <span className="s-tile-hz" lang="zh-Hans">
            {glyph}
          </span>
          <Icon className="s-tile-ic" />
        </>
      ) : (
        <Icon className="size-7" />
      )}
    </span>
  );
}
