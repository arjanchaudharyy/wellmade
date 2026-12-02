# Showing video and work

Read this when the product makes videos, animation, or visuals and the page shows them. The page is then a portfolio: show the work, not text about the work.

- **Previews loop, muted, only on screen.** Each tile plays a short muted loop (6 to 9 s, no audio track, about 100 to 600 KB) while it is visible, and pauses when it leaves. Set `preload="none"` and load the source when the tile first comes near the screen. The hero video's poster is the Largest Contentful Paint, so preload the poster with `<link rel="preload" as="image" fetchpriority="high">`. The loop itself can still load late.
- **A way to stop the motion.** A loop longer than 5 seconds next to other content needs a visible control that pauses it (WCAG 2.2.2, Level A). One "Pause motion" button for all loops is enough. The OS reduced-motion setting does not count. See snippet 9 in `motion-snippets.md`.
- **No native controls in a grid.** The browser's control bar and its dark gradient cover the work and make every tile look the same. Use a clean frame. A click opens a player. Give each tile link a name (`aria-label="Play {title}"`), because a link that holds only a video has none.
- **Pick each poster by eye.** Take a strong, sharp frame from inside the loop. Never a frame in the middle of a transition, a blur, a half-written caption, or a blank screen. Never two tiles with the same poster.
- **The player.** A `<dialog>` with the full file, controls, and sound. Esc and a Close button close it. Focus returns to the tile. Background loops pause while it is open.
- **Captions are short.** A number, a title, the kind of work, and the length: "04 Asha, 1952. Paper-cutout story, 21 s". No paragraph under each tile.
- **Mix the shapes.** Put 16:9 and 9:16 pieces in one rail at one height. The rhythm of wide and tall reads as a body of work.
- **Label tests honestly.** If a piece uses placeholder art or is an engine test, say so on the tile. Do not put unheard audio in front of visitors: ship it muted and mark it "Picture only" until a person has listened.
- **Colour.** Encode previews and full files as H.264, `yuv420p`, bt709, limited range, with matching tags, or apps and some browsers shift the colours.
- **Weight.** Keep the full files near 2 to 5 MB. The repo and the page both carry them.
