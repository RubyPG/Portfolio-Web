import type { Metadata } from "next";
import { siteImage, type ShareImage } from "@/config/site";

interface SharedPage {
  /** From the portfolio's root; the layout adds the public address. */
  path: string;
  title: string;
  description: string;
  image?: ShareImage;
}

/** A page that can be shared: its own address, text and picture. */
export function pageMetadata({
  path,
  title,
  description,
  image = siteImage,
}: SharedPage): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      locale: "es_ES",
      siteName: "RubenPG",
      url: path,
      title,
      description,
      images: image,
    },
    twitter: { card: "summary_large_image" },
  };
}
