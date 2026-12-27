import type { PointerEvent } from "react";

/** Moves a card's soft glow under the pointer, through --glow-x and --glow-y. */
export function followPointer(event: PointerEvent<HTMLElement>) {
  const card = event.currentTarget;
  const bounds = card.getBoundingClientRect();
  card.style.setProperty("--glow-x", `${event.clientX - bounds.left}px`);
  card.style.setProperty("--glow-y", `${event.clientY - bounds.top}px`);
}

/**
 * Marks each child with data-revealed whenever it scrolls into view, and clears it
 * once completely offscreen so the entrance animation replays on every visit.
 * data-enhanced on the list lets CSS hide unrevealed cards only when this script runs.
 */
export function revealOnScroll(list: HTMLElement | null, threshold: number) {
  if (!list || !("IntersectionObserver" in window)) return;
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      const target = entry.target as HTMLElement;
      if (entry.intersectionRatio >= threshold) {
        target.dataset.revealed = "true";
      } else if (!entry.isIntersecting) {
        delete target.dataset.revealed;
      }
    });
  }, { threshold: [0, threshold] });
  list.dataset.enhanced = "true";
  Array.from(list.children).forEach((card) => observer.observe(card));
  return () => observer.disconnect();
}
