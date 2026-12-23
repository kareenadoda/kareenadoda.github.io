import Image from "next/image";
import { aiSkills, education, productSkills, skills } from "@/lib/profile";
import { CurrentFavouriteSongSection } from "@/components/sections/CurrentFavouriteSongSection";
import { PanelHeading, WidePanel } from "@/components/sections/WidePanel";

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <section className="grid gap-x-8 gap-y-4 border-t-2 border-[var(--color-ink)]/15 py-7 lg:grid-cols-[15.5rem_minmax(0,1fr)]">
      <h3 className="font-display text-2xl font-bold leading-tight tracking-tight">{label}</h3>
      <div className="min-w-0">{children}</div>
    </section>
  );
}

/** Skills in one flowing line. The one under the cursor swells, and its
    neighbours a little too. It's a transform, so nothing jumps to a new line. */
function Pointers({ items }: { items: readonly string[] }) {
  return (
    <ul className="flex flex-wrap gap-x-6 gap-y-1.5 text-[18px] leading-snug">
      {items.map((item) => (
        <li
          key={item}
          className="relative cursor-default py-0.5 transition-[scale,color] duration-200 ease-out before:mr-2 before:text-[var(--color-rose-ink)] before:content-['•'] hover:z-10 hover:scale-130 hover:text-[var(--color-rose-ink)] has-[+li:hover]:scale-108 [li:hover+&]:scale-108"
        >
          {item}
        </li>
      ))}
    </ul>
  );
}

export function AboutSection() {
  return (
    <WidePanel color="#fff6d6">
      <div className="mb-8">
        <PanelHeading>About Me</PanelHeading>
      </div>

      <Row label="Education">
        <div className="flex flex-wrap items-start justify-between gap-x-10 gap-y-5">
          <div className="flex items-start gap-4">
            <Image src={education.logo} alt={education.logoAlt} width={56} height={56} className="size-14 object-contain" />
            <div className="text-[17px] leading-relaxed">
              <p className="text-xl font-bold leading-tight">{education.school}</p>
              <p className="mt-1">{education.degree}</p>
              <p>{education.minor}</p>
            </div>
          </div>
          <dl className="flex gap-10">
            {[
              ["Graduating", education.graduation],
              ["GPA", education.gpa],
            ].map(([label, value]) => (
              <div key={label} className="flex flex-col-reverse">
                <dt className="text-[16px]">{label}</dt>
                <dd className="font-display text-2xl font-bold leading-tight tracking-tight sm:text-3xl">{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </Row>

      <Row label="Technical Skills">
        <Pointers items={skills} />
      </Row>
      <Row label="AI Skills">
        <Pointers items={aiSkills} />
      </Row>
      <Row label="Product Skills">
        <Pointers items={productSkills} />
      </Row>
      <Row label="Focus">
        <p className="text-[17px] leading-relaxed">
          Full-stack · AI · Product · Cache-Augmented Generation (CAG) · Context management
        </p>
      </Row>
      <Row label="Currently">
        <p className="text-[17px]">Rutgers CS &apos;27</p>
      </Row>
      <Row label="Current Favourite Songs">
        <CurrentFavouriteSongSection />
      </Row>
    </WidePanel>
  );
}
