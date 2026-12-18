import { Reveal, RevealLines } from "@/components/ui/Reveal";
import { SectionLabel } from "@/components/ui/SectionLabel";

const VALUES: { no: string; lines: string[]; text: string; accent: string }[] = [
  { no: "01", lines: ["NO PACE IS", "WORTH YOUR", "HEALTH."], text: "No pace is worth your health.", accent: "HEALTH." },
  {
    no: "02",
    lines: ["SAFETY IS", "EVERYONE’S", "RESPONSIBILITY."],
    text: "Safety is everyone’s responsibility.",
    accent: "RESPONSIBILITY.",
  },
  { no: "03", lines: ["NO ONE", "GETS LEFT", "BEHIND."], text: "No one gets left behind.", accent: "BEHIND." },
  { no: "04", lines: ["PROGRESS IS", "PERSONAL."], text: "Progress is personal.", accent: "PERSONAL." },
];

export function Values() {
  return (
    <section id="nilai" className="relative bg-white text-ink">
      <div className="mx-auto max-w-[1600px] px-5 py-20 md:px-10 md:py-32">
        <Reveal>
          <SectionLabel index="04" title="What We Believe" tone="light" />
        </Reveal>

        <ol className="mt-10 md:mt-16">
          {VALUES.map((v) => (
            <li key={v.no} className="grid grid-cols-12 gap-x-4 border-t-2 border-ink py-8 md:py-14">
              <p className="label col-span-12 mb-4 text-orange md:col-span-1 md:mb-0 md:pt-4">{v.no}</p>
              <RevealLines
                as="p"
                text={v.text}
                className="display col-span-12 text-[clamp(2.6rem,11.2vw,10.5rem)] md:col-span-11"
                lines={v.lines.map((line, idx) =>
                  idx === v.lines.length - 1 ? (
                    <span key={idx} className="text-orange">
                      {line}
                    </span>
                  ) : (
                    <span key={idx}>{line}</span>
                  ),
                )}
              />
            </li>
          ))}
        </ol>

        <Reveal className="border-t-2 border-ink pt-6 md:pt-10">
          <p className="max-w-2xl text-[1.05rem] leading-relaxed text-ink/75 md:text-[1.2rem]">
            Kesehatan, keterbukaan, konsistensi, dan komunitas lebih penting daripada kompetisi. Kemampuan boleh
            berbeda, kita tetap satu komunitas.
          </p>
        </Reveal>
      </div>
    </section>
  );
}
