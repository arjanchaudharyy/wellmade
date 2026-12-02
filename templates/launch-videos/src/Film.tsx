import React, { useEffect, useState } from "react";
import { AbsoluteFill, Easing, Img, continueRender, delayRender, interpolate, spring, staticFile, useCurrentFrame } from "remotion";
import P from "./plan.json";

/* A motion launch film on one canvas, like a design file. Boards sit on a grid; a camera glides between them on the beat.
   Every color, font and word comes from src/plan.json (tools/plan.py), which merges brand.json (the site), film.json (the scenes)
   and the measured music track. The sound script (tools/mix.py) reads the same file, so picture and sound share one clock.
   Rules kept from the reference cut: one canvas and one camera (no blur-fade cuts), words rise from a mask, UI lands on springs,
   a hairline selection box moves to what matters, nothing smaller than about 40 px on screen, no glow, no grain. */

type Shot = { at: number; dur: number; board: string; s: number; drift: number; dy: number };
type Pose = { x: number; y: number; s: number };
type Rect = [number, number, number, number];
type Any = Record<string, any>;   // scenes are validated by plan.py; keep the component code readable

const plan = P as unknown as Any;
const OUT: number = plan.out;
const BR = plan.brand as Any;
const SCENES = plan.scenes as Any[];
const SH = plan.shots as Shot[];
const B = plan.boards as Record<string, [number, number]>;
const PUNCH = plan.punch as number[];

/* ---------------- brand ---------------- */
const C = BR.colors as Record<string, string>;
const ACC = C.accent, ON = C.onAccent, PAPER = C.bg, INK = C.ink, GREY = C.grey, FAINT = C.faint, LINE = C.line, WASH = C.wash, STUDIO = C.studio, STUDIO2 = C.studio2;
const HF = `"BrandHead", "${BR.fonts.heading.family}", "Helvetica Neue", Helvetica, Arial, sans-serif`;
const BF = `"BrandBody", "${BR.fonts.body.family}", "Helvetica Neue", Helvetica, Arial, sans-serif`;
const HW: number = BR.fonts.heading.weight ?? 500, BW = 400;
const LS: number = BR.fonts.heading.tracking ?? -0.02;    // headline letter-spacing in em

const useFonts = () => {
  const [handle] = useState(() => delayRender("brand fonts"));
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const list: [string, Any][] = [
      ...(BR.fonts.heading.files as Any[]).map((f) => ["BrandHead", f] as [string, Any]),
      ...(BR.fonts.body.files as Any[]).map((f) => ["BrandBody", f] as [string, Any]),
    ];
    Promise.all(list.map(([name, f]) => new FontFace(name, `url(${staticFile(f.file)})`, { weight: String(f.weight) }).load().then((ff) => { (document.fonts as unknown as { add: (f: FontFace) => void }).add(ff); })))
      .catch((e) => console.warn("font load failed, using fallback", e))
      .finally(() => { setReady(true); continueRender(handle); });
  }, [handle]);
  return ready;
};

/* ---------------- motion helpers ---------------- */
const io = Easing.inOut(Easing.cubic), outC = Easing.out(Easing.cubic), outX = Easing.bezier(0.16, 1, 0.3, 1);
const e = (t: number, a: number, b: number, f = io) => interpolate(t, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: f });
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const spr = (t: number, at: number, damping = 14, stiffness = 170, mass = 0.9) => (t <= at ? 0 : spring({ frame: (t - at) * 30, fps: 30, config: { damping, stiffness, mass } }));
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

/* ---------------- text measuring, so boxes fit the words and long lines shrink instead of overflowing ---------------- */
let ctx: CanvasRenderingContext2D | null = null;
const mw = (text: string, size: number, font = HF, weight = HW, ls = LS) => {
  if (!ctx && typeof document !== "undefined") ctx = document.createElement("canvas").getContext("2d");
  if (!ctx) return text.length * size * 0.52;
  ctx.font = `${weight} ${size}px ${font}`;
  (ctx as unknown as { letterSpacing: string }).letterSpacing = `${ls * size}px`;
  return ctx.measureText(text).width;
};
const fit = (text: string, size: number, maxW: number, font = HF, weight = HW, ls = LS) => Math.min(size, Math.floor((size * maxW) / Math.max(1, mw(text, size, font, weight, ls))));

/* ---------------- the camera: a pure function of time ---------------- */
const DIP = 0.5;
const snap = Easing.bezier(0.76, 0, 0.18, 1);                          // slow out, fast through the middle, soft landing
const kick = (tt: number) => (tt <= 0 ? 0 : (1 - Math.exp(-40 * tt)) * Math.exp(-6.5 * tt));
export const pose = (t: number): Pose => {
  const held = (p: Pose, from: number, d: number, tt: number): Pose => ({ ...p, s: p.s * (1 + d * Math.max(0, tt - from)) });   // slow push-in
  let cur: Pose = { x: B[SH[0].board][0], y: B[SH[0].board][1] + SH[0].dy, s: SH[0].s }, since = SH[0].at, drift = SH[0].drift;
  let last: [number, number] = [0, 0];
  const settle = (p: Pose): Pose => {                                  // follow-through: pass the mark by a hair and come back
    const tt = t - since; if (tt <= 0 || tt > 1.2) return p;
    const w = Math.exp(-6 * tt) * Math.sin(tt * Math.PI * 2 * 1.6) * 0.018;
    return { x: p.x + last[0] * w, y: p.y + last[1] * w, s: p.s * (1 + 0.6 * w) };
  };
  const punch = (p: Pose): Pose => ({ ...p, s: p.s * (1 + PUNCH.reduce((a, x) => a + 0.022 * kick(t - x), 0)) });
  for (let i = 1; i < SH.length; i++) {
    const sh = SH[i];
    if (t < sh.at) return punch(settle(held(cur, since, drift, t)));
    const from = held(cur, since, drift, sh.at), x = B[sh.board][0], y = B[sh.board][1] + sh.dy;
    if (t < sh.at + sh.dur) {
      const u = (t - sh.at) / sh.dur, ant = u < 0.3 ? (-0.016 * (1 - Math.cos((2 * Math.PI * u) / 0.3))) / 2 : 0, k = snap(u) + ant;   // a small pull back first
      return punch({ x: lerp(from.x, x, k), y: lerp(from.y, y, k), s: lerp(from.s, sh.s, clamp01(k)) * (1 - DIP * Math.sin(Math.PI * u) ** 2) });
    }
    last = [x - from.x, y - from.y]; cur = { x, y, s: sh.s }; since = sh.at + sh.dur; drift = sh.drift;
  }
  return punch(settle(held(cur, since, drift, t)));
};

/* ---------------- pieces ---------------- */
/** Words rise into place from behind a mask, one after another, with a slight tilt that settles. */
const Words: React.FC<{ text: string; t: number; at: number; step?: number; color?: (w: string, i: number) => string | undefined }> = ({ text, t, at, step = 0.05, color }) => (
  <>{text.split(" ").map((w, i, all) => {
    const k = e(t, at + i * step, at + i * step + 0.62, outX);
    return (
      <React.Fragment key={i}>
        <span style={{ display: "inline-block", overflow: "hidden", verticalAlign: "top", padding: "0.04em 0.04em 0.16em", margin: "-0.04em -0.04em -0.16em" }}>
          <span style={{ display: "inline-block", opacity: k > 0 ? 1 : 0, transformOrigin: "0 100%", transform: `translateY(${(1 - k) * 112}%) rotate(${(1 - k) * 5}deg)`, color: color?.(w, i) }}>{w}</span>
        </span>
        {i < all.length - 1 ? " " : ""}
      </React.Fragment>
    );
  })}</>
);

const glide = (t: number, keys: [number, Rect][], d = 0.4): Rect & { moving?: number } => {
  let r = keys[0][1], moving = 0;
  for (let i = 1; i < keys.length; i++) {
    const k = spr(t, keys[i][0], 16, 190), kk = e(t, keys[i][0], keys[i][0] + d);
    if (t <= keys[i][0]) break;
    r = r.map((v, j) => lerp(v, keys[i][1][j], k)) as Rect;
    moving = Math.max(moving, Math.min(1, Math.sin(Math.PI * kk) * 3));
  }
  const out = [...r] as Rect & { moving?: number }; out.moving = moving;
  return out;
};
/** The design-tool selection: a hairline box with square handles and a small tag, kept 2 px on screen at any zoom. */
const Sel: React.FC<{ r: Rect; k: number; s: number; tag?: string; light?: boolean; pad?: number }> = ({ r, k, s, tag, light, pad = 16 }) => {
  if (k <= 0.001) return null;
  const [x, y, w, h] = r, X = x - pad, Y = y - pad, W = w + 2 * pad, Hh = h + 2 * pad, col = light ? ON : ACC, fill = light ? ACC : PAPER;
  const hs = 12 / s, lw = 2 / s;
  const handles = [[0, 0], [0.5, 0], [1, 0], [0, 0.5], [1, 0.5], [0, 1], [0.5, 1], [1, 1]];
  return (
    <div style={{ position: "absolute", left: X, top: Y, width: W, height: Hh, opacity: k, pointerEvents: "none" }}>
      <div style={{ position: "absolute", inset: 0, border: `${lw}px solid ${col}` }} />
      {handles.map(([u, v], i) => <div key={i} style={{ position: "absolute", left: u * W - hs / 2, top: v * Hh - hs / 2, width: hs, height: hs, background: fill, border: `${lw}px solid ${col}`, boxSizing: "border-box" }} />)}
      {tag && <div style={{ opacity: 1 - ((r as Rect & { moving?: number }).moving ?? 0), position: "absolute", left: -lw / 2, bottom: `calc(100% + ${8 / s}px)`, fontFamily: BF, fontSize: 30 / s, lineHeight: 1, padding: `${7 / s}px ${12 / s}px`, background: col, color: light ? ACC : ON, whiteSpace: "nowrap" }}>{tag}</div>}
    </div>
  );
};
const Arrow: React.FC<{ x: number; y: number; k: number; down: number }> = ({ x, y, k, down }) => (
  <svg width={60} height={82} viewBox="0 0 22 30" style={{ position: "absolute", left: x, top: y, opacity: k, transformOrigin: "0 0", transform: `scale(${1 - 0.14 * down})`, filter: "drop-shadow(0 6px 10px rgba(0,0,0,0.22))" }}>
    <path d="M2 2v22l6-5 3.6 8.4 3.4-1.5-3.6-8.2H19z" fill="#0b0b0a" stroke="#fff" strokeWidth="1.6" strokeLinejoin="round" />
  </svg>
);
const Centered: React.FC<{ x: number; top: number; w?: number; size: number; color?: string; font?: string; weight?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ x, top, w = 1800, size, color = INK, font = HF, weight = HW, children, style }) => (
  <div style={{ position: "absolute", left: x - w / 2, top, width: w, textAlign: "center", fontFamily: font, fontWeight: weight, fontSize: size, lineHeight: 1.08, letterSpacing: `${LS}em`, color, whiteSpace: "nowrap", ...style }}>{children}</div>
);

/** A small set of line icons, drawn here (no icon library). film.json picks one by name for a row. */
const Icon: React.FC<{ kind?: string; size?: number; color?: string }> = ({ kind, size = 30, color = GREY }) => {
  const s = { width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: color, strokeWidth: 1.7, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  switch (kind) {
    case "wifi": return <svg {...s}><path d="M3 9.5a13 13 0 0 1 18 0" /><path d="M6.2 13a8.4 8.4 0 0 1 11.6 0" /><path d="M9.4 16.4a3.8 3.8 0 0 1 5.2 0" /><circle cx="12" cy="19.4" r="0.9" fill={color} /></svg>;
    case "lock": return <svg {...s}><rect x="5" y="10.5" width="14" height="10" rx="1.5" /><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" /></svg>;
    case "phone": return <svg {...s}><rect x="7" y="2.8" width="10" height="18.4" rx="2" /><path d="M10.5 18h3" /></svg>;
    case "server": return <svg {...s}><rect x="4" y="4" width="16" height="6.5" rx="1.2" /><rect x="4" y="13.5" width="16" height="6.5" rx="1.2" /><path d="M7.5 7.25h.01M7.5 16.75h.01" strokeWidth={2.6} /></svg>;
    case "agent": return <svg {...s}><rect x="4" y="6" width="16" height="13" rx="2.5" /><path d="M12 6V3.2" /><circle cx="12" cy="2.6" r="0.6" fill={color} /><path d="M9 12h.01M15 12h.01" strokeWidth={2.8} /><path d="M9.5 15.5h5" /></svg>;
    case "user": return <svg {...s}><circle cx="12" cy="8.5" r="3.6" /><path d="M5 20c1.2-3.6 4-5.4 7-5.4s5.8 1.8 7 5.4" /></svg>;
    case "globe": return <svg {...s}><circle cx="12" cy="12" r="8.5" /><path d="M3.5 12h17M12 3.5c2.4 2.4 3.6 5.2 3.6 8.5s-1.2 6.1-3.6 8.5c-2.4-2.4-3.6-5.2-3.6-8.5S9.6 5.9 12 3.5z" /></svg>;
    case "code": return <svg {...s}><path d="M8.5 7.5 4 12l4.5 4.5M15.5 7.5 20 12l-4.5 4.5M13.4 5.5l-2.8 13" /></svg>;
    case "bolt": return <svg {...s}><path d="M13 3 5 13.5h6L10.5 21 19 10h-6z" /></svg>;
    case "mail": return <svg {...s}><rect x="3.5" y="5.5" width="17" height="13" rx="1.5" /><path d="m4 7 8 6 8-6" /></svg>;
    case "card": return <svg {...s}><rect x="3" y="5.5" width="18" height="13" rx="1.8" /><path d="M3 10h18M7 15h4" /></svg>;
    case "chart": return <svg {...s}><path d="M4 20V4M4 20h16" /><path d="M8 16v-4M12 16V8M16 16v-6" /></svg>;
    case "clock": return <svg {...s}><circle cx="12" cy="12" r="8.5" /><path d="M12 7.5V12l3 2" /></svg>;
    case "shield": return <svg {...s}><path d="M12 3 5 6v5.5c0 4.3 2.9 7.8 7 9.5 4.1-1.7 7-5.2 7-9.5V6z" /></svg>;
    case "check": return <svg {...s}><path d="m5 12.5 4.5 4.5L19 7.5" /></svg>;
    case "cross": return <svg {...s}><path d="M6 6l12 12M18 6 6 18" /></svg>;
    case "file": return <svg {...s}><path d="M6 3h8l4 4v14H6z" /><path d="M14 3v4h4" /></svg>;
    case "cloud": return <svg {...s}><path d="M7 18.5h10.5a4 4 0 0 0 .6-7.95A5.5 5.5 0 0 0 7.4 9.1 4.7 4.7 0 0 0 7 18.5z" /></svg>;
    default: return null;
  }
};

/** The logo lockup: the logo scales in, the wordmark (only when the logo has none) rises beside it. */
/*  maxW: the widest the whole lockup may be, in canvas px. A long name ("Firecrawl Alexandria") shrinks the logo, the gap
    and the name together until the lockup fits, so it never runs off the board. */
const Lockup: React.FC<{ t: number; at: number; size: number; onAccent?: boolean; maxW?: number }> = ({ t, at, size: size0, onAccent, maxW = 1500 }) => {
  const k = e(t, at, at + 0.55, outX), a = e(t, at + 0.1, at + 0.55, outX);
  const word = BR.logo.wordmark as boolean;     // true: the logo image already carries the name
  const aspect = Math.max(0.3, BR.logo.aspect || 1), showName = !word || !BR.logo.file;
  const natural = (sz: number) => {
    const lh = word ? sz : sz * 1.15, lw = BR.logo.file ? Math.min(word ? 1300 : 420, lh * aspect) : 0;
    return lw + (showName ? (lw ? sz * 0.3 : 0) + mw(BR.name, sz, HF, HW, Math.min(LS, -0.02)) : 0);
  };
  const size = Math.max(24, Math.floor(size0 * Math.min(1, maxW / Math.max(1, natural(size0)))));
  const h = word ? size * 1.0 : size * 1.15, w = Math.min(word ? 1300 : 420, h * aspect);
  const tint = onAccent ? (ON.toLowerCase() === "#ffffff" ? "brightness(0) invert(1)" : "brightness(0)") : undefined;
  return (
    <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: size * 0.3, lineHeight: 1 }}>
      {BR.logo.file && <Img src={staticFile(BR.logo.file)} style={{ width: w, height: w / aspect, objectFit: "contain", filter: tint, opacity: k, transform: `scale(${0.82 + 0.18 * k})` }} />}
      {showName && <span style={{ fontFamily: HF, fontWeight: HW, fontSize: size, letterSpacing: `${Math.min(LS, -0.02)}em`, color: onAccent ? ON : INK, opacity: a, transform: `translateY(${(1 - a) * size * 0.18}px)`, whiteSpace: "nowrap" }}>{BR.name}</span>}
    </div>
  );
};

/* ---------------- guides and artboards ---------------- */
const AW = 1700, AH = 940, OVER = 150;
const shotOf = (board: string) => SH.find((x) => x.board === board)!;
const arrive = (board: string) => { const s = shotOf(board); return s.at + s.dur * 0.35; };
const isAccent = (sc: Any) => !!sc.accent;
/* The camera zooms in on each board and keeps pushing in while it holds, so text fitted to a width in canvas px ends up
   wider on screen. room() shrinks a width so that, at the board's largest zoom (zoom, push-in until the next move, and the
   beat punch), the text stays inside a safe area of SAFE_W screen px. */
const SAFE_W = 1650;
const zoomMax = (board: string) => {
  const i = SH.findIndex((x) => x.board === board); if (i < 0) return 1;
  const sh = SH[i], end = i + 1 < SH.length ? SH[i + 1].at : OUT;
  return sh.s * (1 + sh.drift * Math.max(0, end - (sh.at + sh.dur))) * 1.025;
};
const room = (bx: number, by: number, w: number) => {
  const id = Object.keys(B).find((k) => B[k][0] === bx && B[k][1] === by);
  return id ? Math.min(w, SAFE_W / zoomMax(id)) : w;
};
const art = (sc: Any): Rect => {
  const [bx, by] = B[sc.id], dy = shotOf(sc.id).dy;
  return isAccent(sc) ? [bx - 1000, by - 580, 2000, 1160] : [bx - AW / 2, by + dy - AH / 2, AW, AH];
};
type Guide = { x?: number; y?: number; a: number; b: number; acc?: boolean; at: number };
const GUIDE_SPEC: Record<string, [number[], number[]]> = { hook: [[-600, 600], [-160, 150]], statement: [[-600, 600], [-160, 150]], list: [[-600, 600], [-300, 260]], scale: [[-640, 640], [-40, 110]], end: [[-620, 620], [110]] };
const GUIDES: Guide[] = [];
SCENES.forEach((sc) => {
  const spec = GUIDE_SPEC[sc.type]; if (!spec || isAccent(sc)) return;
  const [bx, by] = B[sc.id], [ax, ay, aw, ah] = art(sc), at = sc.index === 0 ? -1 : arrive(sc.id) - 0.5;
  spec[0].forEach((x, i) => GUIDES.push({ x: bx + x, a: ay - OVER, b: ay + ah + OVER, acc: i % 2 === 0, at }));
  spec[1].forEach((y, i) => GUIDES.push({ y: by + y, a: ax - OVER, b: ax + aw + OVER, acc: i % 2 === 1, at }));
});
const Guides: React.FC<{ t: number; s: number }> = ({ t, s }) => (
  <svg style={{ position: "absolute", left: -6000, top: -3000, overflow: "visible" }} width={20000} height={12000}>
    {GUIDES.map((l, i) => {
      const k = l.at < 0 ? 1 : e(t, l.at, l.at + 0.8);
      if (k <= 0) return null;
      const col = l.acc ? ACC : INK, op = (l.acc ? 0.16 : 0.07) * k;
      return l.x != null
        ? <line key={i} x1={l.x + 6000} x2={l.x + 6000} y1={l.a + 3000} y2={l.b + 3000} stroke={col} strokeOpacity={op} strokeWidth={1.7 / s} />
        : <line key={i} y1={l.y! + 3000} y2={l.y! + 3000} x1={l.a + 6000} x2={l.b + 6000} stroke={col} strokeOpacity={op} strokeWidth={1.7 / s} />;
    })}
  </svg>
);
const Artboards: React.FC<{ s: number }> = ({ s }) => (
  <>{SCENES.map((sc) => {
    const [x, y, w, h] = art(sc);
    return <div key={sc.id} style={{ position: "absolute", left: x, top: y, width: w, height: h, background: isAccent(sc) ? ACC : PAPER, boxShadow: isAccent(sc) ? undefined : `0 0 0 ${1 / s}px ${LINE}` }} />;
  })}</>
);

/* ================= boards ================= */
/** Find a phrase (whole words) inside a line: [first word index, last word index] or null. */
const findWords = (line: string, phrase?: string): [number, number] | null => {
  if (!phrase) return null;
  const L = line.split(" "), Pw = phrase.trim().split(" ");
  for (let i = 0; i + Pw.length <= L.length; i++) if (Pw.every((p, j) => L[i + j] === p)) return [i, i + Pw.length - 1];
  return null;
};
const HS = 144;
/** Two big centered lines. `hl` colors a phrase with the accent and returns where it sits, for the selection box. */
const TwoLines: React.FC<{ t: number; bx: number; by: number; l1: string; l2: string; a1: number; a2: number; hl?: string; whole2?: boolean; color?: string; hlColor?: string; s: number; selAt?: number; light?: boolean }> = ({ t, bx, by, l1, l2, a1, a2, hl, whole2, color = INK, hlColor = ACC, s, selAt, light }) => {
  const size = Math.min(fit(l1, HS, room(bx, by, 1500)), fit(l2, HS, room(bx, by, 1500))), lh = Math.round(size * 1.04);
  const f2 = findWords(l2, hl), f1 = f2 ? null : findWords(l1, hl);
  let r: Rect | null = null;
  const place = (line: string, f: [number, number], top: number): Rect => {
    const words = line.split(" "), pre = words.slice(0, f[0]).join(" "), mid = words.slice(f[0], f[1] + 1).join(" ");
    const W = mw(line, size), wp = pre ? mw(pre + " ", size) : 0, wm = mw(mid, size);
    return [bx - W / 2 + wp, top + size * 0.06, wm, lh - size * 0.03];
  };
  if (f2) r = place(l2, f2, by); else if (f1) r = place(l1, f1, by - lh);
  const col = (f: [number, number] | null, all?: boolean) => (_: string, i: number) => (all || (f && i >= f[0] && i <= f[1]) ? hlColor : color);
  return (
    <>
      <Centered x={bx} top={by - lh} size={size} color={color} style={{ lineHeight: 1.04 }}><Words text={l1} t={t} at={a1} color={col(f1)} /></Centered>
      <Centered x={bx} top={by} size={size} color={color} style={{ lineHeight: 1.04 }}><Words text={l2} t={t} at={a2} color={col(f2, whole2)} /></Centered>
      {r && selAt != null && <Sel r={r} k={e(t, selAt, selAt + 0.25)} s={s} pad={10} light={light} />}
    </>
  );
};

const Hook: React.FC<{ sc: Any; t: number; s: number }> = ({ sc, t, s }) => {
  const [bx, by] = B[sc.id], q = sc.cues;
  return <TwoLines t={t} bx={bx} by={by} l1={sc.line1} l2={sc.line2} a1={q.l1} a2={q.l2} hl={sc.highlight} s={s} selAt={q.sel} />;
};

const Statement: React.FC<{ sc: Any; t: number; s: number }> = ({ sc, t, s }) => {
  const [bx, by] = B[sc.id], q = sc.cues, acc = isAccent(sc);
  return <TwoLines t={t} bx={bx} by={by} l1={sc.line1} l2={sc.line2} a1={q.l1} a2={q.l2} hl={sc.highlight} whole2={!sc.highlight} color={acc ? ON : INK} hlColor={acc ? ON : ACC} s={s} light={acc} />;
};

const RW = 1170, RH = 100, RG = 10;
const List: React.FC<{ sc: Any; t: number; s: number }> = ({ sc, t, s }) => {
  const [bx, by] = B[sc.id], q = sc.cues, rows = sc.rows as Any[], n = rows.length;
  const listH = n * RH + (n - 1) * RG, top = by - 290 + (5 - n) * (RH + RG) * 0.5, L = bx - RW / 2;
  const labW = Math.min(440, Math.max(...rows.map((r) => mw(r.label, 50, BF, BW, 0))) + 50);
  const chipW = Math.max(0, ...rows.map((r) => (r.chip ? mw(r.chip, 38, BF, BW, 0) + 48 : 0)));
  const detW = RW - 80 - labW - chipW - 30 - (rows.some((r) => r.icon) ? 64 : 0);
  const detS = Math.max(38, Math.min(44, ...rows.map((r) => (r.detail ? fit(r.detail, 44, detW, BF, BW, 0) : 44))));
  const box = e(t, q.bracket, q.bracket + 0.42, outX), per = 2 * (RW + 46 + listH + 46) + 20;
  const r = glide(t, [[q.rows[0], [L, top, RW, RH]], ...q.rows.slice(1).map((x: number, i: number) => [x, [L, top + (i + 1) * (RH + RG), RW, RH]] as [number, Rect])]);
  const titleS = fit(sc.title, 84, room(bx, by, 1500));
  return (
    <>
      <Centered x={bx} top={top - 140} size={titleS}><Words text={sc.title} t={t} at={q.head} /></Centered>
      {rows.map((row, i) => {
        const k = spr(t, q.rows[i], 15, 200);
        return (
          <div key={i} style={{ position: "absolute", left: L, top: top + i * (RH + RG), width: RW, height: RH, boxSizing: "border-box", border: `1.5px solid ${LINE}`, background: PAPER, fontFamily: BF, fontWeight: BW,
            display: "flex", alignItems: "center", padding: "0 40px", opacity: clamp01(k * 3), transform: `translateY(${(1 - k) * 30}px)`, boxShadow: "0 24px 50px -36px rgba(11,11,10,0.25)", whiteSpace: "nowrap" }}>
            {row.icon && <span style={{ display: "flex", width: 64, flex: "none", color: GREY }}><Icon kind={row.icon} size={46} /></span>}
            <span style={{ fontSize: 50, width: labW, color: INK }}>{row.label}</span>
            <span style={{ fontSize: detS, color: GREY, flex: 1, overflow: "hidden" }}>{row.detail}</span>
            {row.chip && <span style={{ fontSize: 38, color: ACC, border: `2px solid ${ACC}`, padding: "8px 22px" }}>{row.chip}</span>}
          </div>
        );
      })}
      <Sel r={r} k={e(t, q.rows[0], q.rows[0] + 0.2) * (1 - e(t, q.bracket - 0.15, q.bracket))} s={s} pad={6} />
      <svg style={{ position: "absolute", left: L - 24, top: top - 24, overflow: "visible" }} width={RW + 48} height={listH + 48}>
        <rect x="1.5" y="1.5" width={RW + 45} height={listH + 45} fill="none" stroke={ACC} strokeWidth={3} strokeDasharray={per} strokeDashoffset={per * (1 - box)} />
      </svg>
      {sc.caption && <Centered x={bx} top={top + listH + 44} size={fit(sc.caption, 60, room(bx, by, 1400))} color={ACC}><Words text={sc.caption} t={t} at={q.bracket + 0.12} step={0.07} /></Centered>}
    </>
  );
};

const Slate: React.FC<{ sc: Any; t: number }> = ({ sc, t }) => {
  const [bx, by] = B[sc.id], q = sc.cues, line: string = sc.line || "";
  const words = line.split(" "), f = findWords(line, sc.select), isSuffix = !!f && f[1] === words.length - 1;
  const head = isSuffix ? words.slice(0, f![0]).join(" ") : line, tail = isSuffix ? words.slice(f![0]).join(" ") : "";
  const k = e(t, q.select, q.select + 0.3, outC), up = line ? e(t, q.line - 0.15, q.line + 0.45, outX) : 0;
  const size = fit(line || " ", 92, room(bx, by, 1700));
  return (
    <div style={{ position: "absolute", left: bx - 1000, top: by - 580, width: 2000, height: 1160, color: ON }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 580 - 100 - 70 * up }}><Lockup t={t} at={q.lock - 0.12} size={176} onAccent maxW={room(bx, by, 1500)} /></div>
      {line && <div style={{ position: "absolute", left: 0, right: 0, top: 690, textAlign: "center", fontFamily: HF, fontWeight: HW, fontSize: size, lineHeight: 1.12, letterSpacing: `${LS}em`, whiteSpace: "nowrap" }}>
        {head && <Words text={head} t={t} at={q.line} />}{head && tail ? " " : ""}
        {tail && (
          <span style={{ position: "relative", display: "inline-block" }}>
            <span style={{ position: "absolute", left: "-0.06em", top: "0.06em", bottom: "0.02em", width: `calc(${k * 100}% + ${0.12 * k}em)`, background: ON, opacity: k > 0 ? 1 : 0 }} />
            <span style={{ position: "relative" }}><Words text={tail} t={t} at={q.line + 0.15} color={() => (k > 0.5 ? ACC : ON)} /></span>
            {t > q.select - 0.1 && <span style={{ position: "absolute", left: `calc(${k * 100}% + 0.08em)`, top: "0.08em", width: 4, height: "0.95em", background: ON, opacity: t > q.select + 0.6 && Math.floor(t * 3) % 2 ? 0 : 1 }} />}
          </span>
        )}
      </div>}
    </div>
  );
};

const SW = 1220, SEGH = 150;
const Scale: React.FC<{ sc: Any; t: number; s: number }> = ({ sc, t, s }) => {
  const [bx, by] = B[sc.id], q = sc.cues, steps = sc.steps as string[], n = steps.length;
  const SY = by - 40, L = bx - SW / 2, seg = SW / n, draw = spr(t, q.bar, 15, 170);
  let pos = 0;
  (q.steps as number[]).forEach((st, i) => { if (i > 0) pos = lerp(pos, i, e(t, st - 0.36, st, snap)); });
  const cur = (q.steps as number[]).reduce((m, st, i) => (t >= st ? i : m), -1);
  const mx = L + seg * (pos + 0.5), mk = e(t, q.steps[0] - 0.35, q.steps[0], outX);
  const r = glide(t, [[q.bar + 0.2, [L, SY, SW, SEGH]], ...(q.steps as number[]).map((st, i) => [st, [L + i * seg, SY, seg, SEGH]] as [number, Rect])]);
  const segS = Math.min(54, ...steps.map((w) => fit(w, 54, seg - 36, BF, BW, 0)));
  const markers: string[] = Array.isArray(sc.marker) ? sc.marker : sc.marker ? steps.map((_, i) => String(sc.marker).replace("{n}", String(i + 1))) : [];
  return (
    <>
      <Centered x={bx} top={by - 400} size={fit(sc.title, 92, room(bx, by, 1500))}><Words text={sc.title} t={t} at={q.head} /></Centered>
      <div style={{ position: "absolute", left: L, top: SY, width: SW, height: SEGH, display: "flex", opacity: clamp01(draw * 3), transform: `translateY(${(1 - draw) * 40}px)`, boxShadow: "0 30px 70px -44px rgba(11,11,10,0.3)", fontFamily: BF, fontWeight: BW }}>
        {steps.map((name, i) => {
          const on = cur === i, was = cur > i, last = i === n - 1 && !!(sc.strongLast || q.strongLast), pk = on ? spr(t, q.steps[i], 12, 260) : 1;
          const fill = on ? (last ? INK : ACC) : was ? WASH : PAPER, fg = on ? (last ? PAPER : ON) : was ? ACC : FAINT;
          return (
            <div key={i} style={{ flex: 1, height: SEGH, boxSizing: "border-box", border: `1.5px solid ${on ? fill : LINE}`, marginLeft: i ? -1.5 : 0, background: fill,
              display: "flex", alignItems: "center", justifyContent: "center", fontSize: segS, color: fg, whiteSpace: "nowrap", transform: on ? `scale(${0.96 + 0.04 * pk})` : undefined }}>{name}</div>
          );
        })}
      </div>
      {markers.length > 0 && (
        <div style={{ position: "absolute", left: mx, top: SY - 142, transform: "translateX(-50%)", opacity: mk, display: "flex", flexDirection: "column", alignItems: "center", gap: 14, fontFamily: BF }}>
          <span style={{ fontSize: 50, color: ACC, whiteSpace: "nowrap" }}>{markers[Math.max(0, cur)] ?? ""}</span>
          <svg width="30" height="19" viewBox="0 0 22 14"><path d="M1 1h20L11 13z" fill={ACC} /></svg>
        </div>
      )}
      {sc.caption && <Centered x={bx} top={SY + SEGH + 66} size={fit(sc.caption, 50, room(bx, by, 1400), BF, BW, 0)} color={GREY} font={BF} weight={BW} style={{ letterSpacing: 0 }}><Words text={sc.caption} t={t} at={(q.steps[1] ?? q.steps[0]) - 0.1} step={0.04} /></Centered>}
      <Sel r={r} k={e(t, q.bar + 0.2, q.bar + 0.45) * (1 - e(t, q.steps[n - 1] + 0.6, q.steps[n - 1] + 0.9))} s={s} pad={8} tag={sc.tag && t < q.steps[0] ? sc.tag : undefined} />
    </>
  );
};

const Verdicts: React.FC<{ sc: Any; t: number; s: number }> = ({ sc, t, s }) => {
  const [bx, by] = B[sc.id], q = sc.cues, rows = sc.rows as Any[], acc = isAccent(sc);
  const fg = acc ? ON : INK, white = ON.toLowerCase() === "#ffffff";
  const L = bx - 610, top0 = by - 120 - (rows.length - 2) * 88;
  const chip = (row: Any): [string, string] => (row.pass ? (acc ? [ON, ACC] : [ACC, ON]) : acc ? (white ? [INK, "#ffffff"] : ["#ffffff", INK]) : [INK, PAPER]);
  const chipW = rows.map((r) => mw(r.verdict, 44, BF, BW, 0) + 56);
  const chipR = (i: number): Rect => [L + 1220 - 40 - chipW[i], top0 + i * 176 + 75 - 37, chipW[i], 74];
  const r = glide(t, [[q.rows[0] + 0.3, chipR(0)], ...rows.slice(1).map((_, i) => [q.rows[i + 1] + 0.3, chipR(i + 1)] as [number, Rect])]);
  return (
    <div>
      <Centered x={bx} top={top0 - 260} size={fit(sc.title, 100, room(bx, by, 1600))} color={fg}><Words text={sc.title} t={t} at={q.head} /></Centered>
      {rows.map((row, i) => {
        const a = q.rows[i], k = spr(t, a, 15, 200), ck = spr(t, a + 0.06, 11, 260), [cb, cf] = chip(row);
        const subW = 1220 - 80 - 84 - mw(row.label, 54, BF, BW, 0) - chipW[i] - 60;
        return (
          <div key={i} style={{ position: "absolute", left: L, top: top0 + i * 176, width: 1220, height: 150, boxSizing: "border-box", border: `1.5px solid ${acc ? (white ? "rgba(255,255,255,0.45)" : "rgba(11,11,10,0.3)") : LINE}`, color: fg, fontFamily: BF, fontWeight: BW,
            display: "flex", alignItems: "center", padding: "0 40px", gap: 24, opacity: clamp01(k * 3), transform: `translateY(${(1 - k) * 30}px)`, background: acc ? undefined : PAPER, whiteSpace: "nowrap" }}>
            {row.icon && <Icon kind={row.icon} size={60} color={fg} />}
            <span style={{ fontSize: 54 }}>{row.label}</span>
            <span style={{ fontSize: Math.max(38, row.detail ? fit(row.detail, 42, subW, BF, BW, 0) : 42), opacity: 0.75, flex: 1, overflow: "hidden" }}>{row.detail}</span>
            <span style={{ fontSize: 44, background: cb, color: cf, padding: "12px 28px", lineHeight: 1.14, transform: `scale(${lerp(0.6, 1, ck)})`, opacity: clamp01(ck * 2) }}>{row.verdict}</span>
          </div>
        );
      })}
      <Sel r={r} k={e(t, q.rows[0] + 0.3, q.rows[0] + 0.55)} s={s} light={acc} pad={8} />
    </div>
  );
};

const End: React.FC<{ sc: Any; t: number; s: number }> = ({ sc, t, s }) => {
  const [bx, by] = B[sc.id], q = sc.cues, bar = spr(t, q.link, 14, 170), LSZ = 56, BSZ = 52;
  const domain: string = sc.domain || BR.domain, button: string = sc.button;
  const fw = mw(domain, LSZ, BF, BW, -0.01) + 96, bw = button ? mw(button, BSZ, BF, 500, 0) + 96 : 0, W = fw + bw, top = by + 40, BH = 128;
  const btn: Rect = [bx - W / 2 + fw, top, bw, BH];
  const press = e(t, q.click, q.click + 0.05) * (1 - e(t, q.click + 0.1, q.click + 0.22));
  const a1 = e(t, q.cursor[0], q.cursor[1], snap);
  const P0: [number, number] = [bx + 820, by + 520], P1: [number, number] = [btn[0] + bw * 0.62, top + BH * 0.55];
  const mxp = (P0[0] + P1[0]) / 2 - (P1[1] - P0[1]) * 0.18, myp = (P0[1] + P1[1]) / 2 + (P1[0] - P0[0]) * 0.18;
  const cx = (1 - a1) ** 2 * P0[0] + 2 * a1 * (1 - a1) * mxp + a1 * a1 * P1[0], cy = (1 - a1) ** 2 * P0[1] + 2 * a1 * (1 - a1) * myp + a1 * a1 * P1[1];
  const rip = e(t, q.click, q.click + 0.5, outC);
  return (
    <>
      <div style={{ position: "absolute", left: bx - 800, width: 1600, top: by - 300 }}><Lockup t={t} at={q.lock} size={160} maxW={room(bx, by, 1400)} /></div>
      <div style={{ position: "absolute", left: bx - W / 2, top, height: BH, display: "flex", alignItems: "stretch", whiteSpace: "nowrap", opacity: clamp01(bar * 3), transform: `translateY(${(1 - bar) * 40}px) scale(${0.94 + 0.06 * bar})`, boxShadow: "0 30px 70px -40px rgba(11,11,10,0.3)", fontFamily: BF }}>
        <div style={{ width: fw, boxSizing: "border-box", border: `1.5px solid ${LINE}`, borderRight: button ? "none" : undefined, background: PAPER, display: "flex", alignItems: "center", justifyContent: "center", fontSize: LSZ, letterSpacing: "-0.01em", color: INK }}>{domain}</div>
        {button && <div style={{ width: bw, background: ACC, color: ON, display: "flex", alignItems: "center", justifyContent: "center", fontSize: BSZ, fontWeight: 500, transform: `scale(${1 - 0.06 * press})` }}>{button}</div>}
      </div>
      {sc.note && <Centered x={bx} top={top + BH + 46} size={42} color={GREY} font={BF} weight={BW} style={{ letterSpacing: 0 }}><Words text={sc.note} t={t} at={q.note} step={0.06} /></Centered>}
      {button && <Sel r={btn} k={e(t, q.click, q.click + 0.2)} s={s} pad={10} />}
      {button && rip > 0 && rip < 1 && <div style={{ position: "absolute", left: P1[0] - 80 * rip, top: P1[1] - 80 * rip, width: 160 * rip, height: 160 * rip, borderRadius: "50%", border: `${3 / s}px solid ${ON}`, opacity: 0.7 * (1 - rip), boxSizing: "border-box" }} />}
      {button && <Arrow x={cx} y={cy} k={e(t, q.cursor[0] - 0.05, q.cursor[0] + 0.15)} down={press} />}
    </>
  );
};

const BOARD: Record<string, React.FC<{ sc: Any; t: number; s: number }>> = { hook: Hook, statement: Statement, list: List, slate: Slate, scale: Scale, verdicts: Verdicts, end: End };

/* ---------------- the studio: soft neutral light behind the canvas (no glow, no grain) ---------------- */
const Studio: React.FC = () => <AbsoluteFill style={{ background: `radial-gradient(ellipse 78% 78% at 50% 42%, ${PAPER} 0%, ${STUDIO} 52%, ${STUDIO2} 100%)` }} />;

/* ---------------- depth: faint accent squares at different distances, so camera moves feel like flying ---------------- */
const rnd = (i: number) => { const v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
type Dot = { x: number; y: number; size: number; d: number; o: number };
const FIELD_W = 2600, FIELD_H = 1700;
const BACK: Dot[] = Array.from({ length: 40 }, (_, i) => ({ x: rnd(i * 3.1) * FIELD_W, y: rnd(i * 5.7 + 1) * FIELD_H, size: 8 + 24 * rnd(i * 7.3 + 2), d: 0.12 + 0.35 * rnd(i * 9.1 + 3), o: 0.04 + 0.07 * rnd(i * 2.9 + 4) }));
const FRONT: Dot[] = Array.from({ length: 8 }, (_, i) => ({ x: rnd(i * 4.3 + 9) * FIELD_W, y: rnd(i * 6.1 + 8) * FIELD_H, size: 50 + 110 * rnd(i * 8.7 + 7), d: 1.5 + 0.8 * rnd(i * 3.3 + 6), o: 0.16 + 0.12 * rnd(i * 1.7 + 5) }));
const wrap = (v: number, m: number) => ((v % m) + m) % m;
const Depth: React.FC<{ cam: Pose; t: number; front?: boolean; speed?: number }> = ({ cam, t, front, speed = 0 }) => {
  const list = front ? FRONT : BACK, vis = front ? clamp01((speed - 22) / 40) : 1;
  if (vis <= 0.001) return null;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {list.map((p, i) => {
        const z = front ? p.d : p.d * (0.7 + 0.3 * cam.s), x = wrap(p.x - cam.x * cam.s * z + 9 * Math.sin(t * 0.3 + i), FIELD_W) - (FIELD_W - 1920) / 2, y = wrap(p.y - cam.y * cam.s * z + 7 * Math.cos(t * 0.27 + i), FIELD_H) - (FIELD_H - 1080) / 2;
        const sz = p.size * (front ? 1 : 0.8 + 0.4 * cam.s);
        return <div key={i} style={{ position: "absolute", left: x, top: y, width: sz, height: sz, background: ACC, opacity: p.o * vis, filter: front ? `blur(${10 + 6 * (p.d - 1.5)}px)` : undefined }} />;
      })}
    </AbsoluteFill>
  );
};

/* ================= the film ================= */
export const Film: React.FC = () => {
  const ready = useFonts();
  const t = useCurrentFrame() / 30, cam = pose(t), prev = pose(t - 1 / 30);
  const s = cam.s, vx = (cam.x - prev.x) * s, vy = (cam.y - prev.y) * s, vz = Math.abs(cam.s - prev.s) * 900;   // screen px per frame
  const bx = Math.min(16, Math.max(0, Math.abs(vx) - 8) * 0.13), by = Math.min(16, Math.max(0, Math.abs(vy) - 8) * 0.13), bz = Math.min(3, vz * 0.05);
  const blurOn = bx + by + bz > 0.15;
  const ry = Math.max(-5, Math.min(5, -vx * 0.035)), rx = Math.max(-4, Math.min(4, vy * 0.035));   // the canvas leans into the move
  if (!ready) return <AbsoluteFill style={{ background: PAPER }} />;
  return (
    <AbsoluteFill style={{ background: PAPER, fontFamily: HF, color: INK, overflow: "hidden" }}>
      <Studio />
      <Depth cam={cam} t={t} />
      <svg width={0} height={0} style={{ position: "absolute" }}>
        <filter id="mb" x="-5%" y="-5%" width="110%" height="110%" colorInterpolationFilters="sRGB"><feGaussianBlur stdDeviation={`${(bx + bz).toFixed(2)} ${(by + bz).toFixed(2)}`} /></filter>
      </svg>
      <AbsoluteFill style={{ perspective: 2200, filter: blurOn ? "url(#mb)" : undefined }}>
        <AbsoluteFill style={{ transform: `rotateX(${rx.toFixed(3)}deg) rotateY(${ry.toFixed(3)}deg)` }}>
          <div style={{ position: "absolute", left: 0, top: 0, width: 0, height: 0, transformOrigin: "0 0", transform: `translate(${960 - cam.x * s}px, ${540 - cam.y * s}px) scale(${s})` }}>
            <Artboards s={s} />
            <Guides t={t} s={s} />
            {SCENES.map((sc) => {
              const Board = BOARD[sc.type];
              return Board ? <Board key={sc.id} sc={sc} t={t} s={s} /> : null;
            })}
          </div>
        </AbsoluteFill>
      </AbsoluteFill>
      <Depth cam={cam} t={t} front speed={Math.hypot(vx, vy)} />
    </AbsoluteFill>
  );
};
