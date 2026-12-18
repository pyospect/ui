import { WashLab } from "@/components/ui/wash-lab"
import wash from "@/components/ui/wash-lab.module.css"
import styles from "./Lab.module.css"

export function Lab() {
  // The hosted shell omits the package's onboarder copy; installed versions are unchanged.
  return (
    <div className={styles.shell}>
      <h1 className={`site-heading brand-heading ${styles.title}`}>배경 실험실</h1>
      <WashLab className="site-lab" />
      <style>{`
        .${styles.shell} .${wash.heading},
        .${styles.shell} .${wash.variantDescription},
        .${styles.shell} .${wash.paletteEditor} > p,
        .${styles.shell} .${wash.library} > p,
        .${styles.shell} .${wash.notes} > div:first-child,
        .${styles.shell} .${wash.notes} p { display: none; }
        .${styles.shell} .${wash.notes} { grid-template-columns: minmax(0, 1fr); }
      `}</style>
    </div>
  )
}
