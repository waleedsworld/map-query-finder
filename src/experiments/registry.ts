import type { Experiment } from "@/lib/experiments";

/**
 * Central registry of live experiments. Keeping definitions in one place makes
 * it easy to audit what is running and to reuse ids consistently across the app.
 */

/** Primary landing-page CTA copy test. */
export const CTA_COPY_EXPERIMENT = {
  id: "home_cta_copy",
  variants: ["control", "action"] as const,
} satisfies Experiment<"control" | "action">;

export type CtaCopyVariant = (typeof CTA_COPY_EXPERIMENT.variants)[number];
