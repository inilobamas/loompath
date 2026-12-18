import { Photo } from "@/components/ui/Photo";
import { Reveal, RevealLines } from "@/components/ui/Reveal";
import { Parallax } from "@/components/ui/Parallax";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { ThreadsVisual } from "@/components/sections/ThreadsVisual";
import { PHOTOS } from "@/lib/photos";
import { SITE } from "@/lib/site";

export function About() {
  return (
    <section id="tentang" className="relative bg-white text-ink">
      <div className="mx-auto max-w-[1600px] px-5 py-20 md:px-10 md:py-32">
        <Reveal>
          <SectionLabel index="01" title="Tentang Kami" tone="light" />
        </Reveal>

        <div className="mt-10 grid gap-10 md:mt-16 md:grid-cols-12 md:gap-x-8">
          <div className="md:col-span-8">
            <RevealLines
              text="Bukan tentang siapa yang paling cepat."
              className="display text-[clamp(3.3rem,11.5vw,11.5rem)]"
              lines={[
                <>BUKAN TENTANG</>,
                <>SIAPA YANG</>,
                <span key="3">
                  PALING <span className="text-orange">CEPAT.</span>
                </span>,
              ]}
            />
            <Reveal delay={200}>
              <p className="display-wide mt-8 max-w-xl text-[1.5rem] leading-[1.05] text-ink md:mt-12 md:text-[2.1rem]">
                Tapi tentang siapa yang <span className="underline decoration-orange decoration-[5px] underline-offset-[7px]">terus melangkah.</span>
              </p>
            </Reveal>
          </div>

          <div className="md:col-span-4 md:pt-8">
            <Reveal delay={150} className="space-y-5 text-[1.02rem] leading-relaxed text-ink/80">
              <p>
                LOOMPATH mempertemukan orang-orang dengan latar belakang, kemampuan, dan tujuan yang berbeda melalui
                semangat olahraga.
              </p>
              <p>
                Kami percaya bahwa setiap perjalanan punya prosesnya sendiri. Ada yang baru memulai, ada yang sedang
                mengejar target, dan ada yang ingin menjadi versi dirinya yang lebih baik.
              </p>
              <p className="font-semibold text-ink">Di sini, semua perjalanan punya tempat.</p>
            </Reveal>
            <Reveal delay={250} className="group/photo mt-10 hidden md:block">
              <Parallax speed={-20}>
                <Photo slot={PHOTOS.about} sizes="30vw" className="aspect-[4/5] w-full" />
              </Parallax>
            </Reveal>
          </div>
        </div>

        {/* Loom + Path */}
        <div className="mt-20 md:mt-32">
          <Reveal>
            <p className="label mb-6 text-ink/50">Loom + Path</p>
          </Reveal>
          <ThreadsVisual />

          <div className="mt-10 grid gap-10 md:mt-14 md:grid-cols-2 md:gap-16">
            <Reveal className="border-t-2 border-ink pt-5">
              <p className="display text-[3.6rem] leading-none md:text-[5.2rem]">LOOM</p>
              <p className="mt-4 max-w-sm text-[1.05rem] leading-relaxed text-ink/75">
                Orang yang berbeda, cerita yang berbeda, terhubung menjadi satu.
              </p>
            </Reveal>
            <Reveal delay={120} className="border-t-2 border-orange pt-5">
              <p className="display text-[3.6rem] leading-none text-orange md:text-[5.2rem]">PATH</p>
              <p className="mt-4 max-w-sm text-[1.05rem] leading-relaxed text-ink/75">
                Setiap individu punya perjalanannya sendiri.
              </p>
            </Reveal>
          </div>

          <Reveal className="mt-16 md:mt-24">
            <p className="display-wide text-[clamp(1.7rem,5vw,3.6rem)] leading-[1] text-ink">{SITE.tagline}</p>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
