"use client";

import { useCallback, useEffect, useState } from "react";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { Logo } from "@/components/ui/Logo";
import { JOIN_URL, PUBLIC_NAV, SITE } from "@/lib/site";

const ctaHref = JOIN_URL ?? "#bergabung";
const ctaExternal = Boolean(JOIN_URL);

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState<string>(PUBLIC_NAV[0].id);

  // solid background after leaving the very top
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // active section tracking
  useEffect(() => {
    const els = PUBLIC_NAV.map((n) => document.getElementById(n.id)).filter(Boolean) as HTMLElement[];
    if (!els.length) return;
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setActive(e.target.id);
        });
      },
      { rootMargin: "-45% 0px -50% 0px", threshold: 0 },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  // lock scroll + Escape for the mobile menu
  useEffect(() => {
    document.documentElement.style.overflow = open ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      document.documentElement.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const close = useCallback(() => setOpen(false), []);

  return (
    <>
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-[background-color,backdrop-filter,border-color] duration-500 ${
        scrolled || open
          ? "border-b border-white/10 bg-ink/80 backdrop-blur-xl"
          : "border-b border-transparent bg-transparent"
      }`}
    >
      <nav
        aria-label="Navigasi utama"
        className="mx-auto flex h-[4.25rem] max-w-[1600px] items-center justify-between px-5 md:h-20 md:px-10"
      >
        <a href="#beranda" aria-label={`${SITE.name} — ke atas`} className="relative z-[60] block" onClick={close}>
          <Logo tone="light" className="w-[8.5rem] md:w-[10.5rem]" priority />
        </a>

        {/* desktop links */}
        <ul className="hidden items-center gap-9 lg:flex">
          {PUBLIC_NAV.map((item) => {
            const isActive = active === item.id;
            return (
              <li key={item.id}>
                <a
                  href={item.href}
                  aria-current={isActive ? "true" : undefined}
                  className={`label group relative py-2 transition-colors duration-300 ${
                    isActive ? "text-white" : "text-white/55 hover:text-white"
                  }`}
                >
                  {item.label}
                  <span
                    className={`absolute -bottom-0.5 left-0 h-[2px] bg-orange transition-all duration-500 ease-[var(--ease-out-expo)] ${
                      isActive ? "w-full" : "w-0 group-hover:w-full"
                    }`}
                    aria-hidden="true"
                  />
                </a>
              </li>
            );
          })}
        </ul>

        <div className="flex items-center gap-3">
          <a
            href={ctaHref}
            {...(ctaExternal ? { target: "_blank", rel: "noopener noreferrer" } : {})}
            className="label hidden min-h-11 items-center gap-2 rounded-full bg-orange px-5 text-[0.72rem] font-semibold tracking-[0.12em] text-ink transition-colors duration-300 hover:bg-white md:inline-flex"
          >
            Gabung LOOMPATH
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </a>

          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Tutup menu" : "Buka menu"}
            className="relative z-[60] grid h-11 w-11 place-items-center rounded-full border border-white/25 text-white transition-colors hover:border-orange hover:text-orange lg:hidden"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </nav>
    </header>

      {/* mobile menu — sibling of <header> (backdrop-filter would trap a fixed child) */}
      <div
        id="mobile-menu"
        hidden={!open}
        className="fixed inset-0 z-40 flex flex-col justify-between overflow-y-auto bg-ink px-5 pb-8 pt-28 lg:hidden"
      >
        <ul className="flex flex-col">
          {PUBLIC_NAV.map((item, i) => (
            <li key={item.id} className="border-b border-white/12">
              <a
                href={item.href}
                onClick={close}
                className="group flex items-baseline gap-4 py-4"
              >
                <span className="label text-orange">0{i + 1}</span>
                <span
                  className={`display text-[3.4rem] leading-[0.9] transition-colors group-active:text-orange ${
                    active === item.id ? "text-orange" : "text-white"
                  }`}
                >
                  {item.label}
                </span>
              </a>
            </li>
          ))}
        </ul>

        <div className="mt-10 flex flex-col gap-6">
          <a
            href={ctaHref}
            onClick={close}
            {...(ctaExternal ? { target: "_blank", rel: "noopener noreferrer" } : {})}
            className="label flex min-h-14 items-center justify-between rounded-full bg-orange px-7 text-[0.8rem] font-semibold tracking-[0.12em] text-ink"
          >
            Gabung LOOMPATH
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </a>
          <p className="label text-white/45">
            {SITE.statement} <span className="text-orange">{SITE.hashtag}</span>
          </p>
        </div>
      </div>
    </>
  );
}
