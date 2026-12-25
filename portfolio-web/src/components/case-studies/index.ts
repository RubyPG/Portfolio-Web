import type { ComponentType } from "react";

export interface CaseStudyProps {
  /** False while the sheet closes: sound and automatic motion must stop. */
  active: boolean;
  /** Leaves the project for the contact section. */
  onContact?: () => void;
}

/**
 * Projects with their own presentation; the others use the shared template.
 * Each one ships its code and pictures apart, and only loads them when it is
 * opened. Its styles do travel with the page.
 */
const loaders: Record<
  string,
  () => Promise<{ default: ComponentType<CaseStudyProps> }>
> = {
  "loops-grooves": () => import("./loops-grooves/LoopsCase"),
};

export const hasCaseStudy = (slug: string) => slug in loaders;

export const loadCaseStudy = (slug: string) =>
  loaders[slug]().then((module) => module.default);

/** Request the chunk while the project is being chosen. */
export function preloadCaseStudy(slug: string) {
  // A failed preload is retried, and reported, when the project opens.
  if (hasCaseStudy(slug)) loadCaseStudy(slug).catch(() => {});
}
