/* A 9:16 collage reel. Everything is a pure function of time t, read from src/plan.json (written by tools/plan.py).
   Scenes sit on paper backgrounds; items (stickers, cards, notes, words, doodles) land on the voice's word times. */
import React from "react";
import { AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, interpolate, spring, staticFile, useCurrentFrame, Easing, delayRender, continueRender } from "remotion";
import { makeUI } from "./ui";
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
import { loadFont as NotoSerif } from "@remotion/google-fonts/NotoSerif";

type Any = Record<string, any>;
const plan = P as unknown as Any;
// "size": [1920, 1080] in reel.json makes a 16:9 film. The default is a 9:16 reel.
const [W, H] = (plan.size ?? [1080, 1920]) as number[], FPS = 30;
const C = plan.colors as Record<string, string>;
const col = (c?: string, d = C.ink) => (c ? C[c] ?? c : d);

/* ---------------- fonts: four roles, each one family ---------------- */
// Fonts a reel can name. Add a Google font here (import it above) to use it in reel.json.
const LOADERS: Record<string, () => { fontFamily: string }> = { BagelFatOne, LilitaOne, Chewy, DynaPuff, InstrumentSerif, Caveat, CaveatBrush, Kalam, Gaegu, SpaceMono, Anton, BebasNeue, Oswald, ArchivoBlack, PermanentMarker, SpecialElite, Bangers, NotoSerif };
const family = (name: string) => (LOADERS[name] ? LOADERS[name]().fontFamily : name);
/** Font files in public/ ("fontFiles" in reel.json) for a family that is not in LOADERS, such as a brand font. */
const useFontFiles = () => {
  const files = (plan.fontFiles ?? []) as Any[];
  const [handle] = React.useState(() => (files.length ? delayRender("font files") : null));
  React.useEffect(() => {
    if (handle == null) return;
    Promise.all(files.map((f) => new FontFace(f.family, `url(${staticFile(f.file)})`, { weight: String(f.weight ?? "400") }).load().then((ff) => { (document.fonts as unknown as { add: (f: FontFace) => void }).add(ff); })))
      .catch((e) => console.warn("font file failed to load", e)).finally(() => continueRender(handle));
  }, [handle]);
};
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
/** Step time on drawings: "step": 2 holds each pose for 2 frames (animation on twos). */
const q = (x: number, step?: number) => (step ? (Math.floor((x * FPS) / step + 1e-6) * step) / FPS : x);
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
  if (kind === "proof") {   // a print proof: crop marks in the corners, registration targets, and dashed guide lines at "guides" (y in px)
    const m = col(bg.marks, C.accent ?? C.blue), ins = bg.inset ?? 56, L = 34, gs = (bg.guides ?? []) as number[];
    const crop = (x: number, y: number, sx: number, sy: number) => `M${x - sx * 10} ${y}h${-sx * L}M${x} ${y - sy * 10}v${-sy * L}`;
    const target = (x: number, y: number) => <g key={`${x}-${y}`}><circle cx={x} cy={y} r={9} fill="none" stroke={m} strokeWidth={1.5} /><path d={`M${x - 16} ${y}h32M${x} ${y - 16}v32`} stroke={m} strokeWidth={1.5} /></g>;
    return (
      <AbsoluteFill style={{ background: col(bg.color, "#f4f3ef") }}>
        <svg width={W} height={H} style={{ position: "absolute", inset: 0, opacity: bg.opacity ?? 0.7 }}>
          <path d={[crop(ins, ins, 1, 1), crop(W - ins, ins, -1, 1), crop(ins, H - ins, 1, -1), crop(W - ins, H - ins, -1, -1)].join("")} stroke={m} strokeWidth={1.5} fill="none" />
          {[target(W / 2, ins * 0.6), target(W / 2, H - ins * 0.6)]}
          {gs.map((y, i) => <path key={i} d={`M0 ${y}H${W}`} stroke={m} strokeWidth={1.2} strokeDasharray="7 7" />)}
        </svg>
        {bg.grain ? <Grain seed={seed} /> : null}
      </AbsoluteFill>
    );
  }
  if (kind === "flat") return <AbsoluteFill style={{ background: col(bg.color, "#a62000") }}>{bg.grain ? <Grain seed={seed} /> : null}</AbsoluteFill>;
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
/** "breathe": {"scale": 0.06, "period": 4} pulses the size slowly. */
const breathe = (it: Any, lt: number) => (it.breathe ? 1 + ((it.breathe.scale ?? 0.06) / 2) * (1 - Math.cos((2 * Math.PI * lt) / (it.breathe.period ?? 4))) : 1);
/** "keys": [[seconds after landing, {x, y, rot, scale, o}], ...] moves an item after it lands (eased in and out).
    Use it for puppet limbs (with "origin" as the pivot), a slow drift, a date that slides away. */
const keyed = (it: Any, lt: number) => {
  const k = keyed0(it, lt);
  if (it.drift) { k.x += it.drift[0] * lt; k.y += (it.drift[1] ?? 0) * lt; }   // "drift": [px/s, px/s], a slow slide
  return k;
};
/** "keyEase" on an item: how its keys move. "in" speeds up into the next key (a drift before a hard cut), "out" lands soft. */
const KEYEASE: Record<string, (x: number) => number> = { inOut: Easing.inOut(Easing.cubic), in: Easing.in(Easing.cubic), out: Easing.out(Easing.cubic), linear: (x) => x };
const keyed0 = (it: Any, lt: number) => {
  const base: Any = { x: it.x ?? W / 2, y: it.y ?? H / 2, rot: it.rot ?? 0, scale: it.scale ?? 1, o: 1 };
  const keys = it.keys as [number, Any][] | undefined;
  if (!keys || !keys.length) return base;
  let prev: [number, Any] = [0, base], cur: Any = { ...base };
  for (const [at, v] of keys) {
    const next = { ...prev[1], ...v };
    if (lt <= at) { const k = ease(lt, prev[0], at, KEYEASE[it.keyEase ?? "inOut"] ?? KEYEASE.inOut); for (const f of ["x", "y", "rot", "scale", "o"]) (cur as Any)[f] = (prev[1] as Any)[f] + ((next as Any)[f] - (prev[1] as Any)[f]) * k; return cur; }
    prev = [at, next]; cur = { ...next };
  }
  return cur;
};
type Cam = { s: number; fx: number; fy: number };
const CamCtx = React.createContext<Cam>({ s: 1, fx: W / 2, fy: H / 2 });
/** The filters an item asks for, in order: boil, white cut edge, contact shadow, blur, glow, erode on the way out. */
const itemFilter = (it: Any, t: number, lt: number, idx: number) => {
  const defs: React.ReactNode[] = [], fx: string[] = [], b = it.boil as Any | undefined;
  if (b) {
    const hold = b.every ?? b.hold ?? 2, loop = b.loop ?? 6, k = hold > 0 ? Math.floor((t * FPS) / hold + 1e-6) % loop : 0;
    if (b.amp == null && b.cell == null && b.loop == null && b.seed == null) fx.push(`url(#boil${k % 6})`);
    else {
      const amp = b.amp ?? plan.boil ?? 2.2, cell = b.cell ?? 45, seed = b.seed ?? idx, id = `bi-${seed}-${k}-${String(amp).replace(".", "_")}-${cell}`;
      defs.push(<filter key="b" id={id}><feTurbulence type="fractalNoise" baseFrequency={1 / cell} numOctaves={b.octaves ?? 2} seed={seed * 17 + k} /><feDisplacementMap in="SourceGraphic" scale={2 * amp} xChannelSelector="R" yChannelSelector="G" /></filter>);
      fx.push(`url(#${id})`);
    }
  }
  if (it.edge) { const e = it.edge, c = col(it.edgeColor, "#ffffff"); fx.push(`drop-shadow(${e}px 0 0 ${c}) drop-shadow(-${e}px 0 0 ${c}) drop-shadow(0 ${e}px 0 ${c}) drop-shadow(0 -${e}px 0 ${c})`); }
  if (it.shadow ?? it.edge) fx.push(typeof it.shadow === "string" ? `drop-shadow(${it.shadow})` : "drop-shadow(0 4px 6px rgba(0,0,0,0.3))");
  if (it.blur) fx.push(`blur(${it.blur}px)`);
  if (it.glow) { const r = it.glow.r ?? it.glow.radius ?? 18, c = col(it.glow.color, C.yellow); fx.push(`drop-shadow(0 0 ${r}px ${c}) drop-shadow(0 0 ${r * 2.2}px ${c})`); }
  if (it.out != null && it.outMode === "erode") {
    // the drawing breaks up: a noise mask removes more of it on each drawing
    const u = clamp01((lt - it.out) / (it.outDur ?? 0.6)), th = 0.2 + 0.75 * u, id = `er-${idx}-${Math.round(th * 100)}`;
    defs.push(<filter key="e" id={id} colorInterpolationFilters="sRGB"><feTurbulence type="fractalNoise" baseFrequency={0.035} numOctaves={2} seed={idx + 5} /><feColorMatrix type="matrix" values={`0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  12 0 0 0 ${-12 * th}`} result="n" /><feComposite in="SourceGraphic" in2="n" operator="in" /></filter>);
    fx.push(`url(#${id})`);
  }
  return { filter: fx.join(" ") || undefined, defs: defs.length ? <svg width={0} height={0} style={{ position: "absolute" }}>{defs}</svg> : null };
};
const Place: React.FC<{ it: Any; t: number; idx: number; s?: number; r?: number; dy?: number; o?: number; anchor?: string; children: React.ReactNode }> = ({ it, t, idx, s = 1, r = 0, dy = 0, o = 1, anchor = "center", children }) => {
  const lt = t - (it.t ?? 0), id = idle(it, t, idx), k = keyed(it, lt), cam = React.useContext(CamCtx);
  const tx = anchor === "left" ? "0%" : anchor === "right" ? "-100%" : "-50%";
  const par = 1 + (cam.s - 1) * (it.depth ?? 1);   // parallax: depth 0 stays put, depth 1 moves with the camera, 1.4 moves past it
  const f = itemFilter(it, t, lt, idx), fin = it.fadeIn ? clamp01(lt / it.fadeIn) : 1;
  return (
    <div style={{ position: "absolute", inset: 0, transform: par !== 1 ? `scale(${par})` : undefined, transformOrigin: `${cam.fx}px ${cam.fy}px`, zIndex: it.z ?? idx, pointerEvents: "none" }}>
      {f.defs}
      <div style={{ position: "absolute", left: k.x, top: k.y, opacity: o * k.o * fin * (it.opacity ?? 1), filter: f.filter,
        transform: `translate(${tx}, -50%) translateY(${dy + id.y}px) rotate(${k.rot + r + id.r}deg) scale(${s * k.scale * breathe(it, lt)})`, transformOrigin: it.origin ?? (anchor === "left" ? "0% 50%" : anchor === "right" ? "100% 50%" : "50% 50%") }}>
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
const outK = (it: Any, lt: number) => {
  if (it.out == null) return 1;
  if (it.outMode === "erode") return lt < it.out + (it.outDur ?? 0.6) ? 1 : 0;
  const d = it.outDur ?? 0.22;
  return d <= 0 ? (lt < it.out ? 1 : 0) : 1 - ease(lt, it.out, it.out + d);
};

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
      <Line it={{ ...it, size }} lt={lt} style={{ fontFamily: it.font ? family(it.font) : F.display, fontSize: size, lineHeight: 1, color: col(it.color, C.pink), textShadow: shadow, WebkitTextStroke: stroke, paintOrder: "stroke fill", letterSpacing: "-0.01em" }}
        reveal={(k) => { const p = spr(k, 9, 230); return { transform: `scale(${0.35 + 0.65 * p}) rotate(${(1 - p) * -6}deg)`, opacity: clamp01(k * 10) }; }} />
    </Place>
  );
};
const Serif: React.FC<IP> = ({ it, lt, t, idx }) => { const fam = it.font ? family(it.font) : F.serif, size = fitSize(String(it.text), it.size ?? 96, fam, room(it)); return (
  <Place it={{ ...it, still: it.still ?? true }} t={t} idx={idx} anchor={it.align ?? "left"} o={outK(it, lt)}>
    <Line it={{ ...it, size }} lt={lt} style={{ fontFamily: fam, fontSize: size, lineHeight: 1.05, color: col(it.color, C.ink), fontStyle: it.italic ? "italic" : "normal", letterSpacing: "-0.01em" }}
      reveal={(k) => { const p = ease(k, 0, 0.32); return { opacity: p, transform: `translateY(${(1 - p) * 26}px)`, filter: `blur(${(1 - p) * 6}px)` }; }} />
  </Place>
); };
const Hand: React.FC<IP> = ({ it, lt, t, idx }) => {
  const dur = Math.min(0.9, 0.045 * String(it.text).length + 0.15), p = ease(lt, 0, dur, Easing.inOut(Easing.quad));
  return (
    <Place it={{ ...it, still: it.still ?? true }} t={t} idx={idx} anchor={it.align ?? "left"} o={outK(it, lt)}>
      <div style={{ fontFamily: it.font ? family(it.font) : F.hand, fontSize: it.size ?? 78, lineHeight: it.lh ?? 1, color: col(it.color, C.blue), whiteSpace: "pre", textAlign: it.textAlign, clipPath: it.write === false ? undefined : `inset(-20% ${(1 - p) * 100}% -20% -5%)` }}>{it.text}</div>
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
  // slams down in 4 frames, then a small 1.03 bounce
  const p = ease(lt, 0, 0.133, Easing.in(Easing.quad)), bump = lt > 0.133 ? 1 + 0.03 * Math.sin(Math.PI * clamp01((lt - 0.133) / 0.133)) : 1;
  const size = it.size ?? 64, c = col(it.color, C.blue), st = it.strike as Any | undefined, did = `ds-${idx}-${Math.round((it.distress ?? 0) * 100)}`;
  const sk = st ? ease(lt, st.at ?? 0.6, (st.at ?? 0.6) + (st.dur ?? 0.25), Easing.inOut(Easing.quad)) : 0;
  return (
    <Place it={{ ...it, still: true }} t={t} idx={idx} s={(1.6 - 0.6 * p) * bump} o={p * (it.ink ?? 0.9) * outK(it, lt)}>
      {it.distress ? <svg width={0} height={0} style={{ position: "absolute" }}><filter id={did} colorInterpolationFilters="sRGB"><feTurbulence type="fractalNoise" baseFrequency={0.07} numOctaves={3} seed={idx + 9} /><feColorMatrix type="matrix" values={`0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  10 0 0 0 ${-10 * (0.33 + 0.4 * it.distress)}`} result="n" /><feComposite in="SourceGraphic" in2="n" operator="in" /></filter></svg> : null}
      <div style={{ position: "relative" }}>
        <div style={{ border: `${it.border ?? 5}px solid ${c}`, outline: `${it.border2 ?? 2}px solid ${c}`, outlineOffset: 5, padding: `${size * 0.12}px ${size * 0.35}px`, color: c, fontFamily: it.font ? family(it.font) : F.mono, fontWeight: 700, fontSize: size, letterSpacing: "0.04em", whiteSpace: "pre", textAlign: "center", lineHeight: 1.1, filter: it.distress ? `url(#${did})` : undefined, mixBlendMode: "multiply" }}>
          {it.text}{it.sub ? <div style={{ fontSize: size * 0.32, letterSpacing: "0.1em" }}>{it.sub}</div> : null}
        </div>
        {st && sk > 0 ? <div style={{ position: "absolute", left: "-8%", top: "50%", width: `${116 * sk}%`, height: st.w ?? 14, background: col(st.color, C.red), borderRadius: 7, transform: `translateY(-50%) rotate(${st.angle ?? -20}deg)`, transformOrigin: "0% 50%" }} /> : null}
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
  const [, , vw, vh] = sp.vb.split(" ").map(Number), w = it.w ?? vw, h = it.h ?? (w * vh) / vw;
  // "h" stretches the shape (a flat ring round a row of text). The points scale, not the pen, so the line keeps one width.
  const sx = w / vw, sy = h / vh, paths = it.h ? sp.d.map((d) => { let n = 0; return d.replace(/-?\d+(\.\d+)?/g, (v) => (Number(v) * (n++ % 2 ? sy : sx)).toFixed(1)); }) : sp.d;
  return (
    <Place it={{ ...it, still: it.still ?? true }} t={t} idx={idx} o={outK(it, lt)}>
      <svg width={w} height={h} viewBox={it.h ? `0 0 ${w} ${h}` : sp.vb} style={{ overflow: "visible" }}>
        {paths.map((d, i) => {
          const k = ease(lt, (i * dur) / sp.d.length, ((i + 1) * dur) / sp.d.length, Easing.inOut(Easing.quad));
          return <path key={i} d={d} pathLength={1} fill="none" stroke={col(it.color, C.blue)} strokeWidth={(it.stroke ?? 6) * (it.h ? 1 : vw / w)} strokeLinecap="round" strokeLinejoin="round" strokeDasharray="1 1" strokeDashoffset={1 - k} />;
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
  const p = it.enter === "none" ? 1 : spr(lt, 14, 150), w = it.w ?? W;
  // "swap": [[seconds after landing, "face-sad.png"], ...] changes the picture with no blend (a puppet's face state)
  const media = String(((it.swap ?? []) as [number, string][]).filter(([at]) => at <= lt).slice(-1)[0]?.[1] ?? it.src);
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
  // which drawing: "hold" output frames each (3 = threes at 30 fps), or one hold per drawing from a timing sheet ("holds"), or "fps"
  const n = it.count ?? 1, f = Math.floor(lt * FPS + 1e-6), holds = it.holds as number[] | undefined;
  let i: number;
  if (holds && holds.length) {
    const sum = holds.reduce((a, b) => a + b, 0), ff = it.loop ? f % sum : f;
    let acc = 0; i = holds.length - 1;
    for (let j = 0; j < holds.length; j++) { acc += holds[j]; if (ff < acc) { i = j; break; } }
  } else {
    const raw = it.hold ? Math.floor(f / it.hold) : Math.floor(lt * (it.fps ?? 12) + 1e-6);
    i = it.loop === false || (it.hold && !it.loop) ? Math.min(n - 1, raw) : raw % n;
  }
  const name = `${it.dir}/${String(Math.min(i, n - 1) + (it.first ?? 1)).padStart(it.pad ?? 4, "0")}.${it.ext ?? "png"}`;
  return (
    <Place it={{ ...it, still: it.still ?? true }} t={t} idx={idx} o={outK(it, lt)}>
      <Img src={staticFile(name)} style={{ width: it.w ?? W, height: it.h, objectFit: it.fit ?? "cover", display: "block" }} />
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
  const size = it.size ?? 76, hl = new Set(((it.hl ?? []) as string[]).map((x) => x.toLowerCase().replace(/[^\p{L}\p{M}\p{N}]/gu, "")));
  const font = it.font ? family(it.font) : F.display, words = String(it.text).split(" "), wt: number[] | undefined = it.wt;
  const fade = it.enter === "fade", p = fade ? 1 : spr(lt, 13, 200), left = it.align === "left";
  const jit = it.jitter ?? 0, seed = it.seed ?? idx * 31 + 7;
  const wordIn = (k: number): React.CSSProperties => {
    if (!wt) return {};
    if (it.reveal === "pop") { const e = ease(k, 0, 0.1); return { transform: `scale(${1.35 - 0.35 * e})`, filter: e < 1 ? `blur(${(1 - e) * 6}px)` : undefined }; }
    return { transform: `translateY(${(1 - ease(k, 0, 0.12)) * 10}px)` };
  };
  return (
    <Place it={{ ...it, still: it.still ?? true, y: it.y ?? 1500 }} t={t} idx={idx} s={0.92 + 0.08 * p} o={(fade ? clamp01(lt / 0.1) : clamp01(lt * 8)) * outK(it, lt)}>
      <div style={{ filter: it.cardShadow === false ? undefined : "drop-shadow(0 6px 12px rgba(0,0,0,.35))" }}>
        <div style={{ width: it.w ?? 620, minHeight: it.minH ?? (it.lh ? undefined : size * 1.9), background: col(it.paper, "#f1e6cf"), clipPath: tornPath(idx * 7 + 11 + (it.seed ?? 0)), padding: `${it.padY ?? size * 0.42}px ${it.padX ?? size * 0.5}px`, display: "flex", flexWrap: "wrap", justifyContent: left ? "flex-start" : "center", alignContent: "center", gap: `0 ${size * 0.26}px`, textAlign: left ? "left" : "center",
          fontFamily: font, fontWeight: it.weight, fontSize: size, lineHeight: it.lh ?? 1.02, color: col(it.color, C.ink), textTransform: it.upper === false ? "none" : "uppercase", letterSpacing: "0.01em",
          textShadow: it.letterShadow ? (typeof it.letterShadow === "string" ? it.letterShadow : "2px 2px 0 rgba(0,0,0,0.35)") : undefined }}>
          {words.map((w, i) => {
            const k = wt ? lt - wt[i] : lt, red = hl.has(w.toLowerCase().replace(/[^\p{L}\p{M}\p{N}]/gu, ""));
            return (
              <span key={i} style={{ display: "inline-block", opacity: wt && k < 0 ? 0 : 1, color: red ? col(it.hlColor, C.red) : undefined, ...wordIn(k) }}>
                {jit ? Array.from(w).map((ch, c) => <span key={c} style={{ display: "inline-block", transform: `translateY(${(rnd(seed + i * 13 + c) * 2 - 1) * 2}px) rotate(${(rnd(seed + i * 17 + c + 3) * 2 - 1) * jit}deg)` }}>{ch}</span>) : w}
              </span>
            );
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
        {k > 0 && k < 1 && !it.follower ? <circle cx={hx} cy={hy} r={(it.stroke ?? 7) * 1.6} fill={c} /> : null}
      </svg>
      {it.along ? (() => {   // objects placed along the path as the head passes them (telegraph poles, footprints)
        const a = it.along as Any, every = a.every ?? 70, out: React.ReactNode[] = [];
        for (let d = a.offset ?? every / 2, n = 0; d <= k * L; d += every, n++) {
          let rest = d, px = pts[0][0], py = pts[0][1];
          for (let i = 0; i < seg.length; i++) { if (rest <= seg[i]) { const u = rest / seg[i]; px = pts[i][0] + (pts[i + 1][0] - pts[i][0]) * u; py = pts[i][1] + (pts[i + 1][1] - pts[i][1]) * u; break; } rest -= seg[i]; }
          const pk = spr((k * L - d) / (L / dur), 10, 220);
          out.push(<Img key={n} src={staticFile(a.src)} style={{ position: "absolute", left: px, top: py, width: a.w ?? 40, transform: `translate(-50%, -100%) scale(${pk})`, transformOrigin: "50% 100%" }} />);
        }
        return out;
      })() : null}
      {it.follower && k > 0 ? (() => {   // a picture that rides the head of the route (a carriage, a walker)
        const fl = it.follower as Any; let ang = 0;
        for (let i = 0, rest = k * L; i < seg.length; i++) { ang = Math.atan2(pts[i + 1][1] - pts[i][1], pts[i + 1][0] - pts[i][0]); if (rest <= seg[i]) break; rest -= seg[i]; }
        return <Img src={staticFile(fl.src)} style={{ position: "absolute", left: hx, top: hy, width: fl.w ?? 110, transform: `translate(-50%, -${fl.lift ?? 80}%) rotate(${fl.rotate ? (ang * 180) / Math.PI : 0}deg)` }} />;
      })() : null}
    </div>
  );
};
/** Floating particles: embers rising, dust drifting, confetti falling. Deterministic, so every render matches. */
const Particles: React.FC<IP> = ({ it, lt, idx }) => {
  if ((it.style ?? "embers") === "sparks") return <Sparks it={it} lt={lt} t={lt} idx={idx} />;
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

/** Sparks: short comma strokes in a ring, redrawn in new places on every drawing (they do not travel). */
const Sparks: React.FC<IP> = ({ it, lt, idx }) => {
  const hold = it.hold ?? 3, d = Math.floor((lt * FPS) / hold + 1e-6), seed = (it.seed ?? idx) * 1000 + d;
  const ring = (it.ring ?? { cx: W / 2, cy: H / 2, r0: 260, r1: 390 }) as Any, [c0, c1] = (Array.isArray(it.count) ? it.count : [it.count ?? 6, it.count ?? 6]) as number[];
  const n = Math.round(c0 + (c1 - c0) * rnd(seed)), [l0, l1] = (it.length ?? [12, 30]) as number[], c = col(it.color, "#ebc357");
  return (
    <div style={{ position: "absolute", inset: 0, zIndex: it.z ?? idx, opacity: outK(it, lt), pointerEvents: "none" }}>
      {Array.from({ length: n }, (_, i) => {
        const up = rnd(seed + i * 7.1) < (it.upper ?? 0.75), a = up ? -Math.PI * rnd(seed + i * 3.7) : Math.PI * 2 * rnd(seed + i * 3.7);
        const r = ring.r0 + (ring.r1 - ring.r0) * rnd(seed + i * 5.3), len = l0 + (l1 - l0) * rnd(seed + i * 9.9);
        return <div key={i} style={{ position: "absolute", left: ring.cx + Math.cos(a) * r, top: ring.cy + Math.sin(a) * r, width: len, height: Math.max(3, len * 0.28), background: c, borderRadius: "50% 50% 50% 50% / 70% 70% 30% 30%", transform: `translate(-50%, -50%) rotate(${(a * 180) / Math.PI + 90 + (rnd(seed + i) - 0.5) * 50}deg)` }} />;
      })}
    </div>
  );
};

/** A wall calendar whose page tears off on each new value: "values": [[seconds after landing, "1826"], ...]. */
const DateFlip: React.FC<IP> = ({ it, lt, t, idx }) => {
  const vals = (it.values ?? [[0, it.text ?? ""]]) as [number, string][], w = it.w ?? 370, h = it.h ?? 400, head = it.headH ?? 70;
  let j = 0; for (let i = 0; i < vals.length; i++) if (vals[i][0] <= lt) j = i;
  const flip = j > 0 ? clamp01((lt - vals[j][0]) / (8 / FPS)) : 1, p = spr(lt, 12, 180);
  const font = family(it.font ?? "Oswald"), ink = col(it.ink, "#181c28"), paperC = col(it.paper, "#f4e2c6");
  const page = (v: string) => (
    <div style={{ position: "absolute", left: 0, top: head, width: w, height: h - head, background: paperC, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: font, fontWeight: 700, fontSize: it.size ?? 150, color: ink, lineHeight: 1 }}>{v}</div>
  );
  return (
    <Place it={{ ...it, still: it.still ?? true }} t={t} idx={idx} s={0.6 + 0.4 * p} o={clamp01(lt * 8) * outK(it, lt)}>
      <div style={{ position: "relative", width: w, height: h, filter: "drop-shadow(0 8px 10px rgba(0,0,0,.3))" }}>
        <div style={{ position: "absolute", inset: 0, background: paperC }} />
        {page(vals[j][1])}
        {j > 0 && flip < 1 ? <div style={{ position: "absolute", inset: 0, transform: `translateY(${-300 * Easing.in(Easing.quad)(flip)}px) rotate(${-25 * flip}deg)`, transformOrigin: "0% 0%", opacity: 1 - flip * 0.6 }}>{page(vals[j - 1][1])}</div> : null}
        <div style={{ position: "absolute", left: 0, top: 0, width: w, height: head, background: col(it.color, "#c25136"), color: paperC, fontFamily: font, fontWeight: 700, fontSize: head * 0.45, display: "flex", alignItems: "center", justifyContent: "center", letterSpacing: "0.08em" }}>{it.header ?? ""}</div>
        {[0.28, 0.72].map((x) => <div key={x} style={{ position: "absolute", left: w * x - 9, top: -14, width: 18, height: 34, borderRadius: 9, background: "#3a3530" }} />)}
      </div>
    </Place>
  );
};

/** A title. "slam": letters fly in one by one from big and tilted, with an overshoot. "fade" and "wipe" suit hand-drawn titles. */
const Title: React.FC<IP> = ({ it, lt, t, idx }) => {
  const lines = (it.lines ?? [it.text ?? ""]) as string[], size = it.size ?? 150, font = family(it.font ?? "ArchivoBlack"), mode = it.mode ?? "slam";
  const colors = (it.colors ?? [it.color ?? C.red, C.ink]) as string[], stagger = (it.stagger ?? 1.5) / FPS, land = (it.land ?? 5) / FPS, gap = it.gap ?? 0.4;
  const outline = it.outline ?? (mode === "slam" ? 8 : 0);
  const lineStart = (li: number) => lines.slice(0, li).reduce((a, l) => a + l.length * stagger + land + gap, 0);
  const box = (li: number, children: React.ReactNode) => (
    <div key={li} style={{ fontFamily: font, fontSize: size, lineHeight: 1.05, color: col(colors[li % colors.length]), whiteSpace: "pre", textAlign: "center", WebkitTextStroke: outline ? `${outline}px ${col(it.outlineColor, "#ffffff")}` : undefined, paintOrder: "stroke fill", filter: it.dropShadow === false ? undefined : "drop-shadow(0 6px 6px rgba(0,0,0,.3))" }}>{children}</div>
  );
  const fade = mode === "fade" ? clamp01(lt / (it.dur ?? 0.7)) : 1, wipe = mode === "wipe" ? ease(lt, 0, it.dur ?? 0.9, Easing.inOut(Easing.quad)) : 1;
  const confettiT = lineStart(lines.length - 1) + lines[lines.length - 1].length * stagger + land;
  return (
    <>
      <Place it={{ ...it, still: it.still ?? true }} t={t} idx={idx} o={fade * outK(it, lt)}>
        <div style={{ clipPath: mode === "wipe" ? `inset(-20% ${(1 - wipe) * 100}% -20% -5%)` : undefined }}>
          {lines.map((ln, li) => box(li, mode !== "slam" ? ln : Array.from(ln).map((ch, ci) => {
            const k = lt - lineStart(li) - ci * stagger, e = clamp01(k / land);
            if (k < 0) return <span key={ci} style={{ opacity: 0 }}>{ch}</span>;
            const sc = 2.6 - 1.6 * Easing.out(Easing.back(1.6))(e), rot = (rnd(idx * 50 + li * 20 + ci) * 2 - 1) * 20 * (1 - e);
            return <span key={ci} style={{ display: "inline-block", transform: `scale(${sc}) rotate(${rot}deg)`, opacity: clamp01(e * 3) }}>{ch}</span>;
          })))}
        </div>
      </Place>
      {it.confetti && lt > confettiT && lt < confettiT + 1.6 ? <Particles it={{ style: "confetti", count: it.confetti, area: [80, (it.y ?? H / 2) - 500, W - 160, 1000], speed: 1.3, z: (it.z ?? idx) + 1 }} lt={lt - confettiT} t={t} idx={idx} /> : null}
    </>
  );
};

/** Impact frames: one colour flash per frame ("frames"), or an inverted picture for "count" frames ("mode": "invert"). */
const Flash: React.FC<IP> = ({ it, lt, idx }) => {
  const f = Math.floor(lt * FPS + 1e-6);
  if (it.mode === "invert") return f < (it.count ?? 3) ? <AbsoluteFill style={{ zIndex: it.z ?? 950, backdropFilter: "invert(1)" }} /> : null;
  const fr = (it.frames ?? [{ color: "#e08a21", opacity: 0.75 }, { color: "#fff3c4", opacity: 0.95 }]) as Any[];
  if (f >= fr.length) return null;
  return <AbsoluteFill style={{ zIndex: it.z ?? 950, background: col(fr[f].color, "#fff"), opacity: fr[f].opacity ?? 1, mixBlendMode: (it.blend ?? "screen") as any }} />;
};

// Product UI kinds (scramble, cursor, chip, wheel, prompt, button, progress, marquee, burst, screen) live in ui.tsx.
const UI = makeUI({ Place, spr, ease, q, rnd, clamp01, col, C, F, FPS, W, H, outK });
const ITEM: Record<string, React.FC<IP>> = { display: Display, serif: Serif, hand: Hand, pill: Pill, sticker: Sticker, card: Card, note: Note, stamp: Stamp, doodle: Doodle, window: Window, layer: Layer, frames: Frames, caption: Caption, route: Route, particles: Particles, dateflip: DateFlip, title: Title, flash: Flash, ...UI };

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
      {lb.caption ? <div style={{ position: "absolute", left: 60, right: 60, bottom: H - top + (lb.gap ?? 34), textAlign: "center", color: col(lb.color, "#fff"), fontFamily: lb.font ? family(lb.font) : F.serif, fontWeight: lb.weight, fontSize: lb.size ?? 52, lineHeight: lb.lh ?? 1.18, letterSpacing: lb.track != null ? `${lb.track}em` : undefined, whiteSpace: "pre-line" }}>{lb.caption}</div> : null}
    </AbsoluteFill>
  );
};
const WHIP = 0.2;   // seconds on each side of a cut
const POP = 0.22;   // a pop scales the new scene in over the old one
const RIP = 0.3;    // a rip pulls the old scene apart in two torn halves over the new one
const DARK = 0.25;  // "dark" fades the old scene to near black, then cuts
/** "pixels": the new scene arrives cell by cell on a grid ("pixCell" px, 120 by default) in random order over "pixDur" s (0.35),
    ending on the scene's start. "pixColor" flashes each cell in that colour for a moment before it opens. */
const pixDur = (sc: Any) => (sc.pixDur ?? 0.35) as number;
const pixCells = (sc: Any, i: number, t: number) => {
  const cell = sc.pixCell ?? 120, cols = Math.ceil(W / cell), rows = Math.ceil(H / cell), d = pixDur(sc), k = clamp01((t - (sc.start - d)) / d), cw = sc.pixColor ? 0.3 : 0;
  const open: string[] = [], lit: [number, number][] = [];
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const rank = rnd(i * 101.7 + c * 7.13 + r * 3.31 + 0.5);
    if (rank < k * (1 + cw) - cw) open.push(`M${c * cell} ${r * cell}h${cell}v${cell}h${-cell}Z`);
    else if (cw && rank < k * (1 + cw)) lit.push([c * cell, r * cell]);
  }
  return { path: open.join("") || "M0 0Z", lit, cell };
};

/** The camera at time t: a slow push ("from", "to"), toward "focus", or moves on "keys": [[seconds, {scale, x, y, dur}], ...].
    "ease": "linear" makes the push a steady drift with no stop at either end, so no two frames are the same.
    A key with "dur": 0 is a hard cut to a closer framing (a stepped zoom). x and y are the point the camera looks at. */
const camAt = (sc: Any, t: number): Cam => {
  const c = sc.camera as Any | undefined, f0 = (c?.focus ?? [W / 2, H / 2]) as number[];
  if (!c) return { s: 1, fx: W / 2, fy: H / 2 };
  if (!c.keys?.length) return { s: lerpC(c.from ?? 1, c.to ?? 1.06, ease(t, sc.start, sc.end + 0.3, c.ease === "linear" ? Easing.linear : Easing.inOut(Easing.sin))), fx: f0[0], fy: f0[1] };
  const lt = t - sc.start;
  let cur = { s: c.from ?? 1, fx: f0[0], fy: f0[1] };
  for (const [at, v] of c.keys as [number, Any][]) {
    if (lt < at) break;
    const nx = { s: v.scale ?? cur.s, fx: v.x ?? cur.fx, fy: v.y ?? cur.fy }, d = v.dur ?? 0.6;
    const k = d <= 0 ? 1 : ease(lt, at, at + d, Easing.inOut(Easing.cubic));
    cur = { s: lerpC(cur.s, nx.s, k), fx: lerpC(cur.fx, nx.fx, k), fy: lerpC(cur.fy, nx.fy, k) };
  }
  return cur;
};
/** The grade at time t: "grade" first, then each of "gradeKeys": [[seconds, {warm, sat, contrast, bright, hue, tint, tintAmt, dur}], ...]. */
const gradeAt = (sc: Any, t: number) => {
  let g: Any = { warm: 0, sat: 1, contrast: 1, bright: 1, hue: 0, tintAmt: 0, ...(sc.grade ?? {}) };
  for (const [at, v] of (sc.gradeKeys ?? []) as [number, Any][]) {
    const k = ease(t - sc.start, at, at + (v.dur ?? 1), Easing.inOut(Easing.sin));
    if (k <= 0) break;
    const n: Any = { ...g };
    for (const f of ["warm", "sat", "contrast", "bright", "hue", "tintAmt"]) if (v[f] != null) n[f] = lerpC(g[f], v[f], k);
    if (v.tint) n.tint = v.tint;
    g = n;
  }
  return g;
};
/** A jagged vertical tear line near the middle, as px points from the top to the bottom. */
const tearLine = (seed: number, jag: number) => Array.from({ length: Math.ceil(H / 50) + 1 }, (_, i) => [W / 2 + (rnd(seed + i * 3.1) * 2 - 1) * jag, Math.min(H, i * 50)] as [number, number]);
/** The scene in two torn halves, each moved by dx and turned by rot degrees. */
const Split: React.FC<{ dx: number; rot: number; seed: number; jag: number; gap?: string; children: React.ReactNode }> = ({ dx, rot, seed, jag, gap, children }) => {
  const line = tearLine(seed, jag), pts = line.map(([x, y]) => `${x}px ${y}px`).join(", "), poly = line.map(([x, y]) => `${x},${y}`).join(" ");
  const half = (side: number) => (
    <AbsoluteFill style={{ transform: `translateX(${side * dx}px) rotate(${side * rot}deg)`, transformOrigin: side < 0 ? "0% 50%" : "100% 50%" }}>
      <AbsoluteFill style={{ clipPath: side < 0 ? `polygon(0px 0px, ${pts}, 0px ${H}px)` : `polygon(${W}px 0px, ${pts}, ${W}px ${H}px)` }}>
        {children}
        <svg width={W} height={H} style={{ position: "absolute", inset: 0, zIndex: 999 }}><polyline points={poly} fill="none" stroke="#f6f1e6" strokeWidth={10} strokeLinejoin="round" /></svg>
      </AbsoluteFill>
    </AbsoluteFill>
  );
  return <AbsoluteFill style={{ background: gap }}>{half(-1)}{half(1)}</AbsoluteFill>;
};
const dirOf = (s?: string) => ({ "whip-left": [-1, 0], "whip-right": [1, 0], "whip-up": [0, -1], "whip-down": [0, 1] } as Record<string, number[]>)[s ?? ""] ?? null;
const Scene: React.FC<{ sc: Any; t: number; i: number }> = ({ sc, t: t0, i }) => {
  // "step" on a scene holds the whole picture for that many frames, camera included (2 = 15 drawings a second at 30 fps)
  const t = sc.step ? sc.start + q(t0 - sc.start, sc.step) : t0;
  const next = plan.scenes[i + 1] as Any | undefined;
  let x = 0, y = 0, blur = 0, o = 1, s = 1;
  const inDir = dirOf(sc.in), outDir = next ? dirOf(next.in) : null;
  if (inDir && t < sc.start + WHIP) { const k = 1 - ease(t, sc.start, sc.start + WHIP, Easing.out(Easing.cubic)); x = -inDir[0] * W * k; y = -inDir[1] * H * k; blur = 60 * k; }
  if (outDir && t > sc.end - WHIP) { const k = ease(t, sc.end - WHIP, sc.end, Easing.in(Easing.cubic)); x = outDir[0] * W * k; y = outDir[1] * H * k; blur = 60 * k; }
  if (sc.in === "pop" && t < sc.start + POP) { const k = ease(t, sc.start, sc.start + POP); s = 1.1 - 0.1 * k; o = clamp01(k * 2.5); }
  const items = sc.items as Any[];
  const notes = (upto: number) => items.filter((n) => n.kind === "note" && n.t <= upto).length;
  const horiz = inDir?.[0] || outDir?.[0];
  // camera: a slow push across the scene, or moves on keys; items follow it by their "depth"
  const cam = camAt(sc, t), bgS = 1 + (cam.s - 1) * (sc.bgDepth ?? 0.4);
  const g = gradeAt(sc, t);
  const grade = sc.grade || sc.gradeKeys ? `sepia(${g.warm}) saturate(${g.sat}) contrast(${g.contrast}) brightness(${g.bright})${g.hue ? ` hue-rotate(${g.hue}deg)` : ""}` : "";
  const lb = sc.letterbox as Any | undefined;
  // camera shake: "shake": [[seconds, px, frames], ...], decaying to 0
  let sx = 0, sy = 0;
  for (const [at, px, fr] of (sc.shake ?? []) as [number, number, number][]) {
    const f = Math.floor((t - sc.start - at) * FPS + 1e-6), n = fr ?? 4;
    if (f >= 0 && f < n) { const a = px * (1 - f / n); sx += (rnd(f * 7 + at * 100) * 2 - 1) * a; sy += (rnd(f * 13 + at * 100 + 1) * 2 - 1) * a; }
  }
  const content = (
    <AbsoluteFill style={{ filter: grade || undefined }}>
      <CamCtx.Provider value={cam}>
        <AbsoluteFill style={{ transform: bgS !== 1 ? `scale(${bgS})` : undefined, transformOrigin: `${cam.fx}px ${cam.fy}px` }}><Bg bg={sc.bg ?? {}} t={t} seed={i + 3} start={sc.start} /></AbsoluteFill>
        {items.map((it, j) => {
          const raw = t - it.t;
          if (raw < 0) return null;
          const lt = it.step ? q(raw, it.step) : raw, tq = it.t + lt;   // "step": 2 moves the item on twos
          if (it.kind === "counter") return <Counter key={j} it={it} lt={lt} t={tq} idx={j} count={it.values ? (it.values as [number, number][]).filter(([at]) => at <= t).slice(-1)[0]?.[1] ?? 0 : notes(t)} />;
          const Cmp = ITEM[it.kind];
          return Cmp ? <Cmp key={j} it={it} lt={lt} t={tq} idx={j} /> : null;
        })}
        {g.tintAmt > 0 && g.tint ? <AbsoluteFill style={{ background: col(g.tint), opacity: g.tintAmt, mixBlendMode: "color", zIndex: 899 }} /> : null}
        {sc.vignette ? <AbsoluteFill style={{ background: `radial-gradient(ellipse 75% 70% at 50% 48%, transparent ${sc.vignetteClear ?? 55}%, rgba(${((sc.vignetteRGB ?? [20, 10, 0]) as number[]).join(",")},${sc.vignette}) 100%)`, zIndex: 900 }} /> : null}
        {sc.texture ? <AbsoluteFill style={{ zIndex: 901, opacity: sc.texture, transform: bgS !== 1 ? `scale(${cam.s})` : undefined, transformOrigin: `${cam.fx}px ${cam.fy}px` }}><Grain seed={i + 40} o={0.35} mottle={0.3} /></AbsoluteFill> : null}
      </CamCtx.Provider>
    </AbsoluteFill>
  );
  // a torn split: "tear" inside the scene on a word, or "rip" when the next scene comes in
  let body: React.ReactNode = content;
  const tear = sc.tear as Any | undefined;
  if (tear && t >= sc.start + tear.at) {
    const k = ease(t - sc.start, tear.at, tear.at + (tear.dur ?? 0.7));
    body = <Split dx={((tear.gap ?? 0.35) * W * k) / 2} rot={1.5 * k} seed={i * 40 + 3} jag={tear.jag ?? 25} gap={col(tear.color, "#10131e")}>{content}</Split>;
  }
  if (next?.in === "rip" && t >= sc.end) {
    const k = ease(t, sc.end, sc.end + RIP, Easing.in(Easing.cubic));
    body = <Split dx={600 * k} rot={3 * k} seed={i * 40 + 9} jag={25}>{content}</Split>;
  }
  const dark = next?.in === "dark" && t > sc.end - DARK ? ease(t, sc.end - DARK, sc.end, Easing.in(Easing.quad)) : 0;
  return (
    <AbsoluteFill style={{ transform: `translate(${x + sx}px, ${y + sy}px) scale(${s})`, opacity: o, filter: blur > 0.5 ? `url(#whip${i})` : undefined, zIndex: next?.in === "rip" && t >= sc.end ? 5 : undefined }}>
      <svg width={0} height={0} style={{ position: "absolute" }}><filter id={`whip${i}`} x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation={horiz ? `${blur} 0` : `0 ${blur}`} /></filter></svg>
      {lb ? <LetterboxFrame lb={lb}>{body}</LetterboxFrame> : body}
      {dark > 0 ? <AbsoluteFill style={{ background: "#0b0806", opacity: dark, zIndex: 2000 }} /> : null}
    </AbsoluteFill>
  );
};

export const Reel: React.FC = () => {
  useFontFiles();
  const t = useCurrentFrame() / FPS;
  const scenes = plan.scenes as Any[];
  return (
    <AbsoluteFill style={{ background: "#111", overflow: "hidden" }}>
      <BoilDefs amp={plan.boil ?? 2.2} />
      {scenes.map((sc, i) => {
        // a whip overlaps the two scenes by WHIP on each side; a cut or a pop does not
        const nx = scenes[i + 1], pre = dirOf(sc.in) ? WHIP : sc.in === "pixels" ? pixDur(sc) : 0, post = nx && dirOf(nx.in) ? WHIP : nx && nx.in === "pop" ? POP : nx && nx.in === "rip" ? RIP : 0;
        if (!(t >= sc.start - pre && t < sc.end + post)) return null;
        if (sc.in === "pixels" && t < sc.start) {
          const px = pixCells(sc, i, t);
          return (
            <React.Fragment key={i}>
              <AbsoluteFill style={{ clipPath: `path('${px.path}')` }}><Scene sc={sc} t={t} i={i} /></AbsoluteFill>
              {px.lit.map(([x, y], j) => <div key={j} style={{ position: "absolute", left: x, top: y, width: px.cell, height: px.cell, background: col(sc.pixColor) }} />)}
            </React.Fragment>
          );
        }
        return <Scene key={i} sc={sc} t={t} i={i} />;
      })}
      {/* the caption track: cards that sit above every scene and stay through cuts, tears, and rips */}
      {((plan.captions ?? []) as Any[]).map((c, j) => (t >= c.t && t < c.t + (c.out ?? 1e9) ? <Caption key={`c${j}`} it={{ ...c, z: 3000 + j }} lt={t - c.t} t={t} idx={500 + j} /> : null))}
      {plan.voice ? <Audio src={staticFile(plan.voice)} /> : null}
    </AbsoluteFill>
  );
};
