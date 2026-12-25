import { projects } from "@/data/projects";
import { assetPath } from "@/lib/asset-path";

/** The portfolio itself; its sections are anchors of this page. */
export const homePath = assetPath("/");

/** Every project is also a page: its address opens its sheet directly. */
export const projectPath = (slug: string) => assetPath(`/${slug}/`);

/** Index of the project that an address names, or -1. */
export function findProject(pathname: string) {
  const address = pathname.replace(/\/*$/, "/");
  return projects.findIndex(({ slug }) => projectPath(slug) === address);
}

/** Adds the project's address, so the browser's back button closes it. */
export function enterProject(slug: string) {
  if (projects[findProject(window.location.pathname)]?.slug === slug) return;
  window.history.pushState(
    { ...window.history.state, overMap: true },
    "",
    `${projectPath(slug)}${window.location.search}`,
  );
}

/**
 * Returns to the map's address: one step back if the project was opened from
 * it, or in place for a visitor who came straight to the project.
 */
export function leaveProject() {
  if (window.history.state?.overMap) window.history.back();
  else
    window.history.replaceState(
      window.history.state,
      "",
      `${homePath}${window.location.search}#proyectos`,
    );
}

interface AddressView {
  openProject(index: number): void;
  /** False when there is no project to close. */
  closeProject(instant: boolean): boolean;
  showSection(anchor: string): void;
}

/** Shows what the address says: on arrival, and on every step back or forward. */
export function followAddress(view: AddressView) {
  const follow = (event?: PopStateEvent) => {
    const index = findProject(window.location.pathname);
    if (index >= 0) view.openProject(index);
    else if (
      event &&
      // A swipe has already shown the page behind: do not animate it again.
      !view.closeProject(Boolean(event.hasUAVisualTransition))
    )
      view.showSection(window.location.hash.slice(1));
  };
  follow();
  window.addEventListener("popstate", follow);
  return () => window.removeEventListener("popstate", follow);
}
