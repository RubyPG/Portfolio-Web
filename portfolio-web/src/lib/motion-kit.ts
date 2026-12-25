/**
 * Everything that needs Anime.js lives behind this module. It is only reached
 * through `loadMotion()`, so Anime.js ships in its own lazily requested chunk.
 */
export { animate, createTimeline, eases, stagger } from "animejs";
export { createSceneClock } from "@/lib/scene-clock";
export { createEnvironmentTransition } from "@/components/animations/environment-transition";
