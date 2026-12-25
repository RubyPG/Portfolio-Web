import type { Metadata } from "next";
import { preload } from "react-dom";
import { projects, projectTitle } from "@/data/projects";
import { pageMetadata } from "@/lib/page-metadata";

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
  return pageMetadata({
    path: `/${slug}/`,
    title: projectTitle(project),
    description: share?.description ?? project.description,
    image: share?.image,
  });
}

/** The layout draws the portfolio; this address opens it at a project. */
export default async function ProjectPage(props: ProjectPageProps) {
  const { preview } = await readProject(props);
  preload(preview.src, { as: "image" });
  return null;
}
