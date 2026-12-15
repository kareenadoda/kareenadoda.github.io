import type { CSSProperties } from "react";

/**
 * Section text, bigger than the site's usual sizes: body text and chips about
 * 2px up, subheadings 2-4px. The big page titles use their own sizes, so they
 * stay as they are. Set as CSS variables, so it applies to everything inside.
 */
export const SECTION_TEXT = {
  "--text-xs": "0.875rem", // 12 -> 14px
  "--text-sm": "1rem", // 14 -> 16px
  "--text-base": "1.125rem", // 16 -> 18px
  "--text-lg": "1.25rem", // 18 -> 20px
  "--text-xl": "1.375rem", // 20 -> 22px
  "--text-2xl": "1.625rem", // 24 -> 26px
} as CSSProperties;
