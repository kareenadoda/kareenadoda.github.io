/**
 * A short, silly rain shower across the whole screen, for when the hero cloud
 * bursts. It draws on its own canvas (behind the cloud, above everything else
 * on the page), never blocks clicks, and removes itself once the last drop lands.
 */
const COLORS = ["#5d9bcb", "#7fb2da", "#4a86b8", "#e58fae"]; // mostly blue, a little cloud pink
const SHOWER = 2.4; // s, how long new drops keep coming
const SLANT = 0.12; // sideways drift per px fallen

type Drop = { x: number; y: number; v: number; len: number; w: number; color: string; floor: number };
type Splash = { x: number; y: number; t: number; color: string };

/** Starts the shower and returns a function that stops it early. */
export function rainShower(): () => void {
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) return () => {};
  canvas.dataset.rain = "";
  canvas.setAttribute("aria-hidden", "true");
  // Between the intro's cover (90) and the cloud (100).
  canvas.style.cssText = "position:fixed;inset:0;width:100%;height:100%;z-index:95;pointer-events:none";
  document.body.appendChild(canvas);

  let W = 0;
  let H = 0;
  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.lineCap = "round";
  };
  resize();
  window.addEventListener("resize", resize);

  const drops: Drop[] = [];
  const splashes: Splash[] = [];
  const perSecond = Math.min(260, Math.max(90, W * 0.17)); // same density on any screen
  let owed = 0;
  let t = 0;
  let last = performance.now();
  let raf = 0;

  const stop = () => {
    cancelAnimationFrame(raf);
    window.removeEventListener("resize", resize);
    canvas.remove();
  };

  const frame = (now: number) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    t += dt;
    ctx.clearRect(0, 0, W, H);

    if (t < SHOWER) {
      // Pours straight away, then eases off.
      owed += perSecond * dt * Math.min(1, (SHOWER - t) / 0.9);
      for (; owed >= 1; owed--) {
        const near = Math.random(); // nearer drops are bigger and faster
        drops.push({
          x: Math.random() * (W + H * SLANT),
          y: -40 - Math.random() * 60,
          v: 750 + near * 550,
          len: 14 + near * 16,
          w: 2 + near * 2,
          color: COLORS[Math.floor(Math.random() * COLORS.length)],
          floor: H - Math.random() * 28,
        });
      }
    }

    for (let i = drops.length - 1; i >= 0; i--) {
      const d = drops[i];
      d.y += d.v * dt;
      d.x -= d.v * dt * SLANT;
      if (d.y >= d.floor) {
        splashes.push({ x: d.x, y: d.floor, t: 0, color: d.color });
        drops.splice(i, 1);
        continue;
      }
      ctx.globalAlpha = 0.75;
      ctx.strokeStyle = d.color;
      ctx.lineWidth = d.w;
      ctx.beginPath();
      ctx.moveTo(d.x, d.y);
      ctx.lineTo(d.x + d.len * SLANT, d.y - d.len);
      ctx.stroke();
    }

    for (let i = splashes.length - 1; i >= 0; i--) {
      const s = splashes[i];
      s.t += dt / 0.35;
      if (s.t >= 1) {
        splashes.splice(i, 1);
        continue;
      }
      // Two little beads hopping up and out.
      ctx.globalAlpha = 0.8 * (1 - s.t);
      ctx.fillStyle = s.color;
      const up = 40 * s.t * (1 - s.t);
      for (const side of [-1, 1]) {
        ctx.beginPath();
        ctx.arc(s.x + side * 12 * s.t, s.y - up, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    if (t >= SHOWER && !drops.length && !splashes.length) stop();
    else raf = requestAnimationFrame(frame);
  };
  raf = requestAnimationFrame(frame);
  return stop;
}
