// Types for devices.mjs, for the TypeScript that reads it (home/)
export type Range = "mobile" | "tablet" | "tablet-wide" | "desktop"
export const RANGES: Record<Range, string>
export const rangeOf: (px: number) => Range
