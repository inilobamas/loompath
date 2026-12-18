"use client";

import { useEffect, useRef, type CSSProperties, type ElementType, type ReactNode } from "react";

/** Adds `is-visible` once the element enters the viewport (one-shot). */
export function useInView<T extends HTMLElement>(threshold = 0.18) {
  const ref = useRef<T>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") {
      el.classList.add("is-visible");
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          el.classList.add("is-visible");
          io.disconnect();
        }
      },
      { threshold, rootMargin: "0px 0px -6% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [threshold]);

  return ref;
}

type RevealProps = {
  children: ReactNode;
  as?: ElementType;
  delay?: number;
  className?: string;
};

/** Fade + rise on scroll. */
export function Reveal({ children, as: Tag = "div", delay = 0, className }: RevealProps) {
  const ref = useInView<HTMLElement>();
  return (
    <Tag
      ref={ref}
      data-reveal
      className={className}
      style={{ "--d": `${delay}ms` } as CSSProperties}
    >
      {children}
    </Tag>
  );
}

type RevealLinesProps = {
  lines: ReactNode[];
  /** accessible full text of the heading */
  text: string;
  as?: ElementType;
  className?: string;
  delay?: number;
  stagger?: number;
  lineClassName?: string;
};

/** Headline where each line slides up from a mask. Line breaks are intentional (art-directed). */
export function RevealLines({
  lines,
  text,
  as: Tag = "h2",
  className,
  delay = 0,
  stagger = 90,
  lineClassName,
}: RevealLinesProps) {
  const ref = useInView<HTMLElement>(0.25);
  return (
    <Tag ref={ref} className={className} aria-label={text}>
      {lines.map((line, i) => (
        <span key={i} className={`reveal-line ${lineClassName ?? ""}`} aria-hidden="true">
          <span style={{ "--d": `${delay + i * stagger}ms` } as CSSProperties}>{line}</span>
        </span>
      ))}
    </Tag>
  );
}
