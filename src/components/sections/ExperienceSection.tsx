"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { experiences } from "@/lib/profile";
import { LabelTag } from "@/components/scrapbook/LabelTag";
import { SectionHeading } from "@/components/sections/SectionHeading";
import { StickyNote } from "@/components/scrapbook/StickyNote";
import { SpotlightGallery } from "@/components/scrapbook/SpotlightGallery";
import { WashiTape } from "@/components/scrapbook/WashiTape";
import { FlipStory } from "@/components/scrapbook/FlipStory";
import { stories } from "@/lib/stories";

function ExperienceCard({
  entry,
  index,
}: {
  entry: (typeof experiences)[0];
  index: number;
}) {
  const noteColor = index % 2 === 0 ? "yellow" : "white";

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.06, duration: 0.35 }}
    >
      <FlipStory
        story={stories[entry.id]}
        title={entry.organization}
        subtitle={entry.role}
        period={entry.period}
        color={noteColor}
      >
      <StickyNote
        color={noteColor}
        variant={entry.kind === "club" ? "dashed" : "plain"}
        className="!p-4 !pb-8"
      >
        {entry.gallery && entry.gallery.length >= 2 && (
          <SpotlightGallery photos={entry.gallery} />
        )}

        {entry.image && !entry.gallery && (
          <div className="relative mb-4">
            <WashiTape
              variant="pink-stripe"
              className="absolute -top-2.5 left-4 z-20 w-14"
              rotation={-5}
            />
            <div
              className="border-soft relative overflow-hidden rounded-[var(--radius-soft-sm)] bg-white p-1.5 shadow-paper-sm"
              style={{ rotate: "-1deg" }}
            >
              <div className="relative aspect-[16/10] w-full overflow-hidden">
                <Image
                  src={entry.image}
                  alt={entry.imageAlt ?? entry.organization}
                  fill
                  className="object-cover object-[center_28%]"
                  sizes="(max-width: 640px) 90vw, 480px"
                />
              </div>
            </div>
          </div>
        )}

        <div className="flex flex-wrap items-baseline justify-between gap-x-3">
          <h3 className="font-display text-[1.25rem] font-bold leading-tight sm:text-[1.375rem]">
            {entry.organization}
          </h3>
          {entry.location && (
            <p className="font-hand text-[0.875rem] text-[var(--color-muted)]">
              {entry.location}
            </p>
          )}
        </div>
        <div className="mt-1 flex flex-wrap items-baseline justify-between gap-x-3">
          <p className="font-display text-[1.125rem] font-semibold">{entry.role}</p>
          <p className="font-hand text-[0.9rem] text-[var(--color-muted)]">{entry.period}</p>
        </div>
        <ul className="mt-3 space-y-1.5">
          {entry.bullets.map((bullet) => (
            <li
              key={bullet.slice(0, 40)}
              className="font-hand text-[1.0625rem] leading-snug text-[var(--color-muted)] before:mr-1.5 before:content-['•']"
            >
              {bullet}
            </li>
          ))}
        </ul>
      </StickyNote>
      </FlipStory>
    </motion.div>
  );
}

export function ExperienceSection() {
  const work = experiences.filter((e) => e.kind === "work");
  const clubs = experiences.filter((e) => e.kind === "club");

  return (
    <div className="space-y-6">
      <SectionHeading>Experience</SectionHeading>

      <div className="space-y-4">
        {work.map((entry, i) => (
          <ExperienceCard key={entry.id} entry={entry} index={i} />
        ))}
      </div>

      <div className="space-y-4">
        <LabelTag color="yellow">Clubs & Leadership</LabelTag>
        {clubs.map((entry, i) => (
          <ExperienceCard key={entry.id} entry={entry} index={i + work.length} />
        ))}
      </div>
    </div>
  );
}
