// Fichier volontairement fautif : lint-rules.test.ts vérifie que chaque
// règle ci-dessous se déclenche encore. Exclu du lint du projet.
import { useEffect, useState } from "react";

export function Probe({ items }: { items: string[] }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    setN(items.length);
  }, []);
  return (
    <div>
      <img src="/x.png" />
      {items.map((i) => (
        <span>{i}</span>
      ))}
      {n}
    </div>
  );
}
