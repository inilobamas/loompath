type Props = {
  index: string;
  title: string;
  tone?: "light" | "dark";
  className?: string;
  accentClass?: string;
};

/** "01 / TENTANG KAMI" — small editorial section marker with a hairline. */
export function SectionLabel({ index, title, tone = "dark", className = "", accentClass = "text-orange" }: Props) {
  const line = tone === "dark" ? "bg-white/20" : "bg-ink/20";
  const text = tone === "dark" ? "text-white" : "text-ink";
  return (
    <div className={`flex items-center gap-4 ${text} ${className}`}>
      <span className={`label ${accentClass}`}>{index}</span>
      <span className="label">/ {title}</span>
      <span className={`ml-2 hidden h-px flex-1 sm:block ${line}`} aria-hidden="true" />
    </div>
  );
}
