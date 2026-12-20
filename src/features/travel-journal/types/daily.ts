// Planning quotidien : pour chaque jour du voyage on liste des "items" avec
// un horaire approximatif (HH:MM optionnel). Volontairement libre : pas de
// duree obligatoire, pas de validation forte, pour rester un carnet et non
// un agenda d'entreprise.
export type DailyItemKind =
  | "transport"
  | "meal"
  | "visit"
  | "event"
  | "lodging"
  | "free"
  | "other";

// Lien optionnel vers une entite du catalogue : permet d'afficher un lien
// vers la fiche et de retrouver ce qui est deja au programme.
export interface DailyItemRef {
  kind: "event" | "activity";
  slug: string;
}

export interface DailyItem {
  id: string;
  dayId: string;
  /** Heure ISO partielle HH:MM, ou null si pas d'heure precise. */
  startTime: string | null;
  /** Heure de fin HH:MM facultative. */
  endTime: string | null;
  /** Texte court, modifiable inline ("Train Suzhou", "Jardin Yu"). */
  label: string;
  kind: DailyItemKind;
  /** Slug de ville facultatif pour mapping. */
  citySlug: string | null;
  /** Precision libre (adresse, numero de train, reservation...). */
  note: string;
  /** Evenement ou activite lie, sinon null. */
  ref: DailyItemRef | null;
  /** Position dans la liste du jour (entier ; utilise pour drag & drop). */
  order: number;
  createdAt: string;
  updatedAt: string;
}

// Un jour de voyage. Date ISO yyyy-mm-dd + label libre ("Jour 1", "Arrivee Pekin").
export interface DailyDay {
  id: string;
  tripId: string;
  /** ISO date yyyy-mm-dd. Sert de cle de tri. */
  date: string;
  label: string;
  /** Ville ou l'on se trouve ce jour-la (ville d'arrivee un jour de trajet). */
  citySlug: string | null;
  /** Ville quittee ce jour-la si c'est un jour de trajet. */
  travelFrom: string | null;
  /** Note libre du jour (humeur, meteo, anecdote). */
  body: string;
  createdAt: string;
  updatedAt: string;
}
