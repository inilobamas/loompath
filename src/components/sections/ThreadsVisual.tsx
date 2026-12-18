"use client";

import { useInView } from "@/components/ui/Reveal";

/**
 * Loom + Path: several separate threads (different people) start apart on the
 * left, weave across each other and travel on as one orange path.
 */
const THREADS = [
  { d: "M0 36 C 260 36, 330 250, 640 190 S 980 150, 1200 170", color: "#171717", w: 3 },
  { d: "M0 108 C 240 108, 360 40, 640 130 S 960 210, 1200 170", color: "#8b8b8b", w: 3 },
  { d: "M0 180 C 300 180, 380 300, 640 230 S 940 120, 1200 170", color: "#171717", w: 3 },
  { d: "M0 252 C 260 252, 380 90, 640 160 S 980 230, 1200 170", color: "#bdbdbd", w: 3 },
  { d: "M0 324 C 280 324, 360 200, 640 170 S 960 170, 1200 170", color: "#f15a32", w: 7 },
];

export function ThreadsVisual() {
  const ref = useInView<HTMLDivElement>(0.3);
  return (
    <div ref={ref} className="relative">
      <svg
        viewBox="0 0 1200 360"
        role="img"
        aria-label="Beberapa benang berbeda yang berawal terpisah, saling menyilang, lalu menyatu menjadi satu jalur."
        className="h-auto w-full overflow-visible"
        preserveAspectRatio="xMidYMid meet"
      >
        {THREADS.map((t, i) => (
          <g key={i}>
            <circle cx="4" cy={t.d.split(" ")[1]} r={t.w + 3} fill={t.color} />
            <path
              d={t.d}
              pathLength={1}
              fill="none"
              stroke={t.color}
              strokeWidth={t.w}
              strokeLinecap="round"
              className="thread"
              style={{ ["--d" as string]: `${i * 160}ms` }}
            />
          </g>
        ))}
        <circle cx="1196" cy="170" r="12" fill="#f15a32" />
      </svg>
    </div>
  );
}
