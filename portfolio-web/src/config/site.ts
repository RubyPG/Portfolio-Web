export const siteTitle = "RubenPG — Full Stack Developer";
export const siteDescription =
  "Portfolio personal de RubenPG, Full Stack Developer.";

/**
 * Public address, for what leaves the site: shared links and their pictures.
 * The deployment sets the origin, so a custom domain needs no change here.
 */
export const siteUrl = `${process.env.SITE_ORIGIN ?? "https://rubypg.github.io"}${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}`;

/** What networks and messaging apps show next to a shared link. */
export interface ShareImage {
  /** Relative to the public address, which the metadata adds. */
  url: string;
  width: number;
  height: number;
  alt: string;
}

/** The Hero itself, for every page without a picture of its own. */
export const siteImage: ShareImage = {
  url: "/images/compartir.jpg",
  width: 1200,
  height: 630,
  alt: "Retrato de Rubén entre las palabras Fullstack Developer, con su firma",
};
