"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowRight } from "lucide-react";
import styles from "./PhaseHub.module.css";

export interface PhaseHubSection {
  id: string;
  chipLabel: string;
  title: string;
  description: string;
  statLabel: string;
  previewSummary: string;
  ctaLabel: string;
  href: string;
}

export function PhaseHub({
  phaseLabel,
  firstName,
  phaseName,
  lead,
  sections,
  closingTitle,
  closingText,
  closingCtaLabel,
  closingHref,
}: {
  phaseLabel: string;
  firstName: string;
  phaseName: string;
  lead: string;
  sections: PhaseHubSection[];
  closingTitle: string;
  closingText: string;
  closingCtaLabel: string;
  closingHref: string;
}) {
  const [fillScale, setFillScale] = useState(0.22);
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => {
      const el = containerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const total = Math.max(1, el.offsetHeight - window.innerHeight * 0.45);
      const passed = Math.max(0, window.innerHeight * 0.45 - rect.top);
      setFillScale(Math.max(0.18, Math.min(1, passed / total)));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const nodes = containerRef.current?.querySelectorAll("[data-reveal-id]");
    if (!nodes || nodes.length === 0) return;

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.getAttribute("data-reveal-id");
            if (id) {
              setRevealedIds((prev) => ({ ...prev, [id]: true }));
            }
          }
        });
      },
      { threshold: 0.14 }
    );

    nodes.forEach((n) => io.observe(n));
    return () => io.disconnect();
  }, [sections]);

  return (
    <div className={styles.wrap} ref={containerRef}>
      <header className={styles.hero}>
        <span className={styles.eyebrow}>{phaseLabel}</span>
        <h1 className={styles.greeting}>
          Oi, {firstName}. Aqui é o <em>{phaseName}</em>:
        </h1>
        <p className={styles.lead}>{lead}</p>
        <nav className={styles.chips} aria-label="Atalhos da fase">
          {sections.map((sec) => (
            <a key={sec.id} href={`#${sec.id}`} className={styles.chip}>
              {sec.chipLabel}
            </a>
          ))}
        </nav>
      </header>

      <div className={styles.timeline}>
        <div className={styles.rail} aria-hidden="true">
          <div
            className={styles.railFill}
            data-fio="true"
            style={{ transform: `scaleY(${fillScale})` }}
          />
        </div>

        {sections.map((sec, i) => {
          const isRevealed = i === 0 || Boolean(revealedIds[sec.id]);
          return (
            <section
              key={sec.id}
              id={sec.id}
              data-reveal-id={sec.id}
              data-pre={isRevealed ? "false" : "true"}
              className={styles.sectionCard}
            >
              <span className={styles.node} aria-hidden="true" />
              <div className={styles.secHeader}>
                <div>
                  <h2 className={styles.secTitle}>{sec.title}</h2>
                  <p className={styles.secDesc}>{sec.description}</p>
                </div>
                <span className={styles.statPill}>{sec.statLabel}</span>
              </div>

              <div className={styles.previewBox}>
                <span className={styles.previewText}>{sec.previewSummary}</span>
                <Link
                  href={sec.href}
                  className="rsd-btn rsd-btn-primary rsd-btn-sm"
                  data-gesto="linha"
                >
                  {sec.ctaLabel}
                  <span data-seta>
                    <ArrowRight size={15} />
                  </span>
                </Link>
              </div>
            </section>
          );
        })}

        <section
          data-reveal-id="closing"
          data-pre={revealedIds["closing"] ? "false" : "true"}
          className={styles.closing}
        >
          <span className={styles.node} aria-hidden="true" />
          <div>
            <h2 className={styles.secTitle}>{closingTitle}</h2>
            <p className={styles.secDesc}>{closingText}</p>
          </div>
          <Link
            href={closingHref}
            className="rsd-btn rsd-btn-brand"
            data-gesto="linha"
          >
            {closingCtaLabel}
            <span data-seta>
              <ArrowRight size={16} />
            </span>
          </Link>
        </section>
      </div>
    </div>
  );
}
