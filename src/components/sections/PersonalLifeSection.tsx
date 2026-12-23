import Image from "next/image";
import { personalLifeRows, type LifePhoto } from "@/lib/personal-life";
import { PanelHeading, WidePanel } from "@/components/sections/WidePanel";

const shape = (row: LifePhoto[]) => row.reduce((sum, { size: [w, h] }) => sum + w / h, 0);

/**
 * A full-width photo wall. In each row a photo's width follows its shape, so
 * they all end up the same height with nothing cropped. Phones get two columns.
 */
export function PersonalLifeSection() {
  return (
    <WidePanel color="#fffdfb">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <PanelHeading>Personal Life</PanelHeading>
        <p className="text-[17px] text-[var(--color-muted)]">More coming soon…</p>
      </div>
      <div className="mt-8 columns-2 gap-3 sm:flex sm:columns-auto sm:flex-col sm:gap-4">
        {personalLifeRows.map((row, i) => (
          <div key={i} className="contents sm:flex sm:gap-4">
            {row.map(({ image, alt, size: [w, h] }) => (
              <div key={image} className="mb-3 break-inside-avoid sm:mb-0 sm:min-w-0" style={{ flex: `${w / h} 1 0` }}>
                <Image
                  src={image}
                  alt={alt}
                  width={w}
                  height={h}
                  className="h-auto w-full rounded-[1.25rem] transition-transform duration-300 hover:scale-[1.015] sm:rounded-[1.6rem]"
                />
              </div>
            ))}
            {/* Fills up a shorter row, so its photos don't grow to fit. */}
            {shape(row) < shape(personalLifeRows[0]) && (
              <div aria-hidden className="hidden sm:block" style={{ flex: `${shape(personalLifeRows[0]) - shape(row)} 1 0` }} />
            )}
          </div>
        ))}
      </div>
    </WidePanel>
  );
}
