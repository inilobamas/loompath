import { ArrowUpRight } from "lucide-react";
import type { ReactNode } from "react";

type Variant = "solid" | "outline" | "ink" | "outlineInk";

type Props = {
  href: string | null;
  children: ReactNode;
  variant?: Variant;
  className?: string;
  /** Text shown to assistive tech / tooltip when the URL has not been configured yet */
  pendingHint?: string;
};

const base =
  "group/btn label inline-flex min-h-[3.5rem] items-center justify-between gap-6 rounded-full px-7 text-[0.78rem] font-semibold tracking-[0.12em] transition-colors duration-300";

const variants: Record<Variant, string> = {
  solid: "bg-orange text-ink hover:bg-white",
  outline: "border border-white/35 text-white hover:border-orange hover:text-orange",
  ink: "bg-ink text-white hover:bg-white hover:text-ink",
  outlineInk: "border-2 border-ink text-ink hover:bg-ink hover:text-white",
};

const onOrange: Variant[] = ["ink", "outlineInk"];

/**
 * Button-styled link. If `href` is null (URL not configured yet) it renders a
 * visibly disabled control instead of a broken link.
 */
export function LinkButton({
  href,
  children,
  variant = "solid",
  className = "",
  pendingHint = "Tautan akan segera tersedia",
}: Props) {
  const cls = `${base} ${variants[variant]} ${className}`;
  const icon = (
    <ArrowUpRight
      className="h-4 w-4 shrink-0 transition-transform duration-300 group-hover/btn:-translate-y-0.5 group-hover/btn:translate-x-0.5"
      aria-hidden="true"
    />
  );

  if (!href) {
    return (
      <span
        role="link"
        aria-disabled="true"
        title={pendingHint}
        className={`${base} cursor-not-allowed border border-dashed ${
          onOrange.includes(variant) ? "border-ink/40 text-ink/55" : "border-white/25 text-white/40"
        } ${className}`}
      >
        {children}
        <span className="sr-only"> ({pendingHint})</span>
      </span>
    );
  }

  const external = /^(https?:|mailto:|tel:)/.test(href);
  return (
    <a
      href={href}
      className={cls}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
    >
      {children}
      {icon}
    </a>
  );
}
