import { siteDescription, siteTitle } from "@/config/site";
import { pageMetadata } from "@/lib/page-metadata";

export const metadata = pageMetadata({
  path: "/",
  title: siteTitle,
  description: siteDescription,
});

/** The layout draws the portfolio; this address opens it at the Hero. */
export default function Home() {
  return null;
}
