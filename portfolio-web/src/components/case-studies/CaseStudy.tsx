"use client";

import { useEffect, useState, type ComponentType } from "react";
import type { Project } from "@/data/projects";
import { loadCaseStudy, type CaseStudyProps } from "./index";
import styles from "./CaseStudy.module.css";

type State =
  | { status: "loading" | "failed" }
  | { status: "ready"; Presentation: ComponentType<CaseStudyProps> };

/** Loads a project's presentation; without it, its summary is still readable. */
export function CaseStudy({
  project,
  ...props
}: CaseStudyProps & { project: Project }) {
  const [state, setState] = useState<State>({ status: "loading" });
  useEffect(() => {
    let current = true;
    loadCaseStudy(project.slug).then(
      (Presentation) => {
        if (current) setState({ status: "ready", Presentation });
      },
      () => {
        if (current) setState({ status: "failed" });
      },
    );
    return () => {
      current = false;
    };
  }, [project.slug]);

  if (state.status === "ready") return <state.Presentation {...props} />;
  if (state.status === "loading")
    return <p className={styles.loading}>Cargando la presentación…</p>;
  return (
    <div className={styles.summary}>
      <p className={styles.description}>{project.description}</p>
      <p>{project.contribution}</p>
      <p>{project.technologies.join(", ")}</p>
      <p>
        La presentación no se ha podido cargar. Recarga la página para verla.
      </p>
    </div>
  );
}
