"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

type Star = { x: number; y: number; r: number; opacity: number; sparkle: boolean };
type Box = { left: number; right: number; top: number; bottom: number };

/** Clear space kept around text, pictures and buttons, in pixels. */
const GAP = 20;
/** Least distance between two stars, as a share of the grid cell. */
const SPREAD = 0.6;
const SOLID = "img, button, a, input, textarea, footer, [role='tabpanel'], [data-no-stars]";
const IGNORED = "nav, script, style, dialog, .intro-loader, [data-sky]";

/** Same numbers every time, so stars stay in place when the page is measured again. */
function seeded(seed: number) {
  let value = seed;
  return () => {
    value = (value + 0x6d2b79f5) | 0;
    let t = Math.imul(value ^ (value >>> 15), 1 | value);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function isOpaque(color: string) {
  const alpha = color.match(/[,/]\s*([\d.]+)\s*\)$/);
  return color.startsWith("rgba") || color.includes("/") ? Number(alpha?.[1] ?? 1) > 0.5 : color !== "transparent";
}

/** Cards, buttons and pictures: anything with its own surface. */
function isSolid(element: Element, pageWidth: number) {
  if (element.matches(SOLID)) return true;
  const style = getComputedStyle(element);
  if (isOpaque(style.backgroundColor)) return true;
  return style.backgroundImage.includes("gradient") && element.clientWidth < pageWidth * 0.95;
}

/** Where an element rests once its entrance animation is over. */
function restingBox(element: HTMLElement): Box {
  let left = 0;
  let top = 0;
  for (let node: HTMLElement | null = element; node && node !== document.body; node = node.offsetParent as HTMLElement | null) {
    left += node.offsetLeft + (node === element ? 0 : node.clientLeft);
    top += node.offsetTop + (node === element ? 0 : node.clientTop);
  }
  return { left, top, right: left + element.offsetWidth, bottom: top + element.offsetHeight };
}

/** Everything a star must stay away from, measured from the top of the page. */
function findOccupied(origin: DOMRect): Box[] {
  const boxes: Box[] = [];
  const add = (rect: DOMRect) => {
    if (!rect.width || !rect.height) return;
    boxes.push({ left: rect.left - origin.left, right: rect.right - origin.left, top: rect.top - origin.top, bottom: rect.bottom - origin.top });
  };
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, (node) =>
    node instanceof Element && node.matches(IGNORED) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT
  );
  const range = document.createRange();
  while (walker.nextNode()) {
    const node = walker.currentNode;
    if (node instanceof Element) {
      if (!isSolid(node, origin.width)) continue;
      add(node.getBoundingClientRect());
      if (node instanceof HTMLElement && node.offsetWidth) boxes.push(restingBox(node));
    } else if (node.textContent?.trim()) {
      range.selectNodeContents(node);
      for (const rect of range.getClientRects()) add(rect);
    }
  }
  // The menu stays on screen: keep the top clear, and on laptops, where it has no
  // background behind the name and Resume link, keep a clear column down the page.
  document.querySelectorAll("nav a, nav button").forEach((item) => {
    const { left, right, top, bottom, width } = item.getBoundingClientRect();
    if (!width) return;
    const bare = window.innerWidth >= 1024 && item.matches("a") && !isOpaque(getComputedStyle(item.parentElement!).backgroundColor);
    boxes.push(bare ? { left, right, top: 0, bottom: origin.height } : { left, right, top: Math.min(top, 0), bottom: Math.max(bottom, 64) });
  });
  return boxes;
}

function placeStars(): Star[] {
  const origin = document.body.getBoundingClientRect();
  const occupied = findOccupied(origin);
  const cell = origin.width < 640 ? 130 : 210;
  const stars: Star[] = [];
  for (let row = 0; row * cell < origin.height; row++) {
    for (let column = 0; column * cell < origin.width; column++) {
      const random = seeded(row * 1009 + column * 9176 + 7);
      const sparkle = random() < 0.5;
      const r = sparkle ? 4 + random() * 4 : 0.9 + random() * 0.6;
      const opacity = 0.5 + random() * 0.45;
      if (random() < 0.36) continue;
      for (let attempt = 0; attempt < 8; attempt++) {
        const x = (column + random()) * cell;
        const y = (row + random()) * cell;
        const space = r + GAP;
        if (x < r + 4 || x > origin.width - r - 4 || y > origin.height - r) continue;
        if (occupied.some((box) => x > box.left - space && x < box.right + space && y > box.top - space && y < box.bottom + space)) continue;
        if (stars.some((star) => Math.hypot(star.x - x, star.y - y) < cell * SPREAD)) continue;
        stars.push({ x: Math.round(x), y: Math.round(y), r: Math.round(r * 10) / 10, opacity: Math.round(opacity * 100) / 100, sparkle });
        break;
      }
    }
  }
  return stars;
}

function sparklePath({ x, y, r }: Star) {
  const q = r * 0.16;
  return `M${x} ${y - r}Q${x + q} ${y - q} ${x + r} ${y}Q${x + q} ${y + q} ${x} ${y + r}Q${x - q} ${y + q} ${x - r} ${y}Q${x - q} ${y - q} ${x} ${y - r}Z`;
}

export default function BackgroundAnim() {
  const pathname = usePathname();
  const [stars, setStars] = useState<Star[]>([]);
  const timer = useRef(0);

  useEffect(() => {
    const schedule = () => {
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setStars(placeStars()), 250);
    };
    const observer = new ResizeObserver(schedule);
    observer.observe(document.body);
    void document.fonts.ready.then(schedule);
    return () => {
      observer.disconnect();
      window.clearTimeout(timer.current);
    };
  }, [pathname]);

  return (
    <>
      <div aria-hidden="true" className="sky" data-sky />
      <svg aria-hidden="true" className="stars" data-sky>
        {stars.map((star) =>
          star.sparkle
            ? <path key={`${star.x}-${star.y}`} d={sparklePath(star)} opacity={star.opacity} />
            : <circle key={`${star.x}-${star.y}`} cx={star.x} cy={star.y} r={star.r} opacity={star.opacity} />
        )}
      </svg>
    </>
  );
}
