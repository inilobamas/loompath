/**
 * Single source of truth for site-wide configuration.
 *
 * PUBLIC SITE  -> everything under src/app/(public)
 * MEMBER PORTAL -> reserved under src/app/(member) (not implemented yet)
 *
 * The two areas have separate route groups and separate layouts, so the
 * member portal can later get its own auth, navigation and shell without
 * touching the public landing page.
 */

export const SITE = {
  name: "LOOMPATH",
  domain: "loompath.id",
  url: "https://loompath.id",
  title: "LOOMPATH — A Community in Motion.",
  description:
    "Komunitas olahraga dan active lifestyle yang mempertemukan berbagai perjalanan dalam satu semangat untuk terus bergerak.",
  tagline: "Different Threads, One Journey.",
  statement: "A Community in Motion.",
  hashtag: "#KeepShowing",
} as const;

/** External links come from env vars. Never hard-code or invent them. */
const clean = (v?: string) => (v && v.trim().length > 0 ? v.trim() : null);

export const LINKS = {
  instagram: clean(process.env.NEXT_PUBLIC_INSTAGRAM_URL),
  whatsapp: clean(process.env.NEXT_PUBLIC_WHATSAPP_URL),
  contact:
    clean(process.env.NEXT_PUBLIC_CONTACT_URL) ??
    clean(process.env.NEXT_PUBLIC_WHATSAPP_URL),
} as const;

/** Primary place to send people who want to join (WhatsApp first, then Instagram). */
export const JOIN_URL = LINKS.whatsapp ?? LINKS.instagram;

export type NavItem = { label: string; href: string; id: string };

/** Public landing page navigation (in-page anchors). */
export const PUBLIC_NAV: NavItem[] = [
  { label: "Beranda", href: "#beranda", id: "beranda" },
  { label: "Tentang Kami", href: "#tentang", id: "tentang" },
  { label: "Aktivitas", href: "#aktivitas", id: "aktivitas" },
  { label: "Komunitas", href: "#komunitas", id: "komunitas" },
  { label: "Bergabung", href: "#bergabung", id: "bergabung" },
];

/**
 * FUTURE: member portal routes. Intentionally not rendered anywhere yet.
 * When the portal is built, add a link such as "Masuk Member" to the
 * public nav and implement these under src/app/(member)/member/*.
 */
export const MEMBER_ROUTES = {
  home: "/member",
  login: "/member/masuk",
  card: "/member/kartu",
  profile: "/member/profil",
  activity: "/member/aktivitas",
  events: "/member/event",
  benefits: "/member/benefit",
  announcements: "/member/pengumuman",
} as const;
