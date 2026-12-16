"use client";

import { useEffect, useRef, useState } from "react";

type Props = {
  communities: number;
  institutions: number;
};

type Counts = {
  communities: number;
  institutions: number;
};

export default function AnimatedStats({ communities, institutions }: Props) {
  const sectionRef = useRef<HTMLElement>(null);
  const hasAnimated = useRef(false);
  const [counts, setCounts] = useState<Counts | null>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || !("IntersectionObserver" in window)) return;

    let frame = 0;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting || hasAnimated.current) return;
        observer.unobserve(entry.target);

        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

        hasAnimated.current = true;
        const startedAt = performance.now();
        const animate = (now: number) => {
          const progress = Math.min((now - startedAt) / 900, 1);
          const eased = 1 - Math.pow(1 - progress, 3);
          const next = {
            communities: progress === 1 ? communities : Math.floor(communities * eased),
            institutions: progress === 1 ? institutions : Math.floor(institutions * eased),
          };

          setCounts((current) =>
            current?.communities === next.communities && current.institutions === next.institutions
              ? current
              : next,
          );
          if (progress < 1) frame = requestAnimationFrame(animate);
        };

        frame = requestAnimationFrame(animate);
      },
      { threshold: 0.12, rootMargin: "0px 0px -24px 0px" },
    );

    observer.observe(section);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [communities, institutions]);

  const totalCommunities = counts?.communities ?? communities;
  const totalInstitutions = counts?.institutions ?? institutions;

  return (
    <section
      className="landing-stats"
      aria-label="L’écosystème en quelques repères"
      ref={sectionRef}
    >
      <div className="landing-stat">
        <strong aria-label={`${communities} communautés tech`} aria-live="off">
          {String(totalCommunities).padStart(2, "0")}
        </strong>
        <span>communautés tech</span>
      </div>
      <div className="landing-stat">
        <strong aria-label={`${institutions} institution hôte`} aria-live="off">
          {String(totalInstitutions).padStart(2, "0")}
        </strong>
        <span>institution hôte</span>
      </div>
      <div className="landing-stat landing-stat--city">
        <strong>Lomé</strong>
        <span>un écosystème en mouvement</span>
      </div>
    </section>
  );
}
