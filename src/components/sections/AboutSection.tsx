"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { aiSkills, education, productSkills, skills } from "@/lib/profile";
import { LabelTag } from "@/components/scrapbook/LabelTag";
import { SectionHeading } from "@/components/sections/SectionHeading";
import { SkillsChips } from "@/components/sections/SkillsChips";
import { CurrentFavouriteSongSection } from "@/components/sections/CurrentFavouriteSongSection";
const fadeUp = {
  hidden: { opacity: 0, y: 12 },
  show: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.08, duration: 0.4 },
  }),
};

export function AboutSection() {
  return (
    <div className="space-y-6">
      <SectionHeading>About Me</SectionHeading>

      <motion.div
        custom={0}
        variants={fadeUp}
        initial="hidden"
        animate="show"
        className="matte-paper border-soft p-4"
      >
        <LabelTag color="pink" className="mb-3">
          Education
        </LabelTag>
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <p className="font-display font-bold">{education.school}</p>
            <p className="mt-1 font-hand text-sm">{education.degree}</p>
            <p className="font-hand text-sm text-[var(--color-muted)]">
              {education.minor}
            </p>
          </div>
          <div className="flex shrink-0 flex-col items-end gap-2">
            <Image
              src={education.logo}
              alt={education.logoAlt}
              width={40}
              height={40}
              className="-mt-1 h-9 w-9 object-contain sm:h-10 sm:w-10"
            />
            <div className="flex gap-2">
              <LabelTag color="yellow" className="!text-xs">
                {education.graduation}
              </LabelTag>
              <LabelTag color="yellow" className="!text-xs">
                GPA {education.gpa}
              </LabelTag>
            </div>
          </div>
        </div>
      </motion.div>

      <motion.div
        custom={1}
        variants={fadeUp}
        initial="hidden"
        animate="show"
        className="space-y-3"
      >
        <LabelTag color="pink">Technical Skills</LabelTag>
        <SkillsChips items={skills} />
        <LabelTag color="yellow">AI Skills</LabelTag>
        <SkillsChips items={aiSkills} />
        <LabelTag color="pink">Product Skills</LabelTag>
        <SkillsChips items={productSkills} />
      </motion.div>

      <motion.div
        custom={2}
        variants={fadeUp}
        initial="hidden"
        animate="show"
        className="grid gap-3 sm:grid-cols-2"
      >
        {[
          {
            label: "Focus",
            value:
              "Full-stack · AI · Product · Cache-Augmented Generation (CAG) · Context management",
          },
          { label: "Currently", value: "Rutgers CS '27" },
        ].map((item) => (
          <div
            key={item.label}
            className="matte-paper border-soft-dashed px-4 py-3"
          >
            <LabelTag color="pink" className="!px-2 !py-0.5 !text-xs">
              {item.label}
            </LabelTag>
            <p className="mt-2 font-hand text-base font-medium">{item.value}</p>
          </div>
        ))}
      </motion.div>

      <motion.div
        custom={3}
        variants={fadeUp}
        initial="hidden"
        animate="show"
        className="matte-paper border-soft p-4"
      >
        <CurrentFavouriteSongSection />
      </motion.div>
    </div>
  );
}
