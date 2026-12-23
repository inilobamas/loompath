import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/ui/Logo";
import { LogoutButton } from "@/components/member/LogoutButton";

export const metadata: Metadata = { title: "Member — LOOMPATH", robots: { index: false, follow: false } };

/** Shell for the MEMBER portal; separate from the public landing layout. */
export default function MemberLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-ink text-white">
      <header className="flex items-center justify-between px-5 py-5 md:px-10">
        <Link href="/" aria-label="LOOMPATH beranda">
          <Logo tone="light" className="w-36" priority />
        </Link>
        <nav className="label flex items-center gap-6 text-white/70">
          <Link href="/member" className="hover:text-orange">Dashboard</Link>
          <Link href="/member/profil" className="hover:text-orange">Profil</Link>
          <Link href="/member/kartu" className="hover:text-orange">Kartu</Link>
          <LogoutButton />
        </nav>
      </header>
      <main className="mx-auto max-w-5xl px-5 py-10 md:px-10 md:py-16">{children}</main>
    </div>
  );
}
