// Instantanés réels du carnet, un par version du schéma persisté. Chaque
// nouvelle version de JOURNAL_SCHEMA_VERSION doit ajouter le sien : un test
// le vérifie. Ces données ne doivent jamais être modifiées après coup, elles
// représentent ce que des navigateurs ont réellement enregistré.

const base = {
  createdAt: "2027-01-10T08:00:00.000Z",
  updatedAt: "2027-01-10T08:00:00.000Z",
};

const tripV1 = {
  id: "trip-1",
  name: "Pékin et Xi'an",
  status: "planned",
  cities: ["pekin", "xian"],
  originSlug: "pekin",
  destinationSlug: "xian",
  style: "balanced",
  profile: "couple",
  diet: [],
  interests: ["history"],
  dates: { start: "2027-04-01", end: "2027-04-08" },
  plannedBudgetCNY: 12000,
  pinnedEventSlugs: ["xian-qinglong-cherry-blossom"],
  notes: "Réserver les billets de train à l'avance.",
  ...base,
};

const noteV1 = {
  id: "note-1",
  tripId: "trip-1",
  title: "Visa",
  body: "Transit 240 h",
  ...base,
};
const expenseV1 = {
  id: "exp-1",
  tripId: "trip-1",
  amount: 320,
  currency: "CNY",
  category: "transport",
  label: "Train",
  date: "2027-04-03",
  ...base,
};

const dayV1 = {
  id: "day-1",
  tripId: "trip-1",
  date: "2027-04-01",
  label: "J1",
  body: "Arrivée",
  ...base,
};
const itemV1 = {
  id: "item-1",
  dayId: "day-1",
  startTime: "09:30",
  label: "Cité interdite",
  kind: "visit",
  citySlug: "pekin",
  order: 0,
  ...base,
};

export const JOURNAL_FIXTURES: Record<number, Record<string, unknown>> = {
  1: {
    trips: [tripV1],
    notes: [noteV1],
    expenses: [expenseV1],
    categoryBudgets: { transport: 2000 },
    checklists: [],
    favorites: [],
    memories: [],
    days: [dayV1],
    dayItems: [itemV1],
    activeTripId: "trip-1",
    lastImportAt: null,
  },
  2: {
    trips: [tripV1],
    notes: [noteV1],
    expenses: [expenseV1],
    categoryBudgets: { transport: 2000 },
    checklists: [],
    favorites: [],
    memories: [],
    days: [{ ...dayV1, citySlug: "pekin", travelFrom: null }],
    dayItems: [
      {
        ...itemV1,
        endTime: "12:00",
        note: "Billets réservés",
        ref: { kind: "activity", slug: "forbidden-city-imperial-walk" },
      },
    ],
    activeTripId: "trip-1",
    lastImportAt: null,
  },
  3: {
    trips: [{ ...tripV1, exploreRadiusKm: 80 }],
    notes: [noteV1],
    expenses: [expenseV1],
    categoryBudgets: { transport: 2000 },
    checklists: [],
    favorites: [],
    memories: [],
    days: [{ ...dayV1, citySlug: "pekin", travelFrom: null }],
    dayItems: [
      {
        ...itemV1,
        endTime: "12:00",
        note: "Billets réservés",
        ref: { kind: "activity", slug: "forbidden-city-imperial-walk" },
      },
    ],
    activeTripId: "trip-1",
    lastImportAt: "2027-02-01T10:00:00.000Z",
  },
};
