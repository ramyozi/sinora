import { expect, type Page } from "@playwright/test";

// Messages console venant de bibliotheques tierces (WebGL de la carte, tuiles
// OpenFreeMap) : sans effet sur l'application, ignores par les tests.
const IGNORED = [
  /WebGL/i,
  /GPU stall/i,
  /Expected value to be of type number/i,
];

export function trackConsoleErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on("console", (msg) => {
    if (msg.type() !== "error") return;
    const text = msg.text();
    if (IGNORED.some((re) => re.test(text))) return;
    errors.push(text);
  });
  page.on("pageerror", (err) => errors.push(err.message));
  return errors;
}

export async function expectNoHorizontalOverflow(page: Page) {
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  );
  expect(overflow, "debordement horizontal").toBeLessThanOrEqual(1);
}
