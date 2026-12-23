import type { CSSProperties } from "react";
import { LabelTag } from "@/components/scrapbook/LabelTag";

export type FeatureNote = {
  brand: string;
  platform?: string;
  title: string;
  body: string;
};

type NoteGroup = {
  label: string;
  color: "pink" | "yellow";
  notes: FeatureNote[];
};

const tilts = [-1.6, 1.3, 0.8, -1.1, 1.7, -0.7];

function PinnedNote({ note, color, index }: { note: FeatureNote; color: NoteGroup["color"]; index: number }) {
  return (
    <li
      className={`bulletin-note relative rounded-md px-5 pb-5 pt-7 shadow-[0_6px_14px_rgba(70,45,20,0.25)] ${
        color === "pink" ? "matte-pink" : "matte-yellow"
      }`}
      style={
        {
          "--tilt": `${tilts[index % tilts.length]}deg`,
          // Different speeds and starting points, so the notes don't bob in step.
          "--float-time": `${5 + (index % 4) * 0.8}s`,
          "--float-delay": `${index * -1.3}s`,
        } as CSSProperties
      }
    >
      <span
        className="absolute left-1/2 top-2 h-3.5 w-3.5 -translate-x-1/2 rounded-full bg-[radial-gradient(circle_at_35%_30%,#f3a9c2,#a14467_70%)] shadow-[1px_3px_3px_rgba(0,0,0,0.3)]"
        aria-hidden
      />
      <p className="text-xs font-bold uppercase tracking-wide text-[#8a3556]">
        {note.brand}
        {note.platform && ` · ${note.platform}`}
      </p>
      <h3 className="mt-1 font-display text-lg font-bold leading-snug text-[var(--color-ink)]">{note.title}</h3>
      <p className="mt-2 font-hand text-sm leading-relaxed text-[var(--color-muted)]">{note.body}</p>
    </li>
  );
}

/** Put each note in whichever column is shorter so far, judging by its text. */
function splitColumns(notes: FeatureNote[]) {
  const columns: { note: FeatureNote; index: number }[][] = [[], []];
  const lengths = [0, 0];
  notes.forEach((note, index) => {
    const shorter = lengths[1] < lengths[0] ? 1 : 0;
    columns[shorter].push({ note, index });
    lengths[shorter] += note.body.length + 130; // 130 ≈ the title, pin and padding
  });
  return columns;
}

/** A bulletin board of feature ideas, pinned up in two loose columns. */
export function FeatureBoard({ groups }: { groups: NoteGroup[] }) {
  return (
    <div className="bulletin-board space-y-10 px-4 py-7 sm:px-6">
      {groups.map((group) => (
        <section key={group.label}>
          <LabelTag color={group.color}>{group.label}</LabelTag>
          <div className="mt-5 flex flex-col gap-6 sm:flex-row sm:items-start">
            {splitColumns(group.notes).map((column, c) => (
              <ul key={c} className={`min-w-0 flex-1 space-y-6 ${c ? "sm:mt-8" : ""}`}>
                {column.map(({ note, index }) => (
                  <PinnedNote key={note.title} note={note} color={group.color} index={index} />
                ))}
              </ul>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
