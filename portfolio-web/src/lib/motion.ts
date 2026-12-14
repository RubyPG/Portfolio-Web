import type * as Kit from "@/lib/motion-kit";

/** Anime.js plus the project's motion helpers, loaded on demand. */
export type MotionKit = typeof Kit;

let loaded: MotionKit | null = null;
let pending: Promise<MotionKit> | null = null;

/** Request the motion chunk once; later calls share the same promise. */
export function loadMotion(): Promise<MotionKit> {
  pending ??= import("@/lib/motion-kit").then(
    (kit) => (loaded = kit),
    (error: unknown) => {
      // A failed network request may succeed on the next attempt.
      pending = null;
      throw error;
    },
  );
  return pending;
}

/** The motion kit if it has already arrived, so ready scenes can start synchronously. */
export function loadedMotion(): MotionKit | null {
  return loaded;
}
