export const siteTitle = "RubenPG — Full Stack Developer";

/**
 * Public address, for what leaves the site: shared links and their pictures.
 * The deployment sets the origin, so a custom domain needs no change here.
 */
export const siteUrl = `${process.env.SITE_ORIGIN ?? "https://rubypg.github.io"}${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}`;
