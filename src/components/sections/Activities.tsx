import { ArrowUpRight } from "lucide-react";
import { Photo } from "@/components/ui/Photo";
import { Reveal, RevealLines } from "@/components/ui/Reveal";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { PHOTOS } from "@/lib/photos";

const ACTIVITIES = [
  {
    no: "001",
    title: "RUN",
    desc: "Dari 5K pertama sampai maraton berikutnya.",
    slot: PHOTOS.activities.run,
    aspect: "aspect-[4/5]",
    indent: "md:ml-0",
  },
  {
    no: "002",
    title: "STRENGTH",
    desc: "Membangun kekuatan, disiplin, dan ketangguhan.",
    slot: PHOTOS.activities.strength,
    aspect: "aspect-[16/10]",
    indent: "md:ml-[4vw]",
  },
  {
    no: "003",
    title: "RIDE",
    desc: "Menjelajahi rute baru dan menempuh jarak baru bersama-sama.",
    slot: PHOTOS.activities.ride,
    aspect: "aspect-square",
    indent: "md:ml-[2vw]",
  },
  {
    no: "004",
    title: "SWIM",
    desc: "Membangun daya tahan, percaya diri, dan konsistensi di dalam air.",
    slot: PHOTOS.activities.swim,
    aspect: "aspect-[3/4]",
    indent: "md:ml-[8vw]",
  },
] as const;

export function Activities() {
  return (
    <section id="aktivitas" className="relative bg-ink">
      <div className="mx-auto max-w-[1600px] px-5 py-20 md:px-10 md:py-32">
        <Reveal>
          <SectionLabel index="02" title="Our Activities" />
        </Reveal>

        <RevealLines
          text="Bergerak dengan cara kita sendiri."
          className="display mt-10 text-[clamp(3.3rem,11vw,11rem)] text-white md:mt-16"
          lines={[
            <>BERGERAK DENGAN</>,
            <span key="2">
              CARA KITA <span className="text-orange">SENDIRI.</span>
            </span>,
          ]}
        />

        <ul className="mt-14 border-t border-white/20 md:mt-24">
          {ACTIVITIES.map((a) => (
            <li key={a.no} className="border-b border-white/20">
              <Reveal delay={60}>
                <article className="group/photo group/row grid grid-cols-12 items-start gap-x-4 gap-y-5 py-8 md:items-center md:py-12">
                  <p className="label col-span-2 pt-3 text-orange md:col-span-1 md:pt-0">{a.no}</p>

                  <h3
                    className={`display col-span-10 text-[clamp(4.2rem,17vw,5.5rem)] leading-[0.82] text-white transition-all duration-700 ease-[var(--ease-out-expo)] group-hover/row:translate-x-3 group-hover/row:text-orange md:col-span-6 md:text-[clamp(4.5rem,9.6vw,11rem)] md:group-hover/row:translate-x-6 ${a.indent}`}
                  >
                    {a.title}
                  </h3>

                  {/* photo — always visible on mobile, grows on hover on desktop */}
                  <div
                    className="col-span-10 col-start-3 order-last md:order-none md:col-span-2 md:col-start-auto md:w-full"
                  >
                    <Photo
                      slot={a.slot}
                      sizes="(min-width: 768px) 20vw, 80vw"
                      className={`${a.aspect} w-full transition-[transform] duration-700 ease-[var(--ease-out-expo)] md:w-full md:group-hover/row:scale-[1.12] md:group-hover/row:-rotate-2`}
                    />
                  </div>

                  <div className="col-span-10 col-start-3 flex items-start justify-between gap-4 md:col-span-3 md:col-start-auto md:justify-self-end">
                    <p className="max-w-[16rem] text-[0.98rem] leading-relaxed text-white/65">{a.desc}</p>
                    <ArrowUpRight
                      className="hidden h-6 w-6 shrink-0 text-white/30 transition-all duration-500 group-hover/row:-translate-y-1 group-hover/row:translate-x-1 group-hover/row:text-orange md:block"
                      aria-hidden="true"
                    />
                  </div>
                </article>
              </Reveal>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
