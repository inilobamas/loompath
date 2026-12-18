import { Parallax } from "@/components/ui/Parallax";
import { Photo } from "@/components/ui/Photo";
import { Reveal, RevealLines } from "@/components/ui/Reveal";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { PHOTOS } from "@/lib/photos";

/** Gallery layout: spans/aspects per slot, plus the visible caption. */
const LAYOUT = [
  { caption: "Latihan bersama", cls: "col-span-2 md:col-span-5", aspect: "aspect-[4/5]", speed: -18 },
  { caption: "Community run", cls: "col-span-2 md:col-span-7 md:mt-24", aspect: "aspect-[16/10]", speed: 14 },
  { caption: "Sesi strength", cls: "col-span-1 md:col-span-4", aspect: "aspect-square", speed: -10 },
  { caption: "Bersepeda", cls: "col-span-1 md:col-span-3 md:mt-20", aspect: "aspect-[3/4]", speed: 20 },
  { caption: "Berenang", cls: "col-span-1 md:col-span-5", aspect: "aspect-[4/3]", speed: -14 },
  { caption: "Momen candid", cls: "col-span-1 md:col-span-6 md:col-start-4", aspect: "aspect-[3/4] md:aspect-[16/9]", speed: 10 },
] as const;

export function Community() {
  return (
    <section id="komunitas" className="relative overflow-hidden bg-[#1d1d1d]">
      <div className="mx-auto max-w-[1600px] px-5 py-20 md:px-10 md:py-32">
        <Reveal>
          <SectionLabel index="03" title="The People" />
        </Reveal>

        <RevealLines
          text="Berbeda langkah, satu tujuan."
          className="display mt-10 text-[clamp(3.3rem,12.5vw,13rem)] text-white md:mt-16"
          lines={[
            <>BERBEDA LANGKAH,</>,
            <span key="2">
              SATU <span className="text-orange">TUJUAN.</span>
            </span>,
          ]}
        />

        <div className="mt-8 grid gap-6 md:mt-14 md:grid-cols-12">
          <Reveal delay={150} className="md:col-span-5 md:col-start-8">
            <p className="text-[1.05rem] leading-relaxed text-white/75 md:text-[1.15rem]">
              LOOMPATH bukan tentang menjadi yang terbaik di antara yang lain. Ini tentang menjadi lebih baik dari
              diri kita sebelumnya, sambil saling mendukung sepanjang perjalanan.
            </p>
          </Reveal>
        </div>

        <ul className="mt-14 grid grid-cols-2 gap-x-3 gap-y-8 md:mt-24 md:grid-cols-12 md:gap-x-6 md:gap-y-10">
          {PHOTOS.community.map((slot, i) => {
            const l = LAYOUT[i];
            return (
              <li key={slot.id} className={l.cls}>
                <Reveal delay={(i % 2) * 120} className="group/photo">
                  <Parallax speed={l.speed} desktopOnly>
                    <Photo
                      slot={slot}
                      compact
                      sizes="(min-width: 768px) 40vw, 50vw"
                      className={`${l.aspect} w-full`}
                    />
                    <p className="label mt-3 flex items-center gap-3 text-white/60">
                      <span className="text-orange">0{i + 1}</span>
                      {l.caption}
                    </p>
                  </Parallax>
                </Reveal>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
