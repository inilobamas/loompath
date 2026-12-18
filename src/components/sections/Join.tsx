import Image from "next/image";
import { LinkButton } from "@/components/ui/LinkButton";
import { Reveal, RevealLines } from "@/components/ui/Reveal";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { Parallax } from "@/components/ui/Parallax";
import { JOIN_URL, LINKS, SITE } from "@/lib/site";

export function Join() {
  return (
    <section id="bergabung" className="relative overflow-hidden bg-orange text-ink">
      {/* decorative brand mark (official asset) */}
      <Parallax speed={-60} className="pointer-events-none absolute -right-[18%] top-[6%] w-[78%] md:-right-[6%] md:top-[10%] md:w-[44%]">
        <Image
          src="/brand/loompath-eyes.png"
          alt=""
          width={740}
          height={460}
          sizes="(min-width: 768px) 44vw, 78vw"
          className="h-auto w-full opacity-[0.16] mix-blend-multiply"
        />
      </Parallax>

      <div className="relative mx-auto max-w-[1600px] px-5 py-20 md:px-10 md:py-36">
        <Reveal>
          <SectionLabel index="05" title="Bergabung" tone="light" accentClass="text-ink" />
        </Reveal>

        <RevealLines
          text="Your journey has a place here."
          className="display mt-10 text-[clamp(3.6rem,15vw,15.5rem)] md:mt-16"
          lines={[<>YOUR</>, <>JOURNEY HAS</>, <>A PLACE HERE.</>]}
        />

        <div className="mt-10 grid gap-10 md:mt-16 md:grid-cols-12">
          <Reveal delay={150} className="md:col-span-5">
            <p className="text-[1.1rem] leading-relaxed md:text-[1.25rem]">
              Mau mulai berlari, membangun kekuatan, mencoba olahraga baru, atau sekadar mencari teman untuk tetap
              aktif?
            </p>
            <p className="display-wide mt-5 text-[1.6rem] leading-tight md:text-[2rem]">
              Ada tempat untukmu di LOOMPATH.
            </p>
          </Reveal>

          <Reveal delay={260} className="flex flex-col gap-3 md:col-span-6 md:col-start-7 md:items-start">
            <LinkButton href={JOIN_URL} variant="ink" className="w-full md:w-auto md:min-w-[22rem]">
              KENALI KAMI LEBIH DEKAT
            </LinkButton>
            <LinkButton href={LINKS.instagram} variant="outlineInk" className="w-full md:w-auto md:min-w-[22rem]">
              FOLLOW OUR JOURNEY
            </LinkButton>
            <p className="label mt-4 text-ink/70">
              {SITE.tagline} {SITE.hashtag}
            </p>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
