/**
 * Anciens slugs d'evenements : renommes (cible) ou retires faute de source
 * fiable (null). Utilise par next.config.ts (redirections 308) et par la
 * page detail en filet de securite. Fichier sans dependance pour pouvoir
 * etre importe depuis la configuration.
 */
export const EVENT_SLUG_REDIRECTS: Record<string, string | null> = {
  "shanghai-pride-arts": "shanghai-international-film-festival",
  "dalian-shofar-music": "dalian-beach-culture-festival",
  "huangshan-photo-week": "huangshan-tourism-festival",
  "harbin-sun-island-snow-expo": "harbin-ice-snow",
  "zhangjiajie-international-glass-festival": null,
  "changsha-nightlife-fest": null,
  "tianjin-mahua-festival": null,
  "xian-halal-food-fair": null,
  "chengdu-panda-fest": null,
  "chengde-imperial-summer-fest": null,
  "guangzhou-dim-sum-week": null,
  "graduation-season": null,
  // Rendez-vous permanents (marche hebdomadaire, spectacle quotidien) : ce
  // ne sont pas des evenements dates.
  "kashgar-sunday-bazaar": null,
  "guilin-impression-liusanjie": null,
};
