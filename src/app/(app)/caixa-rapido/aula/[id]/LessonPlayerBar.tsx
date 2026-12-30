"use client";

import styles from "./aula.module.css";

export function LessonPlayerBar({
  displayNumber,
  total,
  duration,
}: {
  displayNumber: number;
  total: number;
  duration: string;
}) {
  return (
    <div className={styles.playBar}>
      <span>
        Aula {displayNumber} de {total}
      </span>
      <div className={styles.playScrubber}>
        <div className={styles.playScrubberFill} />
      </div>
      <span className={styles.playTime}>{duration}</span>
    </div>
  );
}
