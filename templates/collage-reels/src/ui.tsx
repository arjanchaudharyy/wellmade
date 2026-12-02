/* Product UI kinds for a cursor-led launch film: scrambled type, cursors with name tags, a dashed chip, a menu wheel,
   a prompt box that types, a button, a progress chip, a marquee, a burst of cards, a framed screenshot, and a spoken phrase line.
   Reel.tsx passes its helpers in through makeUI, so this file never imports Reel.tsx back. See product-motion-films. */
import React from "react";
import { Img, staticFile, Easing } from "remotion";

type Any = Record<string, any>;
type IP = { it: Any; lt: number; t: number; idx: number };
export type Kit = {
  Place: React.FC<any>; spr: (lt: number, d?: number, s?: number, m?: number) => number; ease: (t: number, a: number, b: number, f?: (x: number) => number) => number;
  q: (x: number, step?: number) => number; rnd: (i: number) => number; clamp01: (v: number) => number; col: (c?: string, d?: string) => string;
  C: Record<string, string>; F: Record<string, string>; FPS: number; W: number; H: number; outK: (it: Any, lt: number) => number;
};

const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const IO = Easing.inOut(Easing.cubic);
const SNAP = Easing.bezier(0.16, 1, 0.3, 1);   // fast out, long soft landing
const GLYPHS = "<>#$@*%^&!/+=?";

export const makeUI = (K: Kit): Record<string, React.FC<IP>> => {
  const { Place, spr, ease, rnd, clamp01, col, C, F, FPS, outK } = K;
  const ACC = C.accent ?? C.blue, INK = C.ink, LINE = C.line ?? "#e4e3dd", PAPER = C.white ?? "#ffffff", MUTED = C.muted ?? "#5c5b56";
  const font = (it: Any) => F[it.font ?? "display"] ?? it.font;
  // Absolute frame coordinates inside Place: the item sits at 0,0 with no size, its children place themselves.
  const Abs: React.FC<{ it: Any; t: number; idx: number; o?: number; children: React.ReactNode }> = ({ it, t, idx, o = 1, children }) => (
    <Place it={{ ...it, x: 0, y: 0, rot: 0, scale: 1, keys: undefined, still: true }} t={t} idx={idx} anchor="left" o={o}>
      <div style={{ position: "relative", width: 0, height: 0 }}>{children}</div>
    </Place>
  );
  // Two-colour marching ants on the edge of a box (sharp corners). "off" moves the dashes.
  const Ants: React.FC<{ a: string; b: string; bw: number; dash: number; off: number }> = ({ a, b, bw, dash, off }) => {
    const h = `linear-gradient(90deg, ${a} 50%, ${b} 50%)`, v = `linear-gradient(0deg, ${a} 50%, ${b} 50%)`;
    return (
      <div style={{ position: "absolute", inset: 0, pointerEvents: "none",
        background: `${h} ${off}px 0 / ${dash * 2}px ${bw}px repeat-x, ${h} ${-off}px 100% / ${dash * 2}px ${bw}px repeat-x, ${v} 0 ${-off}px / ${bw}px ${dash * 2}px repeat-y, ${v} 100% ${off}px / ${bw}px ${dash * 2}px repeat-y` }} />
    );
  };

  /** "scramble": the text arrives as random glyphs in "colors", each letter settling left to right. "out" scrambles it away. */
  const Scramble: React.FC<IP> = ({ it, lt, t, idx }) => {
    const chars = [...String(it.text ?? "")], per = it.per ?? 0.035, hold = it.hold ?? 0.22, tick = it.tick ?? 2;   // new glyphs every 2 frames: 15 a second, as measured
    const glyphs = [...String(it.glyphs ?? GLYPHS)], cols = ((it.colors ?? ["accent"]) as string[]).map((c) => col(c, ACC));
    const tk = Math.floor((lt * FPS) / tick + 1e-6), out = it.out as number | undefined;
    if (out != null && lt > out + chars.length * per + hold) return null;
    return (
      <Place it={{ ...it, still: it.still ?? true }} t={t} idx={idx} anchor={it.anchor ?? "center"}>
        <div style={{ fontFamily: font(it), fontWeight: it.weight ?? 600, fontSize: it.size ?? 120, letterSpacing: `${it.track ?? -0.03}em`, lineHeight: 1.05, color: col(it.color, INK), whiteSpace: "pre" }}>
          {chars.map((ch, i) => {
            if (ch === " ") return <span key={i}> </span>;
            const a = i * per;
            let s = lt < a ? 0 : lt < a + hold ? 1 : 2;   // 0 hidden, 1 glyph, 2 letter
            if (out != null && lt >= out + a) s = lt < out + a + hold ? 1 : 0;
            if (s === 2) return <span key={i}>{ch}</span>;
            const g = glyphs[Math.floor(rnd(i * 7.31 + tk * 1.17 + idx) * glyphs.length)], c = cols[Math.floor(rnd(i * 3.7 + tk * 0.71 + idx * 2) * cols.length)];
            return (
              <span key={i} style={{ position: "relative" }}>
                <span style={{ visibility: "hidden" }}>{ch}</span>
                {s === 1 ? <span style={{ position: "absolute", left: "50%", top: 0, transform: "translateX(-50%)", color: c }}>{g}</span> : null}
              </span>
            );
          })}
        </div>
      </Place>
    );
  };

  /** "cursor": an arrow that follows "path": [[seconds, x, y, "click" | "grab" | "drop"], ...] with a name tag.
      Between "grab" and "drop" it fills with the tag colour. "carry": [{src, w, at, until, dx, dy, rot, stay}] hangs a card under it. */
  const Cursor: React.FC<IP> = ({ it, lt, t, idx }) => {
    const path = (it.path ?? [[0, K.W / 2, K.H / 2]]) as Any[], size = it.size ?? 100, tagC = col(it.tagColor, ACC);
    const move = it.move === "linear" ? (x: number) => x : IO;
    const posAt = (u: number) => {
      let x = path[0][1], y = path[0][2];
      for (let j = 1; j < path.length; j++) if (u >= path[j - 1][0]) { const k = ease(u, path[j - 1][0], path[j][0], move); x = lerp(path[j - 1][1], path[j][1], k); y = lerp(path[j - 1][2], path[j][2], k); }
      return [x, y];
    };
    const [x, y] = posAt(lt);
    let grab = false, press = 1, ring = -1;
    for (const p of path) {
      if (p[3] === "grab" && lt >= p[0]) grab = true;
      if (p[3] === "drop" && lt >= p[0]) grab = false;
      if ((p[3] === "click" || p[3] === "grab" || p[3] === "drop") && lt >= p[0] && lt < p[0] + 0.4) { press = lt < p[0] + 0.07 ? 0.82 : lerp(0.82, 1, ease(lt, p[0] + 0.07, p[0] + 0.2)); if (p[3] === "click") ring = (lt - p[0]) / 0.4; }
    }
    const fill = grab ? tagC : col(it.color, PAPER), sc = size / 24;
    return (
      <Abs it={it} t={t} idx={idx} o={clamp01(lt * 10) * outK(it, lt)}>
        {((it.carry ?? []) as Any[]).map((c, j) => {
          if (lt < c.at || (lt >= c.until && !c.stay)) return null;
          const [cx, cy] = lt >= c.until ? posAt(c.until) : [x, y];
          return <Img key={j} src={staticFile(c.src)} style={{ position: "absolute", left: cx + (c.dx ?? -40), top: cy + (c.dy ?? -30), width: c.w ?? 320, transform: `rotate(${c.rot ?? -3}deg)`, border: `1.5px solid ${LINE}`, boxShadow: "0 24px 40px -24px rgba(11,11,10,0.45)", display: "block" }} />;
        })}
        {ring >= 0 && ring < 1 ? <div style={{ position: "absolute", left: x, top: y, width: size * 1.3 * ring, height: size * 1.3 * ring, transform: "translate(-50%, -50%)", border: `${Math.max(2, size / 22)}px solid ${tagC}`, borderRadius: "50%", opacity: 1 - ring }} /> : null}
        <div style={{ position: "absolute", left: x, top: y, transform: `scale(${press})`, transformOrigin: "0 0" }}>
          <svg width={size} height={size} viewBox="0 0 24 24" style={{ position: "absolute", left: -2 * sc, top: -2 * sc, overflow: "visible" }}>
            <path d="M2 2 L2 19.2 L6.6 15 L9.7 21.8 L12.9 20.4 L9.9 13.7 L16 13.5 Z" fill="none" stroke={PAPER} strokeWidth={4.2} strokeLinejoin="round" />
            <path d="M2 2 L2 19.2 L6.6 15 L9.7 21.8 L12.9 20.4 L9.9 13.7 L16 13.5 Z" fill={fill} stroke={INK} strokeWidth={1.5} strokeLinejoin="round" />
          </svg>
          {it.tag ? (
            <div style={{ position: "absolute", left: size * 0.55, top: size * 0.78, transform: `rotate(${it.tagRot ?? -3}deg)`, transformOrigin: "0 0", background: tagC, color: col(it.tagInk, PAPER),
              fontFamily: font(it), fontWeight: 600, fontSize: it.tagSize ?? size * 0.36, lineHeight: 1, padding: `${size * 0.1}px ${size * 0.16}px`, whiteSpace: "nowrap", boxShadow: `0 0 0 ${Math.max(2, size / 40)}px ${PAPER}` }}>{it.tag}</div>
          ) : null}
        </div>
      </Abs>
    );
  };

  /** "chip": a label with a two-colour dashed edge that slams in big and tilted, then settles ("slam": false to just appear). */
  const Chip: React.FC<IP> = ({ it, lt, t, idx }) => {
    const size = it.size ?? 44, k = it.slam === false ? 1 : ease(lt, 0, it.dur ?? 0.5, SNAP), rot = it.rot ?? -3;
    const s = lerp(it.from ?? 3, 1, k), r = ((it.fromRot ?? -12) - rot) * (1 - k);
    const bw = Math.max(3, size / 11), dash = size * 0.32;
    return (
      <Place it={{ ...it, rot, still: it.still ?? true }} t={t} idx={idx} s={s} r={r} o={outK(it, lt)}>
        <div style={{ position: "relative", display: "flex", alignItems: "center", gap: size * 0.3, background: col(it.color, PAPER), color: col(it.ink, INK),
          fontFamily: font(it), fontWeight: it.weight ?? 600, fontSize: size, lineHeight: 1, padding: `${size * 0.36}px ${size * 0.55}px`, whiteSpace: "pre" }}>
          {it.icon ? <Icon name={it.icon} size={size * 0.9} color={col(it.iconColor, ACC)} /> : null}
          <span>{it.text}</span>
          <Ants a={col(it.dashA, ACC)} b={col(it.dashB, INK)} bw={bw} dash={dash} off={lt * (it.march ?? 40)} />
        </div>
      </Place>
    );
  };

  /** "wheel": a list that spins like a slot reel and lands on "land" (an index into "items"), slow, fast, then soft.
      The landed row is a filled pill with an arrow on its left. Rows far from it fade and blur. */
  const Wheel: React.FC<IP> = ({ it, lt, t, idx }) => {
    const items = (it.items ?? []) as string[], n = Math.max(1, items.length), size = it.size ?? 52, rowH = it.rowH ?? size * 1.6, V = it.rows ?? 3;
    const start = it.start ?? 0, total = (it.land ?? 0) + (it.spins ?? 1) * n - start, dur = it.dur ?? 2.4;
    const pos = start + total * IO(clamp01(lt / dur)), base = Math.round(pos), landed = lt >= dur;
    const pulse = landed ? 1 + 0.06 * Math.sin(Math.min(1, (lt - dur) / 0.25) * Math.PI) : 1;
    const w = it.w ?? 820, h = (2 * V + 1) * rowH, pad = size * 1.3;
    return (
      <Place it={{ ...it, still: it.still ?? true }} t={t} idx={idx} o={clamp01(lt * 8) * outK(it, lt)}>
        <div style={{ position: "relative", width: w, height: h, fontFamily: font(it), fontWeight: it.weight ?? 500, fontSize: size, lineHeight: 1 }}>
          {Array.from({ length: 2 * V + 3 }, (_, m) => {
            const j = base + m - V - 1, d = j - pos, ad = Math.abs(d);
            if (ad > V + 0.6) return null;
            const label = items[((j % n) + n) % n], focus = Math.abs(j - base) < 0.5 && ad < 0.5;
            return (
              <div key={j} style={{ position: "absolute", left: pad, top: h / 2 + d * rowH, transform: `translateY(-50%) scale(${focus ? pulse : 1 - Math.min(ad, 4) * 0.05})`, transformOrigin: "0% 50%",
                opacity: focus ? 1 : Math.max(0, 1 - ad * 0.26), filter: !focus && ad > 0.6 ? `blur(${(ad - 0.5) * (it.blur ?? 1.6)}px)` : undefined, whiteSpace: "nowrap",
                background: focus ? col(it.pill, INK) : undefined, color: focus ? PAPER : col(it.color, INK), padding: `${size * 0.26}px ${size * 0.42}px`, marginLeft: -size * 0.42 }}>{label}</div>
            );
          })}
          <svg width={size * 0.7} height={size * 0.8} viewBox="0 0 14 16" style={{ position: "absolute", left: pad - size * 1.25, top: h / 2 - size * 0.4 }}><path d="M0 0 L14 8 L0 16 Z" fill={col(it.arrow, ACC)} /></svg>
        </div>
      </Place>
    );
  };

  /** "prompt": an input box that types "text" at "cps" letters a second from "typeAt", with a send button pressed at "press". */
  const Prompt: React.FC<IP> = ({ it, lt, t, idx }) => {
    const size = it.size ?? 36, w = it.w ?? 900, text = String(it.text ?? ""), cps = it.cps ?? 22, t0 = it.typeAt ?? 0.3;
    const n = Math.max(0, Math.min(text.length, Math.floor((lt - t0) * cps + 1e-6))), typing = n > 0 && n < text.length;
    const caret = typing || Math.floor(lt * 2.2) % 2 === 0, p = spr(lt, 14, 180);
    const pr = it.press != null && lt >= it.press, down = pr && lt < it.press + 0.16;
    return (
      <Place it={{ ...it, still: it.still ?? true }} t={t} idx={idx} s={0.94 + 0.06 * p} o={clamp01(lt * 8) * outK(it, lt)}>
        <div style={{ width: w, display: "flex", alignItems: "center", gap: size * 0.5, background: PAPER, border: `2px solid ${INK}`, padding: `${size * 0.5}px ${size * 0.5}px ${size * 0.5}px ${size * 0.7}px`, fontFamily: font(it), fontSize: size, lineHeight: 1.2 }}>
          <div style={{ flex: 1, minWidth: 0, color: n ? INK : MUTED, whiteSpace: "nowrap", overflow: "hidden" }}>
            {n ? text.slice(0, n) : it.placeholder ?? ""}
            <span style={{ display: "inline-block", width: Math.max(2, size / 14), height: size * 1.05, marginLeft: 3, verticalAlign: "-0.15em", background: ACC, opacity: caret && !pr ? 1 : 0 }} />
          </div>
          <div style={{ width: size * 1.5, height: size * 1.5, flex: "none", display: "grid", placeItems: "center", background: n === text.length && text ? ACC : LINE, transform: `scale(${down ? 0.88 : 1})` }}>
            <Icon name="send" size={size * 0.8} color={PAPER} />
          </div>
        </div>
      </Place>
    );
  };

  /** "button": a filled button. "press" (seconds after it lands) pushes it in; "after" swaps its text once pressed. */
  const Button: React.FC<IP> = ({ it, lt, t, idx }) => {
    const size = it.size ?? 40, p = spr(lt, 13, 200), pr = it.press != null && lt >= it.press, down = pr && lt < it.press + 0.16;
    return (
      <Place it={{ ...it, still: it.still ?? true }} t={t} idx={idx} s={(0.9 + 0.1 * p) * (down ? 0.9 : 1)} o={clamp01(lt * 8) * outK(it, lt)}>
        <div style={{ display: "flex", alignItems: "center", gap: size * 0.4, background: col(it.color, ACC), color: col(it.ink, PAPER), fontFamily: font(it), fontWeight: 600, fontSize: size, lineHeight: 1, padding: `${size * 0.55}px ${size * 0.9}px`, whiteSpace: "nowrap" }}>
          {it.icon ? <Icon name={pr && it.after ? "check" : it.icon} size={size * 0.9} color={col(it.ink, PAPER)} /> : null}
          {pr && it.after ? it.after : it.text}
        </div>
      </Place>
    );
  };

  /** "progress": a label and a percentage that counts from "from" to "to" over "dur" seconds, with a thin bar. "done" replaces the label at the end. */
  const Progress: React.FC<IP> = ({ it, lt, t, idx }) => {
    const size = it.size ?? 34, w = it.w ?? 560, d0 = it.delay0 ?? 0.15, dur = it.dur ?? 1.6, k = ease(lt, d0, d0 + dur, Easing.inOut(Easing.quad));
    const v = Math.round(lerp(it.from ?? 0, it.to ?? 100, k)), done = k >= 1 && it.done, p = spr(lt, 14, 190);
    return (
      <Place it={{ ...it, still: it.still ?? true }} t={t} idx={idx} s={0.92 + 0.08 * p} o={clamp01(lt * 8) * outK(it, lt)}>
        <div style={{ width: w, background: PAPER, border: `2px solid ${INK}`, padding: `${size * 0.55}px ${size * 0.7}px`, fontFamily: font(it), fontSize: size, lineHeight: 1, color: INK }}>
          <div style={{ display: "flex", alignItems: "center", gap: size * 0.4 }}>
            {done ? <Icon name="check" size={size} color={ACC} /> : null}
            <span style={{ flex: 1 }}>{done ? it.done : it.text}</span>
            <span style={{ fontVariantNumeric: "tabular-nums", fontWeight: 600 }}>{v}%</span>
          </div>
          <div style={{ marginTop: size * 0.5, height: Math.max(4, size / 6), background: LINE }}><div style={{ width: `${v}%`, height: "100%", background: ACC }} /></div>
        </div>
      </Place>
    );
  };

  /** "marquee": a selection box dragged from "from" [x, y] to "to" [x, y] over "dur" seconds, with marching ants and corner handles. */
  const Marquee: React.FC<IP> = ({ it, lt, t, idx }) => {
    const [x0, y0] = it.from as number[], [x1, y1] = it.to as number[], k = ease(lt, 0, it.dur ?? 0.45, IO);
    const xa = lerp(x0, x1, k), ya = lerp(y0, y1, k), L = Math.min(x0, xa), T = Math.min(y0, ya), w = Math.abs(xa - x0), h = Math.abs(ya - y0), c = col(it.color, ACC), hs = it.handle ?? 14;
    return (
      <Abs it={it} t={t} idx={idx} o={outK(it, lt)}>
        <div style={{ position: "absolute", left: L, top: T, width: w, height: h, background: c, opacity: it.fill ?? 0.08 }} />
        <div style={{ position: "absolute", left: L, top: T, width: w, height: h }}><Ants a={c} b={PAPER} bw={it.bw ?? 3} dash={it.dash ?? 10} off={lt * 30} /></div>
        {k >= 1 ? [[L, T], [L + w, T], [L, T + h], [L + w, T + h]].map(([hx, hy], j) => <div key={j} style={{ position: "absolute", left: hx - hs / 2, top: hy - hs / 2, width: hs, height: hs, background: PAPER, border: `2px solid ${c}` }} />) : null}
      </Abs>
    );
  };

  /** "burst": cards that fly out from "from" [x, y] to their own spots, one after another. "cards": [{src, x, y, w, rot}]. */
  const Burst: React.FC<IP> = ({ it, lt, t, idx }) => {
    const [fx, fy] = (it.from ?? [K.W / 2, K.H / 2]) as number[], st = it.stagger ?? 0.05;
    return (
      <Abs it={it} t={t} idx={idx} o={outK(it, lt)}>
        {((it.cards ?? []) as Any[]).map((c, j) => {
          const u = lt - j * st;
          if (u < 0) return null;
          const p = spr(u, it.damping ?? 12, it.stiffness ?? 170);
          return (
            <Img key={j} src={staticFile(c.src)} style={{ position: "absolute", left: lerp(fx, c.x, p), top: lerp(fy, c.y, p), width: c.w ?? 260, display: "block", zIndex: c.z ?? j,
              transform: `translate(-50%, -50%) rotate(${lerp(0, c.rot ?? 0, p)}deg) scale(${0.3 + 0.7 * p})`, border: `1.5px solid ${LINE}`, boxShadow: "0 24px 44px -26px rgba(11,11,10,0.5)" }} />
          );
        })}
      </Abs>
    );
  };

  /** "screen": a screenshot in a sharp frame with a thin top bar ("url"). "swap": [[seconds, "other.jpg", "new url"], ...] changes it with no blend. */
  const Screen: React.FC<IP> = ({ it, lt, t, idx }) => {
    const sw = ((it.swap ?? []) as [number, string, string?][]).filter(([at]) => at <= lt).slice(-1)[0];   // [seconds, src, new url]
    const w = it.w ?? 1200, media = String(sw?.[1] ?? it.src), url = sw?.[2] ?? it.url;
    const p = it.enter === "rise" ? spr(lt, 14, 160) : 1, bar = it.bar ?? Boolean(it.url), bh = it.barH ?? Math.round(w * 0.028);
    return (
      <Place it={{ ...it, still: it.still ?? true }} t={t} idx={idx} dy={(1 - p) * 80} o={(it.enter === "rise" ? clamp01(lt * 6) : 1) * outK(it, lt)}>
        <div style={{ width: w, background: PAPER, border: it.frame === false ? undefined : `1.5px solid ${it.border ? col(it.border) : LINE}`, boxShadow: it.shadow === false ? undefined : "0 40px 80px -50px rgba(11,11,10,0.45)" }}>
          {bar ? (
            <div style={{ height: bh, display: "flex", alignItems: "center", gap: bh * 0.3, padding: `0 ${bh * 0.5}px`, borderBottom: `1.5px solid ${LINE}`, fontFamily: font(it), fontSize: bh * 0.42, color: MUTED }}>
              {[0, 1, 2].map((d) => <i key={d} style={{ width: bh * 0.22, height: bh * 0.22, border: `1.5px solid ${LINE}`, display: "block" }} />)}
              <span style={{ marginLeft: bh * 0.3 }}>{url ?? ""}</span>
            </div>
          ) : null}
          <Img src={staticFile(media)} style={{ width: "100%", height: it.h, objectFit: it.fit ?? "cover", objectPosition: it.pos ?? "50% 0%", display: "block" }} />
        </div>
      </Place>
    );
  };

  /** "phrase": one spoken line, each word on its own time from the voice (tools/plan.py writes "tokens").
      Markup in "text": *accent* words, [words in a bar], {chip} (a UI chip that is not spoken). Words type on with a scrambled head.
      "out" scrambles the line away, left to right. */
  const Phrase: React.FC<IP> = ({ it, lt, t, idx }) => {
    const toks = (it.tokens ?? []) as Any[], out = it.out as number | undefined, od = it.outDur ?? 0.25, st = it.outStagger ?? 0.03;
    const tk = Math.floor((lt * FPS) / 2 + 1e-6), glyphs = [...String(it.glyphs ?? GLYPHS)], head = it.head ?? 2;
    if (out != null && lt > out + toks.length * st + od) return null;
    const typed = (k: Any) => { const L = [...String(k.w)].length; return L * clamp01((lt - k.t) / Math.max(1e-3, Math.min(it.typeMax ?? 0.18, L * (it.perChar ?? 0.03)))); };
    const outOf = (i: number) => (out == null || lt < out + i * st ? 0 : lt < out + i * st + od ? 1 : 2);   // 0 in, 1 scrambling out, 2 gone
    // the caret sits at the typing head: in the last word that has started; it blinks once typing stops
    const started = toks.map((k, i) => [i, k] as [number, Any]).filter(([, k]) => !k.chip && lt >= k.t), act = started.length ? started[started.length - 1][0] : -1;
    const actDone = act >= 0 && typed(toks[act]) >= [...String(toks[act].w)].length, lastT = act >= 0 ? toks[act].t : 0;
    const caretOn = !!it.caret && act >= 0 && outOf(act) === 0 && (!actDone || Math.floor((lt - lastT) * 2) % 2 === 0);
    const caretEl = (left: string) => (
      <span style={{ position: "absolute", left, top: "0.12em", bottom: "0.08em", width: it.caret === "block" ? "0.5em" : "0.07em", marginLeft: it.caret === "block" ? "0.06em" : "0.04em", background: col(it.caretColor, it.caret === "block" ? ACC : col(it.color, INK)) }} />
    );
    const markAt = (k: Any) => k.t + Math.min(it.typeMax ?? 0.18, [...String(k.w)].length * (it.perChar ?? 0.03)) + (it.markAfter ?? 0.2);
    const word = (i: number, k: Any, onBar: boolean) => {
      const n = typed(k), os = outOf(i), chars = [...String(k.w)];
      const ink = onBar ? col(it.barInk, PAPER) : k.accent ? ACC : col(it.color, INK);
      return (
        <span key={i}>
          {chars.map((ch, j) => {
            const g = glyphs[Math.floor(rnd(i * 13.1 + j * 7.3 + tk * 1.7 + idx) * glyphs.length)];
            const shown = os === 0 && j < n, glyph = os === 1 || (os === 0 && lt >= k.t && j >= n && j < n + head);
            return (
              <span key={j} style={{ position: "relative", background: os === 1 ? col(it.outBg, LINE) : undefined }}>
                <span style={{ visibility: shown ? "visible" : "hidden", color: ink }}>{ch}</span>
                {glyph ? <span style={{ position: "absolute", left: "50%", top: 0, transform: "translateX(-50%)", color: os === 1 ? INK : onBar ? ink : ACC }}>{g}</span> : null}
                {caretOn && i === act && (j === Math.min(Math.floor(n), chars.length - 1)) ? caretEl(Math.floor(n) >= chars.length ? "100%" : "0") : null}
              </span>
            );
          })}
        </span>
      );
    };
    // runs of tokens: a [bar] group renders as one block, everything else word by word
    const runs: { bar?: number; mk?: number; items: [number, Any][] }[] = [];
    toks.forEach((k, i) => {
      const last = runs[runs.length - 1];
      if ((k.bar && last && last.bar === k.bar) || (k.mk && last && last.mk === k.mk)) last.items.push([i, k]); else runs.push({ bar: k.bar, mk: k.mk, items: [[i, k]] });
    });
    return (
      <Place it={{ ...it, still: it.still ?? true }} t={t} idx={idx} anchor={it.anchor ?? "center"}>
        <div style={{ fontFamily: font(it), fontWeight: it.weight ?? 500, fontSize: it.size ?? 96, letterSpacing: `${it.track ?? -0.03}em`, lineHeight: 1.15, whiteSpace: "pre", display: "flex", alignItems: "center", gap: "0.26em" }}>
          {runs.map((r, m) => {
            if (r.items[0][1].chip) {
              const [i, k] = r.items[0], p = spr(lt - k.t, 12, 220), gone = outOf(i) === 2;
              return (
                <span key={m} style={{ display: "inline-flex", alignItems: "center", gap: "0.4em", fontSize: "0.4em", fontWeight: 600, letterSpacing: 0, padding: "0.5em 0.8em", background: col(it.chip, INK), color: PAPER,
                  transform: `scale(${lt < k.t ? 0 : 0.6 + 0.4 * p})`, opacity: gone ? 0 : 1 }}>{String(k.w)}</span>
              );
            }
            if (r.mk) {   // a pen mark over the group: a strike line, or a loose hand-drawn ring
              const lastK = r.items[r.items.length - 1][1], kind = r.items[0][1].mark, k = clamp01((lt - markAt(lastK)) / (it.markDur ?? (kind === "circle" ? 0.4 : 0.25)));
              const gone = r.items.filter(([i]) => outOf(i) > 0).length / r.items.length, sw = (it.size ?? 96) * (it.markWidth ?? 0.06), mc = col(it.markColor, ACC);
              return (
                <span key={m} style={{ position: "relative", display: "inline-flex", gap: "0.26em" }}>
                  {r.items.map(([i, kk]) => word(i, kk, false))}
                  {k > 0 && gone < 1 ? (kind === "circle" ? (() => {
                    // a loose ring sized from the word, so the pen keeps one width all the way round
                    const W = ([...r.items.map(([, kk]) => String(kk.w)).join(" ")].length * 0.55 + 0.7) * (it.size ?? 96), H = (it.size ?? 96) * 1.5;
                    const P = (x: number, y: number) => `${(x / 300 * W).toFixed(1)} ${(y / 200 * H).toFixed(1)}`;
                    const d = `M${P(150, 12)} C ${P(268, 10)}, ${P(306, 96)}, ${P(284, 148)} C ${P(256, 198)}, ${P(60, 200)}, ${P(26, 140)} C ${P(-2, 86)}, ${P(50, 18)}, ${P(170, 20)}`;
                    return (
                      <span style={{ position: "absolute", left: "-0.3em", right: "-0.32em", top: "-0.28em", bottom: "-0.22em", opacity: 1 - gone }}>
                        <svg width="100%" height="100%" viewBox={`0 0 ${W.toFixed(1)} ${H.toFixed(1)}`} preserveAspectRatio="none" style={{ display: "block", overflow: "visible" }}>
                          <path d={d} pathLength={1} fill="none" stroke={mc} strokeWidth={sw} strokeLinecap="round" strokeDasharray="1 1" strokeDashoffset={1 - k} />
                        </svg>
                      </span>
                    );
                  })() : (
                    // a strike: one pen line drawn left to right through the words
                    <span style={{ position: "absolute", left: "-0.06em", top: "54%", height: sw, marginTop: -sw / 2, width: `calc(${(k * 100).toFixed(2)}% + ${(k * 0.12).toFixed(3)}em)`,
                      background: mc, borderRadius: sw / 2, transform: "rotate(-2deg)", transformOrigin: "0 50%", opacity: 1 - gone }} />
                  )) : null}
                </span>
              );
            }
            // punctuation glued after a pen ring keeps clear of the ring
            if (!r.bar) return <span key={m} style={{ display: "inline-flex", gap: "0.26em", marginLeft: r.items[0][1].glue ? (runs[m - 1]?.mk && runs[m - 1].items[0][1].mark === "circle" ? "-0.06em" : "-0.26em") : undefined }}>{r.items.map(([i, k]) => word(i, k, false))}</span>;
            const total = r.items.reduce((a, [, k]) => a + [...String(k.w)].length, 0), done = r.items.reduce((a, [, k]) => a + typed(k), 0);
            const gone = r.items.filter(([i]) => outOf(i) > 0).length / r.items.length, w = lt < r.items[0][1].t ? 0 : Math.min(1, (done + 0.6) / total) * (1 - gone);
            return (
              <span key={m} style={{ position: "relative", display: "inline-flex", gap: "0.26em", padding: "0.04em 0.2em 0.1em" }}>
                <span style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${w * 100}%`, background: col(it.bar, ACC) }} />
                {r.items.map(([i, k]) => <span key={i} style={{ position: "relative" }}>{word(i, k, true)}</span>)}
              </span>
            );
          })}
        </div>
      </Place>
    );
  };

  return { phrase: Phrase, scramble: Scramble, cursor: Cursor, chip: Chip, wheel: Wheel, prompt: Prompt, button: Button, progress: Progress, marquee: Marquee, burst: Burst, screen: Screen };
};

/** Small drawn icons for chips and buttons. Add your own here; keep them line icons on a 24 grid. */
const Icon: React.FC<{ name: string; size: number; color: string }> = ({ name, size, color }) => {
  const s = { fill: "none", stroke: color, strokeWidth: 2.4, strokeLinecap: "square" as const, strokeLinejoin: "miter" as const };
  const d: Record<string, React.ReactNode> = {
    check: <path d="M4 12.5 L9.5 18 L20 6" {...s} />,
    send: <path d="M5 12 H19 M13 6 L19 12 L13 18" {...s} />,
    plus: <path d="M12 4 V20 M4 12 H20" {...s} />,
    play: <path d="M7 4.5 L19 12 L7 19.5 Z" fill={color} stroke="none" />,
    spark: <path d="M12 3 V8 M12 16 V21 M3 12 H8 M16 12 H21 M6 6 L8.5 8.5 M15.5 15.5 L18 18 M18 6 L15.5 8.5 M8.5 15.5 L6 18" {...s} />,
    box: <path d="M4 4 H20 V20 H4 Z M4 9 H20" {...s} />,
    film: <path d="M4 5 H20 V19 H4 Z M8 5 V19 M16 5 V19 M4 12 H8 M16 12 H20" {...s} />,
  };
  return <svg width={size} height={size} viewBox="0 0 24 24" style={{ display: "block", flex: "none" }}>{d[name] ?? d.box}</svg>;
};
