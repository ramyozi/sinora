// Liste les dates d'événements encore estimées qui approchent.
// Usage : pnpm data:estimated [jours] [--markdown]
import { events } from "../src/data/events/index";
import { estimatedToConfirm } from "../src/data/events/estimated";

const args = process.argv.slice(2);
const horizon = Number(args.find((a) => /^\d+$/.test(a)) ?? 120);
const markdown = args.includes("--markdown");
const today = new Date().toISOString().slice(0, 10);
const list = estimatedToConfirm(events, today, horizon);

if (markdown) {
  console.log(
    `${list.length} date(s) estimée(s) commencent dans les ${horizon} jours (au ${today}).\n`,
  );
  if (list.length > 0) {
    console.log("| Début | Fin | Ville | Événement |");
    console.log("| --- | --- | --- | --- |");
    for (const o of list) {
      console.log(
        `| ${o.start} | ${o.end} | ${o.citySlug} | ${o.title} (\`${o.slug}\`) |`,
      );
    }
    console.log(
      "\nPour chaque ligne : chercher l'annonce officielle, corriger les dates dans `src/data/events/` et retirer `estimated`.",
    );
  }
} else {
  for (const o of list) {
    console.log(
      `${o.start}  J${o.inDays >= 0 ? "-" : "+"}${Math.abs(o.inDays)}  ${o.citySlug.padEnd(12)} ${o.slug}`,
    );
  }
  console.log(`\n${list.length} date(s) estimée(s) dans les ${horizon} jours.`);
}
