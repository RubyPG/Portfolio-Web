import { assetPath } from "@/lib/asset-path";
import { getProjectMedia } from "@/lib/project-media";

export interface Project {
  slug: string;
  title: string;
  category: string;
  description: string;
  image: string;
  imageAlt: string;
  preview: { src: string; alt: string; width: number; height: number };
  problem: string;
  contribution: string;
  /**
   * Provisional copy for the shared detail template, visibly marked in the UI.
   * Projects with their own presentation do not need it.
   */
  detailNote?: string;
  technologies: string[];
  /** How its page introduces itself when someone shares the link. */
  share?: {
    title: string;
    description: string;
    /** Relative to the public address, which the metadata adds. */
    image: { url: string; width: number; height: number; alt: string };
  };
}

const projectDefinitions: Project[] = [
  {
    slug: "sophos",
    title: "Sophos",
    category: "IA personal",
    description: "Un segundo cerebro personal con inteligencia artificial.",
    image: assetPath("/images/projects/sophos.svg"),
    imageAlt: "Logotipo de Sophos, Segundo Cerebro de IA personal",
    preview: {
      src: assetPath("/images/projects/capturas/sin-captura.svg"),
      alt: "Captura de Sophos pendiente",
      width: 1600,
      height: 1000,
    },
    problem: "Un segundo cerebro personal con inteligencia artificial.",
    contribution: "Diseño y desarrollo completos.",
    detailNote:
      "Ideas, notas y conexiones. Un lugar al que volver y seguir pensando.",
    technologies: [],
  },
  {
    slug: "loops-grooves",
    title: "Loops n’ Grooves",
    category: "E-commerce musical",
    description:
      "Una tienda de música para descargar, con pagos, panel de gestión y cuatro idiomas. La web es Next.js; WordPress y WooCommerce llevan los pedidos.",
    image: assetPath("/images/projects/loops-grooves.svg"),
    imageAlt:
      "Logotipo de Loops n’ Grooves: las letras LnG en azul entre dos barras de sonido",
    preview: {
      src: assetPath("/images/projects/capturas/sin-captura.svg"),
      alt: "Captura de Loops n’ Grooves pendiente",
      width: 1600,
      height: 1000,
    },
    problem:
      "Escuchar, comprar y descargar música. Y detrás, un panel para llevar la tienda sin tocar código.",
    contribution: "Diseño y desarrollo completos, con Claude Code.",
    technologies: ["Next.js", "TypeScript", "WooCommerce", "Stripe"],
    share: {
      title: "Loops n’ Grooves: una tienda rehecha en 12 días",
      description:
        "Qué hace la tienda, cómo trabajo con Claude y qué decisiones son mías. Con la música de sus 176 commits.",
      image: {
        url: "/media/projects/loops-grooves/caso/compartir.jpg",
        width: 1200,
        height: 630,
        alt: "Loops n’ Grooves, una tienda rehecha en 12 días, en el ordenador y en el móvil",
      },
    },
  },
];

export const projects: Project[] = projectDefinitions.map((project) => {
  const cover = getProjectMedia(project.slug).find(
    (item) => item.type === "image",
  );
  return cover
    ? {
        ...project,
        preview: {
          ...project.preview,
          src: cover.src,
          alt: `Vista previa de ${project.title}`,
        },
      }
    : project;
});

/** Tab title of a project's page. */
export const projectTitle = ({ title, share }: Project) =>
  `${share?.title ?? title} · RubenPG`;
