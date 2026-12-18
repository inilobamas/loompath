# (member) — reserved for the future member portal

This route group is intentionally empty. A folder in parentheses does not add
anything to the URL, and a group without a `page.tsx` produces no route, so it
has zero effect on the public site today.

## When you build the portal

Create routes under `src/app/(member)/member/…` (see `MEMBER_ROUTES` in
`src/lib/site.ts`):

```
(member)/
  layout.tsx            <- portal shell (own nav, session gate)
  member/
    page.tsx            <- dashboard
    masuk/page.tsx      <- login
    kartu/page.tsx      <- digital membership card
    profil/page.tsx     <- profile
    aktivitas/page.tsx  <- training activity
    event/page.tsx      <- event registration
    benefit/page.tsx    <- partner vouchers & benefits
    pengumuman/page.tsx <- announcements
```

Keep it separated from the public site:

- Own `layout.tsx`; do not import `components/layout/Navbar` (public nav).
- Gate access in `middleware.ts` (matcher: `/member/:path*`) or the layout.
- Put portal-only components in `src/components/member/`.
- Reuse the design tokens (`globals.css`), `components/ui/*` and `lib/site.ts`.
- Add a "Masuk Member" link to `PUBLIC_NAV` only when the portal is ready.
