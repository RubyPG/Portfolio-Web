import type { Metadata } from "next";
import { preload } from "react-dom";
import { projects, projectTitle } from "@/data/projects";

interface ProjectPageProps {
  params: Promise<{ project: string }>;
}

/** The projects of the map are the only pages here. */
export const dynamicParams = false;

export const generateStaticParams = () =>
  projects.map(({ slug }) => ({ project: slug }));

async function readProject({ params }: ProjectPageProps) {
  const { project: slug } = await params;
  return projects.find((project) => project.slug === slug)!;
}

export async function generateMetadata(
  props: ProjectPageProps,
): Promise<Metadata> {
  const project = await readProject(props);
  const { slug, share } = project;
  const title = projectTitle(project);
  const description = share?.description ?? project.description;
  // Addresses are completed with the public one, set in the layout.
  const url = `/${slug}/`;
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: "website",
      locale: "es_ES",
      siteName: "RubenPG",
      url,
      title,
      description,
      images: share?.image,
    },
    twitter: { card: share ? "summary_large_image" : "summary" },
  };
}

/** The layout draws the portfolio; this address opens it at a project. */
export default async function ProjectPage(props: ProjectPageProps) {
  const { preview } = await readProject(props);
  preload(preview.src, { as: "image" });
  return null;
}
