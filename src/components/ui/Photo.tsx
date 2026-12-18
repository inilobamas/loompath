import Image from "next/image";
import type { PhotoSlot } from "@/lib/photos";

type Props = {
  slot: PhotoSlot;
  /** Tailwind classes controlling size / aspect ratio of the frame */
  className?: string;
  sizes?: string;
  priority?: boolean;
  /** black & white + contrast treatment to keep mixed photos consistent */
  mono?: boolean;
  /** hide the replace-hint (for very small tiles) */
  compact?: boolean;
};

/**
 * Renders a real photo when `slot.src` is set, otherwise a clearly
 * replaceable placeholder (see src/lib/photos.ts).
 */
export function Photo({ slot, className = "", sizes = "100vw", priority, mono = true, compact = false }: Props) {
  if (slot.src) {
    return (
      <div className={`relative overflow-hidden bg-ink-soft ${className}`}>
        <Image
          src={slot.src}
          alt={slot.alt}
          fill
          sizes={sizes}
          priority={priority}
          className={`object-cover transition-transform duration-[1200ms] ease-[var(--ease-out-expo)] group-hover/photo:scale-[1.04] ${
            mono ? "grayscale contrast-110" : ""
          }`}
        />
        <div className="grain absolute inset-0" aria-hidden="true" />
      </div>
    );
  }

  return (
    <div
      role="img"
      aria-label={`Placeholder foto: ${slot.hint}`}
      className={`grain relative overflow-hidden bg-[linear-gradient(160deg,#262626_0%,#1a1a1a_60%,#202020_100%)] ${className}`}
    >
      {/* faint brand mark */}
      <Image
        src="/brand/loompath-eyes.png"
        alt=""
        width={740}
        height={460}
        className="absolute left-1/2 top-1/2 w-[46%] max-w-[260px] -translate-x-1/2 -translate-y-1/2 opacity-[0.12] grayscale transition-opacity duration-700 group-hover/photo:opacity-30 group-hover/photo:grayscale-0"
      />
      {/* crop marks */}
      <span className="absolute left-3 top-3 h-3 w-3 border-l border-t border-white/30" aria-hidden="true" />
      <span className="absolute right-3 top-3 h-3 w-3 border-r border-t border-white/30" aria-hidden="true" />
      <span className="absolute bottom-3 left-3 h-3 w-3 border-b border-l border-white/30" aria-hidden="true" />
      <span className="absolute bottom-3 right-3 h-3 w-3 border-b border-r border-white/30" aria-hidden="true" />
      {!compact && (
        <span className="label absolute bottom-6 left-6 right-6 text-[10px] leading-snug text-white/45">
          Foto: {slot.hint}
        </span>
      )}
    </div>
  );
}
