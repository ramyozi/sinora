// Repartition d'un voyage en jours : quelle ville chaque jour, et quels jours
// sont des jours de trajet. Fonctions pures, sans dependance au store ni a
// l'UI, pour rester testables et reutilisables (page voyage, export .ics).

/** Duree maximale d'un voyage, en jours : au-dela, le programme n'est pas genere. */
export const MAX_TRIP_DAYS = 90;

export interface PlanStop {
  citySlug: string;
  /** Sejour conseille [min, max] en jours (City.recommendedStay). */
  stay: [number, number];
}

export interface PlannedDay {
  /** Position dans le voyage, a partir de 0. */
  index: number;
  /** Date ISO yyyy-mm-dd. */
  date: string;
  citySlug: string;
  /** Ville quittee ce jour-la si c'est un jour de trajet, sinon null. */
  travelFrom: string | null;
  /** Vrai pour le dernier jour d'un voyage en boucle (retour au point de depart). */
  isReturn: boolean;
}

export interface DayPlanResult {
  days: PlannedDay[];
  /** Nombre de jours alloues par etape, dans l'ordre des etapes. */
  allocation: { citySlug: string; days: number; isReturn: boolean }[];
  /** Etapes qui ne tiennent pas dans la duree (plus de villes que de jours). */
  unplaced: string[];
  /** Vrai si la duree depasse MAX_TRIP_DAYS. */
  tooLong: boolean;
}

/**
 * Nettoie l'ordre des villes : retire les doublons consecutifs et detecte le
 * mode boucle (derniere ville = premiere ville).
 */
export function normalizeStops(cities: string[]): {
  stops: string[];
  loop: boolean;
} {
  const compact = cities.filter((c, i) => c && c !== cities[i - 1]);
  const loop = compact.length > 2 && compact[0] === compact[compact.length - 1];
  return { stops: loop ? compact.slice(0, -1) : compact, loop };
}

/**
 * Distribue `totalDays` jours entre les etapes, proportionnellement au milieu
 * de leur sejour conseille, avec au moins 1 jour par etape. Si les etapes
 * sont plus nombreuses que les jours, les dernieres ne recoivent rien.
 */
export function allocateStayDays(
  stays: [number, number][],
  totalDays: number,
): number[] {
  const n = stays.length;
  if (n === 0 || totalDays <= 0) return stays.map(() => 0);
  if (totalDays < n) {
    return stays.map((_, i) => (i < totalDays ? 1 : 0));
  }

  const targets = stays.map(([min, max]) => Math.max(1, (min + max) / 2));
  const scale = totalDays / targets.reduce((s, t) => s + t, 0);
  const wanted = targets.map((t) => t * scale);
  const alloc = wanted.map((w) => Math.max(1, Math.floor(w)));

  let sum = alloc.reduce((s, a) => s + a, 0);
  // Trop de jours : on retire la ou l'ecart au souhait est le plus grand.
  while (sum > totalDays) {
    let pick = -1;
    for (let i = 0; i < n; i++) {
      if (alloc[i] <= 1) continue;
      if (pick === -1 || alloc[i] - wanted[i] > alloc[pick] - wanted[pick])
        pick = i;
    }
    if (pick === -1) break;
    alloc[pick]--;
    sum--;
  }
  // Pas assez : on ajoute la ou le manque est le plus grand (ordre en cas d'egalite).
  while (sum < totalDays) {
    let pick = 0;
    for (let i = 1; i < n; i++) {
      if (wanted[i] - alloc[i] > wanted[pick] - alloc[pick]) pick = i;
    }
    alloc[pick]++;
    sum++;
  }
  return alloc;
}

/** Ajoute `offset` jours a une date ISO yyyy-mm-dd (calcul en UTC). */
export function addDays(date: string, offset: number): string {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + offset);
  return d.toISOString().slice(0, 10);
}

/** Vrai si la chaine est une date ISO yyyy-mm-dd valide. */
export function isIsoDate(value: string | null | undefined): value is string {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const d = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === value;
}

/** Nombre de jours entre deux dates ISO, bornes incluses. null si invalide. */
export function daysBetweenInclusive(
  start: string,
  end: string,
): number | null {
  const a = Date.parse(`${start}T00:00:00Z`);
  const b = Date.parse(`${end}T00:00:00Z`);
  if (Number.isNaN(a) || Number.isNaN(b) || b < a) return null;
  return Math.round((b - a) / 86_400_000) + 1;
}

/**
 * Construit le squelette jour par jour d'un voyage. Le premier jour dans une
 * nouvelle ville est un jour de trajet depuis la ville precedente. En boucle,
 * le dernier jour est reserve au retour vers la ville de depart quand la
 * duree le permet.
 */
export function planDays(
  cities: string[],
  stayFor: (citySlug: string) => [number, number],
  dates: { start: string | null; end: string | null },
): DayPlanResult {
  const empty: DayPlanResult = {
    days: [],
    allocation: [],
    unplaced: [],
    tooLong: false,
  };
  if (!dates.start || !dates.end) return empty;
  const total = daysBetweenInclusive(dates.start, dates.end);
  if (total == null) return empty;
  if (total > MAX_TRIP_DAYS) return { ...empty, tooLong: true };

  const { stops, loop } = normalizeStops(cities);
  if (stops.length === 0) return empty;

  // Le jour de retour n'existe que si chaque etape garde au moins un jour.
  const withReturn = loop && total > stops.length;
  const budget = withReturn ? total - 1 : total;
  const counts = allocateStayDays(
    stops.map((s) => stayFor(s)),
    budget,
  );

  const allocation = stops.map((citySlug, i) => ({
    citySlug,
    days: counts[i],
    isReturn: false,
  }));
  if (withReturn)
    allocation.push({ citySlug: stops[0], days: 1, isReturn: true });

  const days: PlannedDay[] = [];
  let previous: string | null = null;
  for (const step of allocation) {
    for (let k = 0; k < step.days; k++) {
      days.push({
        index: days.length,
        date: addDays(dates.start, days.length),
        citySlug: step.citySlug,
        travelFrom:
          k === 0 && previous && previous !== step.citySlug ? previous : null,
        isReturn: step.isReturn,
      });
    }
    if (step.days > 0) previous = step.citySlug;
  }

  return {
    days,
    allocation: allocation.filter((a) => a.days > 0),
    unplaced: allocation.filter((a) => a.days === 0).map((a) => a.citySlug),
    tooLong: false,
  };
}
