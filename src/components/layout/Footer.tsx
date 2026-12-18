import { Logo } from "@/components/ui/Logo";
import { LINKS, SITE } from "@/lib/site";

function FooterLink({ href, children }: { href: string | null; children: string }) {
  if (!href) {
    return (
      <span className="label text-white/30" title="Tautan akan segera tersedia">
        {children}
      </span>
    );
  }
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="label inline-flex min-h-11 items-center text-white/70 underline-offset-[6px] transition-colors hover:text-orange hover:underline"
    >
      {children}
    </a>
  );
}

export function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="relative overflow-hidden border-t border-white/10 bg-ink px-5 pb-10 pt-16 md:px-10 md:pt-24">
      <div className="mx-auto max-w-[1600px]">
        <div className="grid gap-12 md:grid-cols-12">
          <div className="md:col-span-6">
            <Logo tone="light" className="w-[14rem] md:w-[18rem]" />
            <p className="display-wide mt-8 max-w-md text-[1.6rem] leading-tight text-white md:text-[2rem]">
              {SITE.tagline}
            </p>
            <p className="label mt-3 text-white/50">{SITE.statement}</p>
          </div>

          <div className="grid grid-cols-2 gap-8 md:col-span-6 md:justify-items-end">
            <div className="flex flex-col items-start">
              <p className="label mb-3 text-white/35">Ikuti</p>
              <FooterLink href={LINKS.instagram}>Instagram</FooterLink>
            </div>
            <div className="flex flex-col items-start">
              <p className="label mb-3 text-white/35">Hubungi</p>
              <FooterLink href={LINKS.contact}>Kontak</FooterLink>
            </div>
          </div>
        </div>

        <div className="mt-16 flex flex-col gap-4 border-t border-white/10 pt-6 md:mt-24 md:flex-row md:items-center md:justify-between">
          <p className="label text-white/40">
            © {year} {SITE.name} · {SITE.domain}
          </p>
          <p className="display text-[2.4rem] leading-none text-orange md:text-[3rem]">{SITE.hashtag}</p>
        </div>
      </div>
    </footer>
  );
}
