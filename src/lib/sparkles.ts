/**
 * Little ✨ sparkles added straight to the DOM (no React state), used
 * by the cursor trail and the hero cloud's burst. Each one animates with the
 * Web Animations API and removes itself when it's done.
 */

/** The sparkles emoji, so it shows as the device's own (Apple's on Mac and iPhone). */
const SPARKLE = "\u2728";

let live = 0;

export type SparkleOptions = {
  /** How far it drifts from where it starts, in px. */
  dx: number;
  dy: number;
  size: number;
  duration: number;
  /** Skip if this many sparkles are already on screen. */
  max?: number;
};

export function spawnSparkle(x: number, y: number, o: SparkleOptions) {
  if (live >= (o.max ?? 60)) return;
  const el = document.createElement("div");
  el.setAttribute("aria-hidden", "true");
  el.textContent = SPARKLE;
  Object.assign(el.style, {
    position: "fixed",
    left: `${x}px`,
    top: `${y}px`,
    fontSize: `${o.size}px`,
    lineHeight: "1",
    pointerEvents: "none",
    zIndex: "9999",
    fontFamily: '"Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif',
  });
  document.body.appendChild(el);
  live++;

  const spin = (Math.random() - 0.5) * 240;
  const anim = el.animate(
    [
      { transform: "translate(-50%, -50%) scale(0.2) rotate(0deg)", opacity: 0 },
      { transform: "translate(-50%, -50%) scale(1) rotate(0deg)", opacity: 1, offset: 0.15 },
      {
        transform: `translate(calc(-50% + ${o.dx * 0.6}px), calc(-50% + ${o.dy * 0.6}px)) scale(0.9) rotate(${spin * 0.6}deg)`,
        opacity: 1,
        offset: 0.6,
      },
      {
        transform: `translate(calc(-50% + ${o.dx}px), calc(-50% + ${o.dy}px)) scale(0.5) rotate(${spin}deg)`,
        opacity: 0,
      },
    ],
    { duration: o.duration, easing: "cubic-bezier(0.2, 0.7, 0.3, 1)" },
  );
  const done = () => {
    el.remove();
    live--;
  };
  anim.onfinish = done;
  anim.oncancel = done;
}

/** A ring of sparkles flying out from a point, e.g. the cloud's "ta-da". */
export function sparkleBurst(x: number, y: number, count = 22, reach = 260) {
  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2 + Math.random() * 0.4;
    const dist = reach * (0.55 + Math.random() * 0.6);
    spawnSparkle(x + Math.cos(angle) * 40, y + Math.sin(angle) * 30, {
      dx: Math.cos(angle) * dist,
      dy: Math.sin(angle) * dist * 0.8,
      size: 18 + Math.random() * 16,
      duration: 900 + Math.random() * 600,
      max: 120,
    });
  }
}
