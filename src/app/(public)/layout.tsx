import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";

/**
 * Shell for the PUBLIC site (landing page).
 * The future member portal lives in the sibling `(member)` route group and gets
 * its own layout, so nothing here leaks into it.
 */
export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <a
        href="#konten"
        className="label fixed left-4 top-4 z-[100] -translate-y-24 rounded-full bg-orange px-4 py-3 text-ink focus:translate-y-0"
      >
        Lewati ke konten
      </a>
      <Navbar />
      <main id="konten">{children}</main>
      <Footer />
    </>
  );
}
