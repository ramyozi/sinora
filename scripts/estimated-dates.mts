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
  const site = "https://sinora.ramzibenmansour.com/fr/events";
  console.log(
    `${list.length} date(s) estimée(s) commencent dans les ${horizon} jours (au ${today}).\n`,
  );
  if (list.length > 0) {
    for (const o of list) {
      const range = o.start === o.end ? o.start : `${o.start} au ${o.end}`;
      console.log(
        `- [ ] ${range}, ${o.citySlug} : [${o.title}](${site}/${o.slug}) (\`${o.slug}\`, ${o.category}, source ${o.source})`,
      );
    }
    console.log(
      "\nPour chaque ligne, suivre la marche « Dates d'événements » de CONTRIBUTING.md : annonce officielle, `est(...)` remplacé par `on(...)` ou `estimated` retiré, `lastUpdated` à jour, source citée dans le commit.",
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
