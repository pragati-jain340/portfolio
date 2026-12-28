"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import styles from "./BackgroundAnim.module.css";

type DomainIconId =
  | "aperture"
  | "cube"
  | "eye"
  | "neural"
  | "gradient"
  | "cog"
  | "chip"
  | "code";

type SkyItem = {
  id: string;
  kind: "star" | "dot" | DomainIconId;
  x: number;
  y: number;
  r: number;
  size: number;
  rotation: number;
  opacity: number;
  twinkleDelay: number;
  twinkleDuration: number;
};
type ItemPhase = "hidden" | "reform";
type Shard = {
  dx: number;
  dy: number;
  rot: number;
  path: string;
};
type Burst = { id: number; itemId: string; x: number; y: number; r: number; shards: Shard[] };
type Box = { left: number; right: number; top: number; bottom: number };

const DOMAIN_ICONS: DomainIconId[] = [
  "aperture", // #3 Camera Aperture
  "cube",     // #4 3D Wireframe Cube
  "eye",      // #5 Vision Eye
  "neural",   // #6 Neural Triad
  "gradient", // #8 Gradient Wave
  "cog",      // #13 Tool Cog
  "chip",     // #15 Compute Chip
  "code",     // #16 Code Glyph
];

/** Clear space kept around text, pictures and buttons, in pixels. */
const GAP = 22;
/** Least distance between two sky objects, as a share of the grid cell. */
const SPREAD = 0.72;
/** Forgiving hit radius so every icon and tiny dot is easy to click/tap. */
const HIT_RADIUS = 34;
/** When shards finish flying back together and the intact object blooms back in. */
const REJOIN_MS = 1440;
/** Total burst lifecycle before resuming normal ambient float/twinkle. */
const DONE_MS = 2020;
const INTERACTIVE = "a, button, input, textarea, select, label, [role='button'], [role='tab'], dialog, .intro-loader";
const SOLID = "img, button, a, input, textarea, footer, [role='tabpanel'], [data-no-stars]";
const IGNORED = "nav, script, style, dialog, .intro-loader, [data-sky]";

/** Same numbers every time, so objects stay in place when the page is measured again. */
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

/** Everything background objects must stay away from, measured from the top of the page. */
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
  document.querySelectorAll("nav a, nav button").forEach((item) => {
    const { left, right, top, bottom, width } = item.getBoundingClientRect();
    if (!width) return;
    const bare = window.innerWidth >= 1024 && item.matches("a") && !isOpaque(getComputedStyle(item.parentElement!).backgroundColor);
    boxes.push(bare ? { left, right, top: 0, bottom: origin.height } : { left, right, top: Math.min(top, 0), bottom: Math.max(bottom, 64) });
  });
  return boxes;
}

function placeSkyItems(): SkyItem[] {
  const origin = document.body.getBoundingClientRect();
  const occupied = findOccupied(origin);
  const isMobile = origin.width < 640;
  // Airy grid on desktop/tablet; slightly more objects in mobile's open gaps.
  const cell = isMobile ? 135 : 275;
  const skipChance = isMobile ? 0.22 : 0.44;
  const spread = isMobile ? 0.55 : SPREAD;
  const gap = isMobile ? 14 : GAP;
  const items: SkyItem[] = [];
  let iconCursor = 0;

  for (let row = 0; row * cell < origin.height; row++) {
    for (let column = 0; column * cell < origin.width; column++) {
      const random = seeded(row * 1009 + column * 9176 + 7);
      if (random() < skipChance) continue;

      // ~55% domain objects (replacing most stars), ~45% delicate stars/dots.
      const pickRoll = random();
      let kind: SkyItem["kind"];
      let r: number;
      let size: number;
      let opacity: number;
      let rotation = 0;

      if (pickRoll < 0.56) {
        // Cycle through the 8 chosen icons with a slight seeded nudge so all 8 show up evenly.
        const iconIndex = (iconCursor + Math.floor(random() * 2)) % DOMAIN_ICONS.length;
        kind = DOMAIN_ICONS[iconIndex];
        iconCursor++;
        size = Math.round(18 + random() * 6);
        r = size / 2;
        opacity = 0.42 + random() * 0.2;
        rotation = Math.round((random() - 0.5) * 18);
      } else if (pickRoll < 0.8) {
        kind = "star";
        r = 4 + random() * 3.5;
        size = r * 2;
        opacity = 0.48 + random() * 0.35;
      } else {
        kind = "dot";
        r = 1 + random() * 0.7;
        size = r * 2;
        opacity = 0.42 + random() * 0.38;
      }

      for (let attempt = 0; attempt < 8; attempt++) {
        const rawX = (column + random()) * cell;
        const rawY = (row + random()) * cell;
        const space = r + gap;
        if (rawX < r + 6 || rawX > origin.width - r - 6 || rawY > origin.height - r - 4) continue;
        if (occupied.some((box) => rawX > box.left - space && rawX < box.right + space && rawY > box.top - space && rawY < box.bottom + space)) continue;
        if (items.some((item) => Math.hypot(item.x - rawX, item.y - rawY) < cell * spread)) continue;
        const x = Math.round(rawX);
        const y = Math.round(rawY);
        items.push({
          id: `${x}-${y}`,
          kind,
          x,
          y,
          r: Math.round(r * 10) / 10,
          size,
          rotation,
          opacity: Math.round(opacity * 100) / 100,
          twinkleDelay: Math.round(random() * 48) / 10,
          twinkleDuration: Math.round((3.8 + random() * 3.2) * 10) / 10,
        });
        break;
      }
    }
  }
  return items;
}

function sparklePath(r: number) {
  const q = r * 0.16;
  return `M0 ${-r}Q${q} ${-q} ${r} 0Q${q} ${q} 0 ${r}Q${-q} ${q} ${-r} 0Q${-q} ${-q} 0 ${-r}Z`;
}

function renderDomainIcon(kind: DomainIconId) {
  switch (kind) {
    case "aperture": // #3 Camera Aperture
      return (
        <g fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
          <circle cx="12" cy="12" r="8.2" />
          <path d="M12 3.8v4.2M19.1 7.9l-3.6 2.1M19.1 16.1l-3.6-2.1M12 20.2V16M4.9 16.1l3.6-2.1M4.9 7.9l3.6 2.1" />
          <circle cx="12" cy="12" r="2.2" fill="currentColor" stroke="none" />
        </g>
      );
    case "cube": // #4 3D Wireframe Cube
      return (
        <g fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round">
          <polygon points="12,3 20,7.5 20,16.5 12,21 4,16.5 4,7.5" />
          <path d="M4 7.5 12 12l8-4.5M12 12v9" />
        </g>
      );
    case "eye": // #5 Vision Eye
      return (
        <g fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round">
          <path d="M2.8 12S6.5 6 12 6s9.2 6 9.2 6-3.7 6-9.2 6S2.8 12 2.8 12Z" />
          <circle cx="12" cy="12" r="3" />
          <circle cx="12" cy="12" r="1.1" fill="currentColor" stroke="none" />
        </g>
      );
    case "neural": // #6 Neural Triad
      return (
        <g fill="currentColor" stroke="currentColor" strokeWidth="1.4">
          <path d="M6.5 17 12 6l5.5 11Z" fill="none" opacity="0.65" />
          <circle cx="12" cy="5.8" r="2.3" />
          <circle cx="6.2" cy="17.2" r="2.3" />
          <circle cx="17.8" cy="17.2" r="2.3" />
        </g>
      );
    case "gradient": // #8 Gradient Wave
      return (
        <g fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round">
          <path d="M3 15c2.5-6 5-6 7.5 0s5 6 7.5 0l3-4.5" />
          <circle cx="18" cy="15" r="2" fill="currentColor" stroke="none" />
        </g>
      );
    case "cog": // #13 Tool Cog
      return (
        <g fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
          <circle cx="12" cy="12" r="4.2" />
          <circle cx="12" cy="12" r="1.4" fill="currentColor" stroke="none" />
          <path d="M12 4.2v2.4M12 17.4v2.4M4.2 12h2.4M17.4 12h2.4M6.5 6.5l1.7 1.7M15.8 15.8l1.7 1.7M17.5 6.5l-1.7 1.7M8.2 15.8l-1.7 1.7" />
        </g>
      );
    case "chip": // #15 Compute Chip
      return (
        <g fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
          <rect x="7" y="7" width="10" height="10" rx="2" />
          <rect x="10" y="10" width="4" height="4" rx="0.6" fill="currentColor" stroke="none" />
          <path d="M10 4v3M14 4v3M10 17v3M14 17v3M4 10h3M4 14h3M17 10h3M17 14h3" />
        </g>
      );
    case "code": // #16 Code Glyph
      return (
        <g fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
          <path d="m8 7-5 5 5 5M16 7l5 5-5 5M13.5 5.5l-3 13" />
        </g>
      );
  }
}

/** Pointed shard oriented along its flight vector so pieces clearly look shattered from the object. */
function shardPath(length: number, width: number, angle: number) {
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  const px = -sin;
  const py = cos;
  return `M${(cos * length).toFixed(1)} ${(sin * length).toFixed(1)}L${(px * width).toFixed(1)} ${(py * width).toFixed(1)}L${(-cos * length * 0.42).toFixed(1)} ${(-sin * length * 0.42).toFixed(1)}L${(-px * width).toFixed(1)} ${(-py * width).toFixed(1)}Z`;
}

function createShards(item: SkyItem): Shard[] {
  const isDomain = item.kind !== "star" && item.kind !== "dot";
  const base = isDomain ? 6.4 : item.kind === "star" ? Math.max(item.r, 5.2) : 4.2;
  const count = 8;
  return Array.from({ length: count }, (_, index) => {
    const isCardinal = index % 2 === 0;
    const angle = (Math.PI * 2 * index) / count;
    const distance = (isDomain ? 1.15 : 1) * (isCardinal ? 25 : 16);
    const length = base * (isCardinal ? 1.05 : 0.65);
    const width = base * (isCardinal ? 0.32 : 0.24);
    const spinDir = index % 2 === 0 ? 1 : -1;
    return {
      dx: Math.round(Math.cos(angle) * distance * 10) / 10,
      dy: Math.round(Math.sin(angle) * distance * 10) / 10,
      rot: spinDir * (isCardinal ? 180 : 135),
      path: shardPath(length, width, angle),
    };
  });
}

export default function BackgroundAnim() {
  const pathname = usePathname();
  const [items, setItems] = useState<SkyItem[]>([]);
  const [phases, setPhases] = useState<Record<string, ItemPhase>>({});
  const [bursts, setBursts] = useState<Burst[]>([]);
  const itemsRef = useRef<SkyItem[]>([]);
  const activeRef = useRef<Record<string, boolean>>({});
  const timer = useRef(0);
  const burstIdRef = useRef(0);
  const cleanupTimers = useRef<number[]>([]);

  useEffect(() => {
    itemsRef.current = items;
  }, [items]);

  useEffect(() => {
    const timers = cleanupTimers.current;
    return () => {
      timers.forEach((id) => window.clearTimeout(id));
      timers.length = 0;
    };
  }, []);

  useEffect(() => {
    const schedule = () => {
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setItems(placeSkyItems()), 250);
    };
    const observer = new ResizeObserver(schedule);
    observer.observe(document.body);
    void document.fonts.ready.then(schedule);
    return () => {
      observer.disconnect();
      window.clearTimeout(timer.current);
    };
  }, [pathname]);

  useEffect(() => {
    const triggerBurst = (item: SkyItem) => {
      if (activeRef.current[item.id]) return;
      const burstId = ++burstIdRef.current;
      activeRef.current[item.id] = true;

      setPhases((prev) => ({ ...prev, [item.id]: "hidden" }));
      setBursts((prev) => [
        ...prev,
        {
          id: burstId,
          itemId: item.id,
          x: item.x,
          y: item.y,
          r: item.kind === "dot" ? 4.2 : Math.max(item.r, 6.2),
          shards: createShards(item),
        },
      ]);

      const reformTimer = window.setTimeout(() => {
        setPhases((prev) => ({ ...prev, [item.id]: "reform" }));
      }, REJOIN_MS);

      const doneTimer = window.setTimeout(() => {
        delete activeRef.current[item.id];
        setBursts((prev) => prev.filter((entry) => entry.id !== burstId));
        setPhases((prev) => {
          const next = { ...prev };
          delete next[item.id];
          return next;
        });
      }, DONE_MS);

      cleanupTimers.current.push(reformTimer, doneTimer);
    };

    const handlePointerDown = (event: PointerEvent) => {
      if (event.button !== 0 && event.pointerType === "mouse") return;
      const target = event.target as Element | null;
      if (target?.closest(INTERACTIVE)) return;

      const clickX = event.pageX;
      const clickY = event.pageY;
      let nearest: SkyItem | null = null;
      let nearestDist = HIT_RADIUS;
      for (const item of itemsRef.current) {
        const dist = Math.hypot(item.x - clickX, item.y - clickY);
        if (dist <= nearestDist) {
          nearestDist = dist;
          nearest = item;
        }
      }
      if (!nearest) return;
      triggerBurst(nearest);
    };

    window.addEventListener("pointerdown", handlePointerDown);
    return () => window.removeEventListener("pointerdown", handlePointerDown);
  }, []);

  return (
    <>
      <div aria-hidden="true" className="sky" data-sky />
      <svg aria-hidden="true" className={styles.stars} data-sky>
        {items.map((item) => {
          const phase = phases[item.id];
          const isDomain = item.kind !== "star" && item.kind !== "dot";
          const className =
            phase === "hidden"
              ? styles.coreHidden
              : phase === "reform"
                ? styles.coreReform
                : isDomain
                  ? styles.domainCore
                  : styles.core;
          const itemStyle = {
            "--star-opacity": String(item.opacity),
            "--twinkle-delay": `${item.twinkleDelay}s`,
            "--twinkle-duration": `${item.twinkleDuration}s`,
          } as React.CSSProperties;

          return (
            <g key={item.id} transform={`translate(${item.x} ${item.y})`}>
              <g className={className} style={itemStyle} data-kind={item.kind}>
                {item.kind === "star" ? (
                  <path d={sparklePath(item.r)} />
                ) : item.kind === "dot" ? (
                  <circle cx="0" cy="0" r={item.r} />
                ) : (
                  <g transform={`rotate(${item.rotation})`}>
                    <svg
                      x={-item.size / 2}
                      y={-item.size / 2}
                      width={item.size}
                      height={item.size}
                      viewBox="0 0 24 24"
                    >
                      {renderDomainIcon(item.kind)}
                    </svg>
                  </g>
                )}
              </g>
            </g>
          );
        })}
      </svg>
      {bursts.length > 0 && (
        <div aria-hidden="true" className={styles.burstLayer} data-sky>
          {bursts.map((burst) => {
            const outSize = Math.round(burst.r * 7.6);
            const reformSize = Math.round(burst.r * 5.6);
            return (
              <div
                key={burst.id}
                className={styles.burstBox}
                style={{ left: `${burst.x}px`, top: `${burst.y}px` }}
              >
                <span
                  className={`${styles.ring} ${styles.ringOut}`}
                  style={{ width: `${outSize}px`, height: `${outSize}px` }}
                />
                <span
                  className={`${styles.ring} ${styles.ringReform}`}
                  style={{ width: `${reformSize}px`, height: `${reformSize}px` }}
                />
                {burst.shards.map((shard, index) => (
                  <span
                    key={index}
                    className={styles.shardWrap}
                    style={{
                      "--dx": `${shard.dx}px`,
                      "--dy": `${shard.dy}px`,
                      "--rot": `${shard.rot}deg`,
                    } as React.CSSProperties}
                  >
                    <svg className={styles.shardSvg} viewBox="-16 -16 32 32">
                      <path d={shard.path} />
                    </svg>
                  </span>
                ))}
              </div>
            );
          })}
        </div>
      )}
    </>
  );
}
