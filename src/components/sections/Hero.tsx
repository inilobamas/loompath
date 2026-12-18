import { ArrowDown } from "lucide-react";
import { LinkButton } from "@/components/ui/LinkButton";
import { Parallax } from "@/components/ui/Parallax";
import { Photo } from "@/components/ui/Photo";
import { Reveal, RevealLines } from "@/components/ui/Reveal";
import { JOIN_URL, SITE } from "@/lib/site";
import { PHOTOS } from "@/lib/photos";

const SIGNATURE = "DIFFERENT THREADS, ONE JOURNEY.";

export function Hero() {
  const [a, b, c] = PHOTOS.hero;

  return (
    <section id="beranda" className="relative flex min-h-[100svh] flex-col overflow-hidden bg-ink pt-24 md:pt-28">
      <div className="mx-auto flex w-full max-w-[1600px] flex-1 flex-col px-5 md:px-10">
        {/* meta row */}
        <Reveal className="flex items-center justify-between gap-4 border-b border-white/15 pb-3">
          <span className="label text-white/60">{SITE.statement}</span>
          <span className="label text-orange">{SITE.hashtag}</span>
        </Reveal>

        {/* headline + collage */}
        <div className="relative mt-6 md:mt-10">
          <h1 className="sr-only">Setiap orang punya jalannya sendiri.</h1>
          <RevealLines
            as="div"
            text="Setiap orang punya jalannya sendiri."
            className="display relative z-10 text-[15.2vw] md:text-[clamp(7rem,14.4vw,15.5rem)] text-white"
            lines={[
              <>SETIAP</>,
              <span key="2" className="md:ml-[0.9em]">
                ORANG <span className="text-orange">PUNYA</span>
              </span>,
              <>JALANNYA</>,
              <span key="4" className="md:ml-[0.45em]">
                SENDIRI<span className="text-orange">.</span>
              </span>,
            ]}
            delay={120}
            stagger={110}
          />

          {/* photo collage: grid on mobile, scattered on desktop */}
          <div className="mt-8 grid grid-cols-5 gap-3 md:pointer-events-none md:absolute md:inset-0 md:mt-0 md:block">
            <Reveal
              delay={500}
              className="group/photo col-span-3 row-span-2 md:absolute md:right-0 md:top-0 md:z-0 md:w-[24%]"
            >
              <Parallax speed={-26} className="h-full">
                <Photo
                  slot={a}
                  priority
                  sizes="(min-width: 768px) 24vw, 60vw"
                  className="h-full min-h-[17rem] w-full md:aspect-[3/4] md:min-h-0"
                />
              </Parallax>
            </Reveal>
            <Reveal delay={650} className="group/photo col-span-2 md:absolute md:right-[19%] md:top-[54%] md:z-0 md:w-[14%]">
              <Parallax speed={46}>
                <Photo slot={b} sizes="(min-width: 768px) 14vw, 40vw" compact className="aspect-square w-full" />
              </Parallax>
            </Reveal>
            <Reveal delay={800} className="group/photo col-span-2 md:absolute md:right-0 md:top-[71%] md:z-0 md:w-[19%]">
              <Parallax speed={22}>
                <Photo slot={c} sizes="(min-width: 768px) 19vw, 40vw" compact className="aspect-[5/4] w-full md:aspect-[16/10]" />
              </Parallax>
            </Reveal>
          </div>
        </div>

        {/* supporting copy + CTAs */}
        <div className="mt-10 grid gap-8 pb-12 md:mt-14 md:grid-cols-12 md:pb-16">
          <div className="md:col-span-6 lg:col-span-5">
            <Reveal delay={200}>
              <p className="display-wide text-[1.35rem] leading-[1.05] text-white md:text-[1.7rem]">
                Bergerak bersama, <span className="text-orange">bertumbuh bersama.</span>
              </p>
            </Reveal>
            <Reveal delay={320}>
              <p className="mt-5 max-w-md text-[1.02rem] leading-relaxed text-white/70">
                Komunitas olahraga untuk mereka yang ingin terus bergerak, berkembang, dan menikmati setiap prosesnya.
              </p>
            </Reveal>
          </div>

          <Reveal delay={420} className="flex flex-col gap-3 sm:flex-row md:col-span-6 md:items-end md:justify-start lg:col-span-7">
            <LinkButton href="#tentang" variant="solid" className="sm:min-w-[15rem]">
              Kenali LOOMPATH
            </LinkButton>
            <LinkButton href={JOIN_URL ?? "#bergabung"} variant="outline" className="sm:min-w-[15rem]">
              Jadi Bagian dari Kami
            </LinkButton>
          </Reveal>
        </div>
      </div>

      {/* brand signature strip */}
      <div className="relative overflow-hidden bg-orange py-3 text-ink md:py-4" aria-label={SIGNATURE}>
        <div className="marquee-track flex w-max whitespace-nowrap" aria-hidden="true">
          {[0, 1].map((dup) => (
            <div key={dup} className="flex shrink-0 items-center">
              {Array.from({ length: 6 }).map((_, i) => (
                <span key={i} className="display flex items-center text-[1.9rem] leading-none md:text-[2.6rem]">
                  {SIGNATURE}
                  <ArrowDown className="mx-6 h-5 w-5 -rotate-90 md:mx-9 md:h-7 md:w-7" strokeWidth={2.6} />
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
