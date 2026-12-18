import Image from "next/image";

type Props = {
  /** "light" = white letters for dark backgrounds. "dark" = black letters for light backgrounds. */
  tone?: "light" | "dark";
  className?: string;
  priority?: boolean;
};

/** Official LOOMPATH wordmark (never redrawn — always the supplied asset). */
export function Logo({ tone = "light", className = "", priority }: Props) {
  return (
    <Image
      src={tone === "light" ? "/brand/loompath-logo-light.png" : "/brand/loompath-logo-dark.png"}
      alt="LOOMPATH"
      width={2400}
      height={410}
      priority={priority}
      sizes="(max-width: 768px) 160px, 220px"
      className={`h-auto ${className}`}
    />
  );
}
