import type { SeasonMotif } from "@/lib/season-theme";

// Petit générateur pseudo-aléatoire stable : même dessin à chaque rendu.
function rng(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
}

/** Motif décoratif de la fête, posé en haut à droite d'un bandeau. */
export function SeasonMotifArt({
  kind,
  color,
  width = 360,
  height = 160,
}: {
  kind: SeasonMotif;
  color: string;
  width?: number;
  height?: number;
}) {
  const w = width;
  const op = 0.22;
  const shapes: React.ReactNode[] = [];
  if (kind === "waves") {
    for (let r = 0; r < 4; r++) {
      const y = 30 + r * 34;
      const d =
        `M0 ${y} ` +
        Array.from(
          { length: Math.floor(w / 60) + 1 },
          () => "q 15 -14 30 0 t 30 0",
        ).join(" ");
      shapes.push(
        <path
          key={r}
          d={d}
          fill="none"
          stroke={color}
          strokeWidth={3}
          opacity={op * (1 - r * 0.15)}
        />,
      );
    }
  } else if (kind === "moon") {
    shapes.push(
      <circle key="m" cx={w - 70} cy={60} r={44} fill={color} opacity={0.85} />,
      <circle
        key="r1"
        cx={w - 70}
        cy={60}
        r={64}
        fill="none"
        stroke={color}
        strokeWidth={1.5}
        opacity={op}
      />,
      <circle
        key="r2"
        cx={w - 70}
        cy={60}
        r={84}
        fill="none"
        stroke={color}
        strokeWidth={1}
        opacity={op * 0.6}
      />,
    );
  } else if (kind === "lanterns") {
    [
      [w - 60, 18, 1],
      [w - 120, 0, 0.8],
      [w - 175, 28, 0.7],
    ].forEach(([x, y, s], i) =>
      shapes.push(
        <g
          key={i}
          opacity={op + 0.2}
          transform={`translate(${x},${y}) scale(${s})`}
        >
          <path d="M0 0V18" stroke={color} strokeWidth={2} />
          <ellipse cx={0} cy={44} rx={24} ry={28} fill={color} />
          <rect x={-10} y={14} width={20} height={6} rx={2} fill={color} />
          <rect x={-10} y={68} width={20} height={6} rx={2} fill={color} />
          <path
            d="M0 74V96M-5 76V92M5 76V92"
            stroke={color}
            strokeWidth={1.5}
          />
        </g>,
      ),
    );
  } else if (kind === "willow") {
    for (let i = 0; i < 7; i++) {
      const x = w - 30 - i * 26;
      shapes.push(
        <path
          key={`b${i}`}
          d={`M${x} 0 C ${x - 10} 50 ${x + 8} 90 ${x - 6} ${120 + i * 6}`}
          fill="none"
          stroke={color}
          strokeWidth={2}
          opacity={op}
        />,
      );
      for (let k = 0; k < 5; k++) {
        shapes.push(
          <ellipse
            key={`l${i}-${k}`}
            cx={x - 3 + (k % 2) * 6}
            cy={20 + k * 22}
            rx={3}
            ry={7}
            fill={color}
            opacity={op}
          />,
        );
      }
    }
  } else if (kind === "stars") {
    const r = rng(7);
    for (let i = 0; i < 40; i++) {
      shapes.push(
        <circle
          key={i}
          cx={Math.round(r() * w)}
          cy={Math.round(r() * height)}
          r={[1, 1.5, 2][Math.floor(r() * 3)]}
          fill={color}
          opacity={0.3 + r() * 0.5}
        />,
      );
    }
    shapes.push(
      <path
        key="arc"
        d={`M${w - 220} 120 Q ${w - 120} 40 ${w - 20} 120`}
        fill="none"
        stroke={color}
        strokeWidth={2}
        strokeDasharray="2 8"
        opacity={0.7}
      />,
    );
  } else if (kind === "snow") {
    const r = rng(3);
    for (let i = 0; i < 26; i++) {
      const x = Math.round(r() * w);
      const y = Math.round(r() * height);
      const s = [4, 6, 8][Math.floor(r() * 3)];
      const a = Math.round(s * 0.87);
      shapes.push(
        <path
          key={i}
          d={`M${x - s} ${y}H${x + s}M${x - s / 2} ${y - a}L${x + s / 2} ${y + a}M${x - s / 2} ${y + a}L${x + s / 2} ${y - a}`}
          stroke={color}
          strokeWidth={1.5}
          opacity={op + 0.1}
        />,
      );
    }
  } else {
    for (let i = 0; i < 14; i++) {
      for (let j = 0; j < 4; j++) {
        shapes.push(
          <circle
            key={`${i}-${j}`}
            cx={w - 20 - i * 18 - (j % 2) * 9}
            cy={30 + j * 26}
            r={5}
            fill={color}
            opacity={0.12 * (1 - j * 0.2)}
          />,
        );
      }
    }
  }
  return (
    <svg
      width={w}
      height={height}
      viewBox={`0 0 ${w} ${height}`}
      className="pointer-events-none absolute top-0 right-0"
      aria-hidden
    >
      {shapes}
    </svg>
  );
}
