#!/usr/bin/env node
/**
 * Extrait la section du CHANGELOG correspondant a une version.
 *
 * Usage :
 *   node scripts/release-notes.mjs            -> version lue dans package.json
 *   node scripts/release-notes.mjs 0.2.0      -> version explicite
 *   node scripts/release-notes.mjs --check    -> echoue si la section manque
 *
 * Sert a deux endroits : la CI verifie que chaque version de package.json
 * possede bien son entree de changelog, et le job de release s'en sert
 * comme corps de la GitHub Release.
 */
import { readFileSync } from "node:fs";

const args = process.argv.slice(2);
const checkOnly = args.includes("--check");
const explicit = args.find((a) => !a.startsWith("--"));
const version =
  explicit ?? JSON.parse(readFileSync("package.json", "utf8")).version;

const changelog = readFileSync("CHANGELOG.md", "utf8");
const lines = changelog.split("\n");
const header = new RegExp(`^## \\[${version.replace(/\./g, "\\.")}\\]`);

const start = lines.findIndex((l) => header.test(l));
if (start === -1) {
  console.error(`CHANGELOG.md : aucune section "## [${version}]".`);
  process.exit(1);
}

let end = lines.findIndex((l, i) => i > start && l.startsWith("## ["));
if (end === -1) end = lines.length;

const body = lines
  .slice(start + 1, end)
  .filter((l) => !/^\[[^\]]+\]:\s/.test(l))
  .join("\n")
  .trim();

if (!body) {
  console.error(`CHANGELOG.md : la section ${version} est vide.`);
  process.exit(1);
}

if (checkOnly) {
  console.log(`OK: CHANGELOG.md contient la version ${version}.`);
} else {
  console.log(body);
}
