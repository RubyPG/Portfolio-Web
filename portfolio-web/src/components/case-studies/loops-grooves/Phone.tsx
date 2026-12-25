import type { ReactNode, Ref } from "react";
import styles from "./Phone.module.css";

/** A plain phone body; its frame scales with whatever width it is given. */
export function Phone({
  className,
  ref,
  children,
}: {
  className?: string;
  ref?: Ref<HTMLDivElement>;
  children: ReactNode;
}) {
  return (
    <div
      ref={ref}
      className={`${styles.phone}${className ? ` ${className}` : ""}`}
    >
      <div className={styles.body}>
        <div className={styles.glass}>{children}</div>
      </div>
    </div>
  );
}
