import { ESLint } from "eslint";
import { describe, expect, it } from "vitest";

// Les plugins React, accessibilité et imports de eslint-config-next ne
// déclarent pas encore ESLint 10. Ce test lint un fichier volontairement
// fautif et échoue si une de ces règles cesse de se déclencher.
describe("règles de lint", () => {
  it("se déclenchent toujours sur le fichier témoin", async () => {
    const eslint = new ESLint({ ignore: false });
    const [result] = await eslint.lintFiles(["tests/lint/probe.fixture.tsx"]);
    const rules = new Set(result.messages.map((m) => m.ruleId));
    for (const rule of [
      "react-hooks/set-state-in-effect",
      "react-hooks/exhaustive-deps",
      "jsx-a11y/alt-text",
      "react/jsx-key",
      "@next/next/no-img-element",
    ]) {
      expect(rules, rule).toContain(rule);
    }
  }, 60_000);
});
