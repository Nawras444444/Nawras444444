---
name: poster-motion-html
description: Rebuild a flat poster image from scratch as a single self-contained HTML/CSS/JS animation in which every layer (grid lines, shapes, photo, title, text, accents) animates into place on a timeline, then holds on the final composition. Use whenever the user attaches a poster, flyer or editorial/Swiss/Bauhaus-style layout and asks to animate it, "bring it to life", make a motion poster, follow a motion spec or choreography timeline, or produce an HTML (not video-tool) animation of a static design — even if they only say "animate this poster" or paste a spec with timings and easing.
---

# Poster → motion HTML

Turn a static poster into one `index.html` that reconstructs the layout with real DOM
elements (live text, CSS shapes, a cropped photo) and animates each layer in on a
deterministic timeline. A worked reference lives in `assets/bauhaus-reference.html`
(spec it was built from: `references/bauhaus-spec.md`). Read the reference before
writing — reuse its engine rather than reinventing it.

## Why this approach

- **Rebuild, don't overlay.** Text and shapes are DOM, so they stay crisp at any scale
  and can animate independently. Only genuinely photographic content is cropped from
  the source image.
- **Time-driven render, not CSS keyframes.** One `render(t)` sets every element's state
  from the time `t`. That makes the piece loopable, pausable, and seekable
  (`?t=3.2`, `window.seek(3.2)`) so frames can be exported or checked exactly.
- **Measure from the image.** Specs give rough percentages; the image is the truth.
  Where they disagree (e.g. a centre line at 52.6% not 50%, a 4×4 dot grid not 3×5),
  follow the image and tell the user about each deviation.

## Workflow

1. **Inventory layers** from the image + spec: grid lines, hero shapes, photo, title,
   text blocks, micro-elements, accents. Note the colours (hex tokens on `:root`).
2. **Measure** every element in source-image pixels (`PIL` gives image size; estimate
   x, baseline y, font size, box edges). Keep a reference-px coordinate list — the
   template maps it to the stage with `X()` / `Y()`.
3. **Pick the stage**: fixed design size at the requested ratio (3:4 → 750×1000),
   `overflow:hidden`, scaled to fit the viewport with `transform: scale()`.
4. **Build from the template**: copy `assets/bauhaus-reference.html`, replace the
   layer section and the `render(t)` choreography; keep the easing solver, playback,
   `seek`, `?t=`, `?loop=0`, click-to-replay, Space-to-pause, and `fit()` code.
   - Text: `text(str, x, baseline, size)` places by baseline (`BASE = 0.85` for
     Helvetica/Arial with `line-height:1`).
   - Masked slide-ins: wrap in an `overflow:hidden` `.mask`, translate the child.
   - Shapes revealed "from behind" a line: put them in a clip box that ends at the line.
   - Photo reveal: animate `clip-path: inset(...)` plus a slight scale settle.
5. **Crop + inline the photo** with `scripts/crop_inline.py POSTER TEMPLATE OUT --box L,T,R,B`.
   Crop just inside edges that touch other layers (e.g. 1px right of a red shape) so
   no stray colour leaks in. Upscale 2× for sharpness.
6. **Check frames**: `node scripts/frames.js OUT.html OUTDIR 0.5 1.2 2 3 6` and look at
   them. Common fixes: big titles getting clipped by a mask/centre line (shrink size or
   tighten letter-spacing), list spacing drifting into dividers (re-measure line pitch),
   text overlapping photo edges.
7. **Deliver** the single HTML file (send it rendered if a file tool exists), commit if
   in a repo, and list every deviation from the spec in the reply.

## Choreography defaults (when the spec is vague)

Easing `cubic-bezier(0.16, 1, 0.3, 1)` — fast entry, magnetic snap. Order and rough
windows for a 6 s piece:

| Phase | Window | Moves |
|---|---|---|
| Grid | 0–0.8 s | lines draw via `scaleX/scaleY` from their origin edge |
| Blocks | 0.6–1.8 s | solid blocks slide in from off-stage, photo mask-reveals, shapes slide from behind lines |
| Title | 1.5–2.6 s | words slide out of masks, ~0.15 s stagger |
| Typography | 2.4–4.2 s | blocks fade + rise 10 px, 0.08 s stagger; numbers drop in one by one |
| Accents | 4.2–5.0 s | small squares/dots pop `scale 0→1`, dots staggered diagonally (`(row+col)*0.06`) |
| Hold | 5.0–6.0 s | static final frame |

## Pitfalls

- Fonts: no web fonts unless asked; use a Helvetica → Arial → Liberation Sans stack and
  expect slight width differences — leave a few px of slack before any mask edge.
- Keep page chrome outside the poster (dark backdrop, a small hint line) at readable
  contrast (≥ 4.5:1).
- Do not publish a recreated poster for a real institution as a public artifact; send
  the file to the user instead.
