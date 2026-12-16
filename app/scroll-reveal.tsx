"use client";

import { useEffect } from "react";

const revealSelector = [
  ".page-heading",
  ".page-content > .page-form",
  ".page-content > .glass-panel",
  ".page-content > .ai-summary",
  ".landing-proof",
  ".landing-proof-item",
  ".metrics-grid > .metric-card",
  ".record-list > .record-card",
  ".landing-stats",
  ".landing-stat",
  ".how-it-works",
  ".how-step",
  ".ecosystem-section",
  ".ecosystem-grid > .ecosystem-card",
  ".host-card",
  ".landing-cta-panel",
  ".landing-footer",
  ".legal-card > .legal-section",
].join(", ");

export default function ScrollReveal() {
  useEffect(() => {
    if (!("IntersectionObserver" in window)) return;

    const observer = new IntersectionObserver(
      (entries, currentObserver) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            currentObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -24px 0px" },
    );
    const observed = new WeakSet<HTMLElement>();

    function observeTargets(root: ParentNode) {
      const targets: HTMLElement[] = [];
      if (root instanceof HTMLElement && root.matches(revealSelector)) targets.push(root);
      targets.push(...root.querySelectorAll<HTMLElement>(revealSelector));

      targets.forEach((target) => {
        if (observed.has(target)) return;
        observed.add(target);
        target.classList.add("scroll-reveal");
        observer.observe(target);
      });
    }

    observeTargets(document);
    const mutations = new MutationObserver((records) => {
      records.forEach((record) => {
        record.addedNodes.forEach((node) => {
          if (node instanceof HTMLElement) observeTargets(node);
        });
      });
    });
    mutations.observe(document.body, { childList: true, subtree: true });

    return () => {
      mutations.disconnect();
      observer.disconnect();
    };
  }, []);

  return null;
}
