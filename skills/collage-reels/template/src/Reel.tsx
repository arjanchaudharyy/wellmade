/* A 9:16 collage reel. Everything is a pure function of time t, read from src/plan.json (written by tools/plan.py).
   Scenes sit on paper backgrounds; items (stickers, cards, notes, words, doodles) land on the voice's word times. */
import React from "react";
import { AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, interpolate, spring, staticFile, useCurrentFrame, Easing } from "remotion";
import P from "./plan.json";
import { loadFont as BagelFatOne } from "@remotion/google-fonts/BagelFatOne";
import { loadFont as LilitaOne } from "@remotion/google-fonts/LilitaOne";
import { loadFont as Chewy } from "@remotion/google-fonts/Chewy";
import { loadFont as DynaPuff } from "@remotion/google-fonts/DynaPuff";
import { loadFont as InstrumentSerif } from "@remotion/google-fonts/InstrumentSerif";
import { loadFont as Caveat } from "@remotion/google-fonts/Caveat";
import { loadFont as CaveatBrush } from "@remotion/google-fonts/CaveatBrush";
import { loadFont as Kalam } from "@remotion/google-fonts/Kalam";
import { loadFont as Gaegu } from "@remotion/google-fonts/Gaegu";
import { loadFont as SpaceMono } from "@remotion/google-fonts/SpaceMono";
import { loadFont as Anton } from "@remotion/google-fonts/Anton";
import { loadFont as BebasNeue } from "@remotion/google-fonts/BebasNeue";
import { loadFont as Oswald } from "@remotion/google-fonts/Oswald";
import { loadFont as ArchivoBlack } from "@remotion/google-fonts/ArchivoBlack";
import { loadFont as PermanentMarker } from "@remotion/google-fonts/PermanentMarker";
import { loadFont as SpecialElite } from "@remotion/google-fonts/SpecialElite";
import { loadFont as Bangers } from "@remotion/google-fonts/Bangers";

type Any = Record<string, any>;
const plan = P as unknown as Any;
const W = 1080, H = 1920, FPS = 30;
const C = plan.colors as Record<string, string>;
const col = (c?: string, d = C.ink) => (c ? C[c] ?? c : d);

/* ---------------- fonts: four roles, each one family ---------------- */
// Fonts a reel can name. Add a Google font here (import it above) to use it in reel.json.
const LOADERS: Record<string, () => { fontFamily: string }> = { BagelFatOne, LilitaOne, Chewy, DynaPuff, InstrumentSerif, Caveat, CaveatBrush, Kalam, Gaegu, SpaceMono, Anton, BebasNeue, Oswald, ArchivoBlack, PermanentMarker, SpecialElite, Bangers };
const family = (name: string) => (LOADERS[name] ? LOADERS[name]().fontFamily : name);
const F = {
  display: family(plan.fonts.display),
  serif: family(plan.fonts.serif),
  hand: family(plan.fonts.hand),
  mono: family(plan.fonts.mono),
};

/* ---------------- time helpers ---------------- */
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const ease = (t: number, a: number, b: number, f = Easing.out(Easing.cubic)) => interpolate(t, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: f });
const spr = (lt: number, damping = 11, stiffness = 190, mass = 0.8) => (lt <= 0 ? 0 : spring({ frame: lt * FPS, fps: FPS, config: { damping, stiffness, mass } }));
const rnd = (i: number) => { const v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
let ctx: CanvasRenderingContext2D | null = null;
/** Shrink a font size until the line fits maxW (measured with the real font), so a long word never runs off the frame. */
const fitSize = (text: string, size: number, font: string, maxW: number, extra = 0) => {
  if (typeof document === "undefined") return size;
  ctx = ctx ?? document.createElement("canvas").getContext("2d");
  if (!ctx) return size;
  ctx.font = `${size}px "${font}"`;
  const w = ctx.measureText(text).width + extra;
  return w > maxW ? Math.floor((size * maxW) / w) : size;
};
const SAFE = 70;   // px kept clear at the left and right edges
const room = (it: Any) => it.maxW ?? ((it.align ?? "left") === "center" ? W - 2 * SAFE : (it.align === "right" ? (it.x ?? W) - SAFE : W - (it.x ?? 0) - SAFE));

/* ---------------- backgrounds: paper you can almost touch ---------------- */
const Grain: React.FC<{ seed: number; o?: number; mottle?: number }> = ({ seed, o = 0.22, mottle = 0.35 }) => (
  <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
    <filter id={`g${seed}`}><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={seed} stitchTiles="stitch" /><feColorMatrix type="saturate" values="0" /></filter>
    <filter id={`m${seed}`}><feTurbulence type="fractalNoise" baseFrequency="0.006 0.009" numOctaves={3} seed={seed + 7} /><feColorMatrix type="saturate" values="0" /></filter>
    <rect width={W} height={H} filter={`url(#m${seed})`} opacity={mottle} style={{ mixBlendMode: "multiply" }} />
    <rect width={W} height={H} filter={`url(#g${seed})`} opacity={o} style={{ mixBlendMode: "multiply" }} />
  </svg>
);
const PAPER: Record<string, string> = { paper: "#ece8df", blush: "#f4d9df", butter: "#f3e3a6", kraft: "#c9a77c", sky: "#dbe7f3", mint: "#d7ecdc", dark: "#171615" };
const Bg: React.FC<{ bg: Any; t: number; seed: number; start: number }> = ({ bg, t, seed, start }) => {
  const kind = bg.kind ?? "paper";
  if (kind === "photo") {
    const k = 1.06 + 0.02 * Math.max(0, t - start);   // a slow push-in keeps a held photo alive
    return (
      <AbsoluteFill style={{ background: "#000" }}>
        {String(bg.src).endsWith(".mp4")
          ? <OffthreadVideo src={staticFile(bg.src)} muted style={{ width: W, height: H, objectFit: "cover", transform: `scale(${k})` }} />
          : <Img src={staticFile(bg.src)} style={{ width: W, height: H, objectFit: "cover", transform: `scale(${k})` }} />}
        {bg.dim ? <AbsoluteFill style={{ background: `rgba(0,0,0,${bg.dim})` }} /> : null}
      </AbsoluteFill>
    );
  }
  const base = col(bg.color, PAPER[kind] ?? PAPER.paper);
  const dark = kind === "dark";
  let pattern: React.CSSProperties = {};
  if (kind === "gingham") {
    const g = col(bg.tint, "rgba(232,93,140,0.42)");
    pattern = { backgroundImage: `repeating-linear-gradient(0deg, ${g} 0 60px, transparent 60px 120px), repeating-linear-gradient(90deg, ${g} 0 60px, transparent 60px 120px)` };
  }
  if (kind === "grid") pattern = { backgroundImage: "linear-gradient(rgba(60,110,200,.16) 1.5px, transparent 1.5px), linear-gradient(90deg, rgba(60,110,200,.16) 1.5px, transparent 1.5px)", backgroundSize: "36px 36px" };
  return (
    <AbsoluteFill style={{ background: kind === "gingham" ? "#fbf3f5" : kind === "grid" ? PAPER.paper : base }}>
      <AbsoluteFill style={pattern} />
      <Grain seed={seed} o={dark ? 0.5 : 0.22} mottle={dark ? 0.6 : 0.35} />
      {bg.film ? <FilmStrip /> : null}
    </AbsoluteFill>
  );
};
const FilmStrip: React.FC = () => (
  <>{[0, 1].map((side) => (
    <div key={side} style={{ position: "absolute", top: 0, bottom: 0, [side ? "right" : "left"]: 18, width: 34, display: "flex", flexDirection: "column", gap: 26, paddingTop: 10 }}>
      {Array.from({ length: 46 }, (_, i) => <div key={i} style={{ width: 22, height: 16, marginLeft: 6, background: "#efe9dc", borderRadius: 3 }} />)}
    </div>
  ))}</>
);

/* ---------------- items ---------------- */
type IP = { it: Any; lt: number; t: number; idx: number };

// idle life: everything that has landed keeps a tiny breath so no frame freezes
const idle = (it: Any, t: number, idx: number) => {
  if (it.still) return { r: 0, y: 0 };
  const ph = rnd(idx) * 6.28;
  return { r: (it.wobble ?? 1.2) * Math.sin(t * 2.1 + ph), y: (it.bob ?? 5) * Math.sin(t * 1.7 + ph) };
};
/** "keys": [[seconds after landing, {x, y, rot, scale, o}], ...] moves an item after it lands (eased in and out).
    Use it for puppet limbs (with "origin" as the pivot), a slow drift, a date that slides away. */
const keyed = (it: Any, lt: number) => {
  const base: Any = { x: it.x ?? W / 2, y: it.y ?? H / 2, rot: it.rot ?? 0, scale: it.scale ?? 1, o: 1 };
  const keys = it.keys as [number, Any][] | undefined;
  if (!keys || !keys.length) return base;
  let prev: [number, Any] = [0, base], cur: Any = { ...base };
  for (const [at, v] of keys) {
    const next = { ...prev[1], ...v };
    if (lt <= at) { const k = ease(lt, prev[0], at, Easing.inOut(Easing.cubic)); for (const f of ["x", "y", "rot", "scale", "o"]) (cur as Any)[f] = (prev[1] as Any)[f] + ((next as Any)[f] - (prev[1] as Any)[f]) * k; return cur; }
    prev = [at, next]; cur = { ...next };
  }
  return cur;
};
const CamCtx = React.createContext(1);
const Place: React.FC<{ it: Any; t: number; idx: number; s?: number; r?: number; dy?: number; o?: number; anchor?: string; children: React.ReactNode }> = ({ it, t, idx, s = 1, r = 0, dy = 0, o = 1, anchor = "center", children }) => {
  const id = idle(it, t, idx), k = keyed(it, t - (it.t ?? 0)), cam = React.useContext(CamCtx);
  const tx = anchor === "left" ? "0%" : anchor === "right" ? "-100%" : "-50%";
  const par = 1 + (cam - 1) * (it.depth ?? 1);   // parallax: depth 0 stays put, depth 1 moves with the camera, 1.4 moves past it
  const fx = [it.boil ? `url(#boil${(it.boil.every ?? 2) > 0 ? Math.floor((t * FPS) / (it.boil.every ?? 2)) % 6 : 0})` : "", it.glow ? `drop-shadow(0 0 ${it.glow.r ?? 18}px ${col(it.glow.color, C.yellow)}) drop-shadow(0 0 ${(it.glow.r ?? 18) * 2.2}px ${col(it.glow.color, C.yellow)})` : ""].filter(Boolean).join(" ");
  return (
    <div style={{ position: "absolute", inset: 0, transform: par !== 1 ? `scale(${par})` : undefined, transformOrigin: "50% 50%", zIndex: it.z ?? idx, pointerEvents: "none" }}>
      <div style={{ position: "absolute", left: k.x, top: k.y, opacity: o * k.o, filter: fx || undefined,
        transform: `translate(${tx}, -50%) translateY(${dy + id.y}px) rotate(${k.rot + r + id.r}deg) scale(${s * k.scale})`, transformOrigin: it.origin ?? (anchor === "left" ? "0% 50%" : anchor === "right" ? "100% 50%" : "50% 50%") }}>
        {children}
      </div>
    </div>
  );
};
/** Line boil: the same drawing redrawn with a slightly different wobble every few frames, like hand-drawn animation on twos. */
const BoilDefs: React.FC<{ amp?: number }> = ({ amp = 2.2 }) => (
  <svg width={0} height={0} style={{ position: "absolute" }}>
    {[0, 1, 2, 3, 4, 5].map((i) => (
      <filter key={i} id={`boil${i}`}><feTurbulence type="fractalNoise" baseFrequency="0.022" numOctaves={2} seed={i * 17 + 3} /><feDisplacementMap in="SourceGraphic" scale={amp * 2} /></filter>
    ))}
  </svg>
);
// the out animation: an item can leave before its scene ends ("out": seconds after it lands)
const outK = (it: Any, lt: number) => (it.out != null ? 1 - ease(lt, it.out, it.out + 0.22) : 1);

/** Words that appear one by one on their spoken times, or the whole line at once. */
const Line: React.FC<{ it: Any; lt: number; style: React.CSSProperties; reveal: (k: number, i: number) => React.CSSProperties }> = ({ it, lt, style, reveal }) => {
  const words = String(it.text).split(" ");
  const wt: number[] | undefined = it.wt;   // per-word offsets from plan.py when "sync": true
  return (
    <div style={{ ...style, whiteSpace: "pre" }}>
      {words.map((w, i) => {
        const at = wt ? wt[i] : 0;
        const k = lt - at;
        const sp = i < words.length - 1 ? " " : "";   // a real space keeps the font's own word spacing
        if (wt && k < 0) return <span key={i} style={{ opacity: 0 }}>{w + sp}</span>;
        return <React.Fragment key={i}><span style={{ display: "inline-block", ...reveal(wt ? k : lt, i) }}>{w}</span>{sp}</React.Fragment>;
      })}
    </div>
  );
};

const Display: React.FC<IP> = ({ it, lt, t, idx }) => {
  const size = fitSize(String(it.text), it.size ?? 170, F.display, room(it), Math.round((it.size ?? 170) / 26)), depth = it.depth ?? Math.round(size / 26), sh = col(it.shadow, C.shadow);
  const shadow = Array.from({ length: depth }, (_, i) => `${i + 1}px ${i + 1}px 0 ${sh}`).join(", ");
  const stroke = it.outline ? `${Math.max(3, size / 40)}px ${col(it.outline)}` : undefined;
  return (
    <Place it={it} t={t} idx={idx} anchor={it.align ?? "left"} o={outK(it, lt)}>
      <Line it={{ ...it, size }} lt={lt} style={{ fontFamily: F.display, fontSize: size, lineHeight: 1, color: col(it.color, C.pink), textShadow: shadow, WebkitTextStroke: stroke, paintOrder: "stroke fill", letterSpacing: "-0.01em" }}
        reveal={(k) => { const p = spr(k, 9, 230); return { transform: `scale(${0.35 + 0.65 * p}) rotate(${(1 - p) * -6}deg)`, opacity: clamp01(k * 10) }; }} />
    </Place>
  );
};
const Serif: React.FC<IP> = ({ it, lt, t, idx }) => { const size = fitSize(String(it.text), it.size ?? 96, F.serif, room(it)); return (
  <Place it={{ ...it, still: it.still ?? true }} t={t} idx={idx} anchor={it.align ?? "left"} o={outK(it, lt)}>
    <Line it={{ ...it, size }} lt={lt} style={{ fontFamily: F.serif, fontSize: size, lineHeight: 1.05, color: col(it.color, C.ink), fontStyle: it.italic ? "italic" : "normal", letterSpacing: "-0.01em" }}
      reveal={(k) => { const p = ease(k, 0, 0.32); return { opacity: p, transform: `translateY(${(1 - p) * 26}px)`, filter: `blur(${(1 - p) * 6}px)` }; }} />
  </Place>
); };
const Hand: React.FC<IP> = ({ it, lt, t, idx }) => {
  const dur = Math.min(0.9, 0.045 * String(it.text).length + 0.15), p = ease(lt, 0, dur, Easing.inOut(Easing.quad));
  return (
    <Place it={{ ...it, still: it.still ?? true }} t={t} idx={idx} anchor={it.align ?? "left"} o={outK(it, lt)}>
      <div style={{ fontFamily: F.hand, fontSize: it.size ?? 78, lineHeight: 1, color: col(it.color, C.blue), whiteSpace: "pre", clipPath: `inset(-20% ${(1 - p) * 100}% -20% -5%)` }}>{it.text}</div>
    </Place>
  );
};
const Pill: React.FC<IP> = ({ it, lt, t, idx }) => {
  const p = spr(lt, 10, 220), size = it.size ?? 40, ink = col(it.ink, C.ink);
  return (
    <Place it={{ ...it, still: it.still ?? true }} t={t} idx={idx} s={0.4 + 0.6 * p} o={clamp01(lt * 8) * outK(it, lt)}>
      <div style={{ fontFamily: F.mono, fontWeight: 700, fontSize: size, color: ink, background: col(it.color, "#ffffff"), border: `${Math.max(3, size / 12)}px solid ${ink}`, borderRadius: 999, padding: `${size * 0.18}px ${size * 0.6}px`, boxShadow: `${size / 9}px ${size / 9}px 0 ${ink}`, whiteSpace: "pre" }}>{it.text}</div>
    </Place>
  );
};
const Counter: React.FC<IP & { count: number }> = ({ it, lt, t, idx, count }) => {
  const p = spr(lt, 10, 220), size = it.size ?? 34, ink = col(it.ink, C.ink);
  return (
    <Place it={{ ...it, still: true }} t={t} idx={idx} s={0.5 + 0.5 * p} o={clamp01(lt * 8)}>
      <div style={{ fontFamily: F.mono, fontWeight: 700, fontSize: size, color: ink, background: "#fff", border: `3px solid ${ink}`, borderRadius: 999, padding: `${size * 0.2}px ${size * 0.6}px`, boxShadow: `4px 4px 0 ${ink}`, whiteSpace: "pre" }}>{`${it.label}: ${count}`}</div>
    </Place>
  );
};
const Sticker: React.FC<IP> = ({ it, lt, t, idx }) => {
  const p = spr(lt, 10, 170), w = it.w ?? 520;
  const head = it.head as Any | undefined;
  return (
    <Place it={it} t={t} idx={idx} s={0.55 + 0.45 * p} r={(1 - p) * (it.from ?? -12)} o={clamp01(lt * 9) * outK(it, lt)}>
      <div style={{ position: "relative", width: w, filter: "drop-shadow(0 14px 18px rgba(0,0,0,.22)) drop-shadow(0 2px 3px rgba(0,0,0,.18))" }}>
        <Img src={staticFile(it.src)} style={{ width: w, display: "block" }} />
        {head ? <Img src={staticFile(head.src)} style={{ position: "absolute", width: w * (head.w ?? 0.62) * (head.scale ?? 1.55), left: "50%", top: head.y ?? 0, transform: "translate(-50%, -62%)" }} /> : null}
      </div>
    </Place>
  );
};
const Tape: React.FC<{ w: number; r: number; top: number; left: string }> = ({ w, r, top, left }) => (
  <div style={{ position: "absolute", top, left, width: w, height: w * 0.32, background: "rgba(238,226,196,0.78)", transform: `translateX(-50%) rotate(${r}deg)`, boxShadow: "0 1px 2px rgba(0,0,0,.12)", backdropFilter: "blur(1px)" }} />
);
const Card: React.FC<IP> = ({ it, lt, t, idx }) => {
  const p = spr(lt, 12, 160), w = it.w ?? 560, pol = !!it.polaroid, pad = it.pad ?? (pol ? 22 : 14);
  const media = String(it.src);
  return (
    <Place it={it} t={t} idx={idx} s={1.18 - 0.18 * p} r={(1 - p) * (it.from ?? 9)} dy={(1 - p) * -140} o={clamp01(lt * 7) * outK(it, lt)}>
      <div style={{ width: w, background: it.frame === false ? "transparent" : "#fbfaf6", padding: it.frame === false ? 0 : `${pad}px ${pad}px ${pol ? pad * 3.6 : pad}px`, boxShadow: "0 18px 30px rgba(0,0,0,.20), 0 2px 4px rgba(0,0,0,.15)", position: "relative" }}>
        {media.endsWith(".mp4")
          ? <Sequence from={Math.round((t - lt) * FPS)} layout="none"><OffthreadVideo src={staticFile(media)} muted style={{ width: "100%", display: "block", aspectRatio: it.aspect, objectFit: "cover" }} /></Sequence>
          : <Img src={staticFile(media)} style={{ width: "100%", display: "block", aspectRatio: it.aspect, objectFit: "cover" }} />}
        {pol && it.caption ? <div style={{ position: "absolute", left: 0, right: 0, bottom: pad * 0.9, textAlign: "center", fontFamily: F.hand, fontSize: w * 0.075, color: C.ink }}>{it.caption}</div> : null}
        {it.tape !== false ? <Tape w={w * 0.3} r={-4 + 8 * rnd(idx)} top={-w * 0.05} left="50%" /> : null}
      </div>
    </Place>
  );
};
const NOTE: Record<string, string> = { yellow: "#f7dc4a", pink: "#f6a5c0", green: "#a8dba0", blue: "#9cc6ef", orange: "#f7b679" };
const Note: React.FC<IP> = ({ it, lt, t, idx }) => {
  const p = spr(lt, 9, 240), s = it.w ?? 240, bg = NOTE[it.color ?? "yellow"] ?? col(it.color);
  return (
    <Place it={it} t={t} idx={idx} s={0.3 + 0.7 * p} o={clamp01(lt * 12) * outK(it, lt)}>
      <div style={{ width: s, height: s * 0.92, background: bg, boxShadow: "0 10px 16px rgba(0,0,0,.16), 0 1px 2px rgba(0,0,0,.2)", display: "flex", alignItems: "center", justifyContent: "center", position: "relative", fontFamily: F.hand, fontSize: it.size ?? s * 0.2, color: C.ink, textAlign: "center", padding: 14, lineHeight: 1.05 }}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: s * 0.16, background: "rgba(0,0,0,.06)" }} />
        {it.text}
      </div>
    </Place>
  );
};
const Stamp: React.FC<IP> = ({ it, lt, t, idx }) => {
  const p = ease(lt, 0, 0.16, Easing.in(Easing.quad)), size = it.size ?? 64, c = col(it.color, C.blue);
  return (
    <Place it={{ ...it, still: true }} t={t} idx={idx} s={1.7 - 0.7 * p} o={p * 0.85 * outK(it, lt)}>
      <div style={{ border: `5px solid ${c}`, outline: `2px solid ${c}`, outlineOffset: 5, padding: `${size * 0.12}px ${size * 0.35}px`, color: c, fontFamily: F.mono, fontWeight: 700, fontSize: size, letterSpacing: "0.04em", whiteSpace: "pre", textAlign: "center", lineHeight: 1.1 }}>
        {it.text}{it.sub ? <div style={{ fontSize: size * 0.32, letterSpacing: "0.1em" }}>{it.sub}</div> : null}
      </div>
    </Place>
  );
};

/* hand-drawn marks: each one draws itself on */
const DOODLE: Record<string, { vb: string; d: string[] }> = {
  underline: { vb: "0 0 400 40", d: ["M6 26 C 70 10, 130 34, 200 20 S 330 8, 394 22"] },
  arrow: { vb: "0 0 200 140", d: ["M10 20 C 60 10, 130 30, 168 112", "M138 104 L 170 116 L 182 84"] },
  circle: { vb: "0 0 300 200", d: ["M150 12 C 260 10, 296 90, 270 140 C 240 196, 60 200, 26 140 C -2 86, 50 18, 170 20"] },
  plus: { vb: "0 0 60 60", d: ["M30 6 L 30 54", "M6 30 L 54 30"] },
  heart: { vb: "0 0 120 110", d: ["M60 100 C 10 70, 0 40, 20 20 C 38 4, 56 14, 60 30 C 64 14, 82 4, 100 20 C 120 40, 110 70, 60 100"] },
  sparkle: { vb: "0 0 80 80", d: ["M40 4 C 42 30, 50 38, 76 40 C 50 42, 42 50, 40 76 C 38 50, 30 42, 4 40 C 30 38, 38 30, 40 4"] },
  squiggle: { vb: "0 0 300 60", d: ["M6 40 C 30 6, 50 54, 76 24 S 120 6, 140 34 S 190 56, 210 22 S 270 10, 294 36"] },
  cloud: { vb: "0 0 420 300", d: ["M90 210 C 30 210, 20 140, 70 120 C 50 60, 130 30, 170 70 C 190 20, 280 20, 290 80 C 360 60, 410 130, 350 170 C 390 220, 320 260, 280 230 C 250 270, 160 270, 150 230 C 130 250, 100 240, 90 210", "M110 250 A 16 16 0 1 0 111 250", "M70 285 A 10 10 0 1 0 71 285"] },
  scribble: { vb: "0 0 200 120", d: ["M20 70 L 60 30 L 70 90 L 110 20 L 120 100 L 160 40 L 180 80 M 30 90 L 170 50"] },
  check: { vb: "0 0 100 80", d: ["M8 44 L 36 70 L 92 8"] },
};
const Doodle: React.FC<IP> = ({ it, lt, t, idx }) => {
  const sp = DOODLE[it.shape ?? "underline"] ?? DOODLE.underline, dur = it.dur ?? 0.45;
  const [, , vw, vh] = sp.vb.split(" ").map(Number), w = it.w ?? vw, h = (w * vh) / vw;
  return (
    <Place it={{ ...it, still: it.still ?? true }} t={t} idx={idx} o={outK(it, lt)}>
      <svg width={w} height={h} viewBox={sp.vb} style={{ overflow: "visible" }}>
        {sp.d.map((d, i) => {
          const k = ease(lt, (i * dur) / sp.d.length, ((i + 1) * dur) / sp.d.length, Easing.inOut(Easing.quad));
          return <path key={i} d={d} pathLength={1} fill="none" stroke={col(it.color, C.blue)} strokeWidth={(it.stroke ?? 6) * (vw / w)} strokeLinecap="round" strokeLinejoin="round" strokeDasharray="1 1" strokeDashoffset={1 - k} />;
        })}
      </svg>
    </Place>
  );
};
/** An app window: a dark frame with traffic lights, a title, a running timecode, the media, and optional edit tracks. */
const Window: React.FC<IP> = ({ it, lt, t, idx }) => {
  const p = spr(lt, 13, 170), w = it.w ?? 900, media = it.src ? String(it.src) : "";
  const tc = Math.max(0, lt) + (it.tc ?? 12.5), f2 = (n: number) => String(Math.floor(n)).padStart(2, "0");
  const tracks: [string, number, number, string][] = [["V2", 0.08, 0.86, C.pink], ["V1", 0, 1, C.blue], ["A1", 0, 1, "#6fd08c"], ["FX", 0.12, 0.7, "#f7dc4a"]];
  const ph = (it.playhead0 ?? 0.15) + 0.06 * Math.max(0, lt);
  return (
    <Place it={{ ...it, still: it.still ?? true }} t={t} idx={idx} s={0.82 + 0.18 * p} dy={(1 - p) * 120} o={clamp01(lt * 7) * outK(it, lt)}>
      <div style={{ width: w, background: "#1d1c1f", borderRadius: 22, boxShadow: "0 24px 40px rgba(0,0,0,.30)", overflow: "hidden", fontFamily: F.mono, color: "#e9e6df" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "16px 20px", fontSize: w * 0.022 }}>
          {["#ff5f57", "#febc2e", "#28c840"].map((c) => <i key={c} style={{ width: 14, height: 14, borderRadius: 7, background: c, display: "block" }} />)}
          <span style={{ marginLeft: 12, opacity: 0.75 }}>{it.title ?? "untitled"}</span>
          <span style={{ marginLeft: "auto", fontWeight: 700 }}>{`00:00:${f2(tc)}:${f2((tc % 1) * 30)}`}</span>
        </div>
        {media ? (media.endsWith(".mp4")
          ? <Sequence from={Math.round((t - lt) * FPS)} layout="none"><OffthreadVideo src={staticFile(media)} muted style={{ width: "100%", display: "block", aspectRatio: it.aspect ?? "16/10", objectFit: "cover" }} /></Sequence>
          : <Img src={staticFile(media)} style={{ width: "100%", display: "block", aspectRatio: it.aspect ?? "16/10", objectFit: "cover" }} />) : null}
        {it.tracks ? (
          <div style={{ position: "relative", padding: "18px 20px 20px", display: "flex", flexDirection: "column", gap: 12 }}>
            {tracks.map(([n, a, b, c], i) => (
              <div key={n} style={{ display: "flex", alignItems: "center", gap: 14, fontSize: w * 0.018 }}>
                <span style={{ width: 34, opacity: 0.6 }}>{n}</span>
                <div style={{ position: "relative", flex: 1, height: w * 0.026 }}>
                  {[0, 1, 2, 3].map((j) => { const s0 = a + (b - a) * (j / 4) + 0.01, s1 = a + (b - a) * ((j + 0.8) / 4); return <div key={j} style={{ position: "absolute", left: `${s0 * 100}%`, width: `${(s1 - s0) * 100}%`, top: 0, bottom: 0, background: c, borderRadius: 5, opacity: i === 2 ? 0.9 : 1 }} />; })}
                </div>
              </div>
            ))}
            <div style={{ position: "absolute", top: 10, bottom: 10, left: `calc(68px + ${clamp01(ph) * 100}% * 0.86)`, width: 3, background: "#ff4d4d" }} />
          </div>
        ) : null}
      </div>
    </Place>
  );
};

/** A plain image or clip with no frame: a layer of a paper-cutout scene, a prop, a puppet part, a background plate. */
const Layer: React.FC<IP> = ({ it, lt, t, idx }) => {
  const p = it.enter === "none" ? 1 : spr(lt, 14, 150), media = String(it.src), w = it.w ?? W;
  const from = it.enter === "rise" ? 60 : it.enter === "drop" ? -60 : 0;
  return (
    <Place it={{ ...it, still: it.still ?? true }} t={t} idx={idx} dy={(1 - p) * from} o={(it.enter === "none" ? 1 : clamp01(lt * 6)) * outK(it, lt)}>
      {media.endsWith(".mp4")
        ? <Sequence from={Math.round((t - lt) * FPS)} layout="none"><OffthreadVideo src={staticFile(media)} muted style={{ width: w, display: "block" }} /></Sequence>
        : <Img src={staticFile(media)} style={{ width: w, display: "block" }} />}
    </Place>
  );
};
/** An image sequence (frames/0001.png ...) played at its own rate, on twos by default: hand-drawn animation. */
const Frames: React.FC<IP> = ({ it, lt, t, idx }) => {
  const fps = it.fps ?? 12, n = it.count ?? 1, i = it.loop === false ? Math.min(n - 1, Math.floor(lt * fps)) : Math.floor(lt * fps) % n;
  const name = `${it.dir}/${String(i + (it.first ?? 1)).padStart(it.pad ?? 4, "0")}.${it.ext ?? "png"}`;
  return (
    <Place it={{ ...it, still: it.still ?? true }} t={t} idx={idx} o={outK(it, lt)}>
      <Img src={staticFile(name)} style={{ width: it.w ?? W, display: "block" }} />
    </Place>
  );
};
/** A torn-paper caption card. Words appear on their spoken times ("sync": true); "hl" words turn red. */
const tornPath = (seed: number, n = 28, j = 0.035) => {
  const pts: string[] = [];
  for (let i = 0; i <= n; i++) pts.push(`${(i / n) * 100}% ${(rnd(seed + i) * j * 100).toFixed(2)}%`);
  for (let i = 0; i <= n; i++) pts.push(`${(1 - rnd(seed + 50 + i) * j * 0.6) * 100}% ${(i / n) * 100}%`);
  for (let i = n; i >= 0; i--) pts.push(`${(i / n) * 100}% ${(100 - rnd(seed + 100 + i) * j * 100).toFixed(2)}%`);
  for (let i = n; i >= 0; i--) pts.push(`${(rnd(seed + 150 + i) * j * 60).toFixed(2)}% ${(i / n) * 100}%`);
  return `polygon(${pts.join(", ")})`;
};
const Caption: React.FC<IP> = ({ it, lt, t, idx }) => {
  const p = spr(lt, 13, 200), size = it.size ?? 76, hl = new Set(((it.hl ?? []) as string[]).map((x) => x.toLowerCase()));
  const font = it.font ? family(it.font) : F.display, words = String(it.text).split(" "), wt: number[] | undefined = it.wt;
  return (
    <Place it={{ ...it, still: it.still ?? true, y: it.y ?? 1500 }} t={t} idx={idx} s={0.92 + 0.08 * p} o={clamp01(lt * 8) * outK(it, lt)}>
      <div style={{ filter: "drop-shadow(0 10px 14px rgba(0,0,0,.35))" }}>
        <div style={{ width: it.w ?? 620, minHeight: size * 1.9, background: col(it.paper, "#f1e6cf"), clipPath: tornPath(idx * 7 + 11), padding: `${size * 0.42}px ${size * 0.5}px`, display: "flex", flexWrap: "wrap", justifyContent: "center", alignContent: "center", gap: `0 ${size * 0.26}px`, textAlign: "center",
          fontFamily: font, fontSize: size, lineHeight: 1.02, color: col(it.color, C.ink), textTransform: it.upper === false ? "none" : "uppercase", letterSpacing: "0.01em" }}>
          {words.map((w, i) => {
            const k = wt ? lt - wt[i] : lt;
            return <span key={i} style={{ opacity: wt && k < 0 ? 0 : 1, color: hl.has(w.toLowerCase().replace(/[^\p{L}\p{N}]/gu, "")) ? col(it.hlColor, C.red) : undefined, transform: `translateY(${wt ? (1 - ease(k, 0, 0.12)) * 10 : 0}px)` }}>{w}</span>;
          })}
        </div>
      </div>
    </Place>
  );
};
/** A dotted route that draws itself between points, with a dot at its head: a journey on a map. */
const Route: React.FC<IP> = ({ it, lt, t, idx }) => {
  const pts = it.points as [number, number][], dur = it.dur ?? 1.6, k = ease(lt, 0, dur, Easing.inOut(Easing.cubic));
  const d = pts.map(([x, y], i) => `${i ? "L" : "M"}${x} ${y}`).join(" "), c = col(it.color, C.red);
  let L = 0; const seg = pts.slice(1).map((q, i) => { const l = Math.hypot(q[0] - pts[i][0], q[1] - pts[i][1]); L += l; return l; });
  let left = k * L, hx = pts[0][0], hy = pts[0][1];
  for (let i = 0; i < seg.length; i++) { if (left <= seg[i]) { const u = left / seg[i]; hx = pts[i][0] + (pts[i + 1][0] - pts[i][0]) * u; hy = pts[i][1] + (pts[i + 1][1] - pts[i][1]) * u; break; } left -= seg[i]; hx = pts[i + 1][0]; hy = pts[i + 1][1]; }
  return (
    <div style={{ position: "absolute", inset: 0, zIndex: it.z ?? idx, opacity: outK(it, lt) }}>
      <svg width={W} height={H}>
        <defs><mask id={`rm${idx}`}><path d={d} pathLength={1} fill="none" stroke="#fff" strokeWidth={(it.stroke ?? 7) + 6} strokeDasharray="1 1" strokeDashoffset={1 - k} strokeLinecap="round" /></mask></defs>
        <path d={d} fill="none" stroke={c} strokeWidth={it.stroke ?? 7} strokeDasharray={it.dash ?? "2 16"} strokeLinecap="round" mask={`url(#rm${idx})`} />
        {k > 0 && k < 1 ? <circle cx={hx} cy={hy} r={(it.stroke ?? 7) * 1.6} fill={c} /> : null}
      </svg>
    </div>
  );
};
/** Floating particles: embers rising, dust drifting, confetti falling. Deterministic, so every render matches. */
const Particles: React.FC<IP> = ({ it, lt, idx }) => {
  const n = it.count ?? 40, [ax, ay, aw, ah] = (it.area ?? [0, 0, W, H]) as number[], kind = it.style ?? "embers";
  const c = col(it.color, kind === "embers" ? "#ffcf5a" : C.ink);
  return (
    <div style={{ position: "absolute", inset: 0, zIndex: it.z ?? idx, opacity: clamp01(lt * 3) * outK(it, lt), pointerEvents: "none" }}>
      {Array.from({ length: n }, (_, i) => {
        const sp = (it.speed ?? 1) * (0.5 + rnd(i * 3.3 + idx)), life = 3 / sp, ph = (lt + rnd(i * 5.1) * life) % life, u = ph / life;
        const dir = kind === "confetti" ? 1 : kind === "dust" ? 0.15 : -1;
        const x = ax + rnd(i * 7.7 + idx) * aw + Math.sin(lt * 1.3 + i) * 14, y = ay + (dir < 0 ? (1 - u) : u) * ah * Math.abs(dir || 1) + (dir === 0.15 ? rnd(i) * ah : 0);
        const size = (it.size ?? 8) * (0.5 + rnd(i * 2.2));
        return <div key={i} style={{ position: "absolute", left: x, top: kind === "dust" ? ay + rnd(i * 9.1) * ah + Math.sin(lt * 0.7 + i) * 20 : y, width: kind === "confetti" ? size * 0.5 : size, height: kind === "confetti" ? size * 1.4 : size, borderRadius: kind === "confetti" ? 1 : "50%", background: kind === "confetti" ? [C.pink, C.blue, C.yellow, C.green][i % 4] : c, opacity: Math.sin(Math.PI * u) * (kind === "dust" ? 0.5 : 0.95), transform: `rotate(${lt * 200 * (i % 2 ? 1 : -1)}deg)`, boxShadow: kind === "embers" ? `0 0 ${size * 1.5}px ${c}` : undefined }} />;
      })}
    </div>
  );
};

const ITEM: Record<string, React.FC<IP>> = { display: Display, serif: Serif, hand: Hand, pill: Pill, sticker: Sticker, card: Card, note: Note, stamp: Stamp, doodle: Doodle, window: Window, layer: Layer, frames: Frames, caption: Caption, route: Route, particles: Particles };

/* ---------------- scenes and the whip between them ---------------- */
const lerpC = (a: number, b: number, k: number) => a + (b - a) * k;
/** A landscape picture inside the 9:16 post: black bars, a caption band on top. The scene inside is authored at 1080x1920 and
    shown through a window of "h" px (default 608, a 16:9 picture) centred at "y"; the caption sits in the band above it. */
const LetterboxFrame: React.FC<{ lb: Any; children: React.ReactNode }> = ({ lb, children }) => {
  const h = lb.h ?? 608, y = lb.y ?? 760, top = y - h / 2;
  return (
    <AbsoluteFill style={{ background: col(lb.bar, "#000") }}>
      <div style={{ position: "absolute", left: 0, top, width: W, height: h, overflow: "hidden" }}>
        <div style={{ position: "absolute", left: 0, top: -(H - h) / 2, width: W, height: H }}>{children}</div>
      </div>
      {lb.caption ? <div style={{ position: "absolute", left: 60, right: 60, bottom: H - top + (lb.gap ?? 34), textAlign: "center", color: col(lb.color, "#fff"), fontFamily: lb.font ? family(lb.font) : F.serif, fontSize: lb.size ?? 52, lineHeight: 1.18, whiteSpace: "pre-line" }}>{lb.caption}</div> : null}
    </AbsoluteFill>
  );
};
const WHIP = 0.2;   // seconds on each side of a cut
const POP = 0.22;   // a pop scales the new scene in over the old one
const dirOf = (s?: string) => ({ "whip-left": [-1, 0], "whip-right": [1, 0], "whip-up": [0, -1], "whip-down": [0, 1] } as Record<string, number[]>)[s ?? ""] ?? null;
const Scene: React.FC<{ sc: Any; t: number; i: number }> = ({ sc, t, i }) => {
  const next = plan.scenes[i + 1] as Any | undefined;
  let x = 0, y = 0, blur = 0, o = 1, s = 1;
  const inDir = dirOf(sc.in), outDir = next ? dirOf(next.in) : null;
  if (inDir && t < sc.start + WHIP) { const k = 1 - ease(t, sc.start, sc.start + WHIP, Easing.out(Easing.cubic)); x = -inDir[0] * W * k; y = -inDir[1] * H * k; blur = 60 * k; }
  if (outDir && t > sc.end - WHIP) { const k = ease(t, sc.end - WHIP, sc.end, Easing.in(Easing.cubic)); x = outDir[0] * W * k; y = outDir[1] * H * k; blur = 60 * k; }
  if (sc.in === "pop" && t < sc.start + POP) { const k = ease(t, sc.start, sc.start + POP); s = 1.1 - 0.1 * k; o = clamp01(k * 2.5); }
  const items = sc.items as Any[];
  const notes = (upto: number) => items.filter((n) => n.kind === "note" && n.t <= upto).length;
  const horiz = inDir?.[0] || outDir?.[0];
  // camera: a slow push across the scene ("camera": {"from": 1, "to": 1.08}); items follow it by their "depth"
  const cam = sc.camera ? lerpC(sc.camera.from ?? 1, sc.camera.to ?? 1.06, ease(t, sc.start, sc.end + 0.3, Easing.inOut(Easing.sin))) : 1;
  const g = sc.grade as Any | undefined;
  const grade = g ? `sepia(${g.warm ?? 0}) saturate(${g.sat ?? 1}) contrast(${g.contrast ?? 1}) brightness(${g.bright ?? 1})` : "";
  const lb = sc.letterbox as Any | undefined;
  const content = (
    <CamCtx.Provider value={cam}>
      <AbsoluteFill style={{ transform: cam !== 1 ? `scale(${1 + (cam - 1) * (sc.bgDepth ?? 0.4)})` : undefined }}><Bg bg={sc.bg ?? {}} t={t} seed={i + 3} start={sc.start} /></AbsoluteFill>
      {items.map((it, j) => {
        const lt = t - it.t;
        if (lt < 0) return null;
        if (it.kind === "counter") return <Counter key={j} it={it} lt={lt} t={t} idx={j} count={it.values ? (it.values as [number, number][]).filter(([at]) => at <= t).slice(-1)[0]?.[1] ?? 0 : notes(t)} />;
        const Cmp = ITEM[it.kind];
        return Cmp ? <Cmp key={j} it={it} lt={lt} t={t} idx={j} /> : null;
      })}
      {sc.vignette ? <AbsoluteFill style={{ background: `radial-gradient(ellipse 75% 70% at 50% 48%, transparent 55%, rgba(20,10,0,${sc.vignette}) 100%)`, zIndex: 900 }} /> : null}
      {sc.texture ? <AbsoluteFill style={{ zIndex: 901, opacity: sc.texture }}><Grain seed={i + 40} o={0.35} mottle={0.3} /></AbsoluteFill> : null}
    </CamCtx.Provider>
  );
  return (
    <AbsoluteFill style={{ transform: `translate(${x}px, ${y}px) scale(${s})`, opacity: o, filter: [blur > 0.5 ? `url(#whip${i})` : "", grade].filter(Boolean).join(" ") || undefined }}>
      <svg width={0} height={0} style={{ position: "absolute" }}><filter id={`whip${i}`} x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation={horiz ? `${blur} 0` : `0 ${blur}`} /></filter></svg>
      {lb ? <LetterboxFrame lb={lb}>{content}</LetterboxFrame> : content}
    </AbsoluteFill>
  );
};

export const Reel: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const scenes = plan.scenes as Any[];
  return (
    <AbsoluteFill style={{ background: "#111", overflow: "hidden" }}>
      <BoilDefs amp={plan.boil ?? 2.2} />
      {scenes.map((sc, i) => {
        // a whip overlaps the two scenes by WHIP on each side; a cut or a pop does not
        const nx = scenes[i + 1], pre = dirOf(sc.in) ? WHIP : 0, post = nx && dirOf(nx.in) ? WHIP : nx && nx.in === "pop" ? POP : 0;
        return t >= sc.start - pre && t < sc.end + post ? <Scene key={i} sc={sc} t={t} i={i} /> : null;
      })}
      {plan.voice ? <Audio src={staticFile(plan.voice)} /> : null}
    </AbsoluteFill>
  );
};
