// MapLibre 6 est distribué en ESM : son worker doit être servi à part.
// Copie le worker du paquet installé dans public/maplibre/, avant le build et
// le serveur de développement, pour qu'il suive toujours la version installée.
import { copyFileSync, mkdirSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";

const require = createRequire(import.meta.url);
const pkgDir = dirname(require.resolve("maplibre-gl/package.json"));
const target = join("public", "maplibre");

mkdirSync(target, { recursive: true });
copyFileSync(
  join(pkgDir, "dist", "maplibre-gl-worker.mjs"),
  join(target, "maplibre-gl-worker.mjs"),
);
console.log("Worker MapLibre copié dans public/maplibre/");
