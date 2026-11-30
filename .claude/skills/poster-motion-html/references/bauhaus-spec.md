# Bauhaus Poster Motion Spec (Target: Claude)

## 1. Canvas & Style
- **Aspect Ratio:** 3:4 (Vertical) | **Duration:** 6.0s | **FPS:** 30 or 60
- **Background:** `#EAE6DF` (Warm Off-White)
- **Palette:** `#141414` (Black), `#E02E24` (Bauhaus Red), `#EAE6DF` (Off-White)
- **Motion Physics:** Snappy geometric easing `cubic-bezier(0.16, 1, 0.3, 1)` (fast entry, crisp magnetic snap).

## 2. Layer Hierarchy & Coordinates (Top-Left Origin)
1. **Grid Lines:**
   - Vertical center line (`x: 50%`, `y: 0–100%`, `1px` `#141414`).
   - Horizontal divider (`x: 5%–95%`, `y: 73%`, `1px` `#141414`).
   - Small header/accent lines (`x: 54%–78%`, `y: 7%`) & (`x: 5%–11%`, `y: 47%`).
2. **Hero Shapes & Photo:**
   - **Red Semi-Circle:** Centered on `x: 50%`, `y: 53%`, radius `21%`, clipped/masked to left side (`x <= 50%`).
   - **Building Photo:** B&W Bauhaus building (`x: 50%–95%`, `y: 33%–73%`) with light gray arch top-left.
   - **Black Block:** Solid `#141414` rectangle (`x: 50%–95%`, `y: 73%–100%`).
3. **Primary Typography:**
   - **Main Title:** `bau` (top-left `x: 5%, y: 4%`) stacked over `haus` (`x: 5%, y: 18%`), Bold Sans-Serif (Helvetica/Neue Haas), `#141414`.
4. **Secondary Text & Micro-Elements:**
   - **Tagline:** `form / follows / human.` (`x: 5%, y: 38%`, `human.` in Red).
   - **Header Info:** `die sammlung` (`x: 54%, y: 4%`), `museum für gestaltung zürich` (`x: 54%, y: 11%`), `ausstellung` in Red (`y: 19%`), hours `di–so 10–18 uhr / mi 10–20 uhr` (`y: 24%`).
   - **Date (Top-Right):** `30` / line / `06` / line / `2026` (`x: 88%, y: 5%–20%`).
   - **Artists List:** 5 names (`johannes itten` to `herbert bayer`) at `x: 5%, y: 59%–70%`.
   - **Footer Left:** `tickets & info` + `mgz.ch/bauhaus` (Red) at `x: 5%, y: 76%`, Red square (`x: 5%, y: 94%`).
   - **Footer Right:** 3x5 white dot grid inside Black Block (`x: 75%–88%, y: 84%–95%`) + vertical tiny credit text on far right edge.

## 3. Choreography Timeline (0.0s – 6.0s)
- **0.0s – 0.8s [Grid]:** Vertical center line draws top-to-bottom; horizontal lines draw left-to-right.
- **0.6s – 1.8s [Blocks]:** Black rectangle slides up from `y: 100%`; Building photo reveals upward via mask; Red semi-circle slides out leftward from behind the `x: 50%` center line.
- **1.5s – 2.6s [Title]:** `bau` & `haus` slide in from left masks (`0.15s` stagger) and snap into alignment.
- **2.4s – 4.2s [Typography]:** Tagline, Artists list, and Museum info fade+slide up (`10px` travel, `0.08s` stagger per block). Date numbers (`30`, `06`, `2026`) drop in sequentially.
- **4.2s – 5.0s [Accents]:** Red square pops in (scale `0 -> 1`); 15 white dots stagger-pop in diagonally.
- **5.0s – 6.0s [Hold]:** Static final poster composition.

## 4. Technical Execution Prompt (For Claude)
> "Using the attached poster and this spec, generate a single self-contained HTML/CSS/JS (or Remotion/SVG) animation file that reconstructs this exact layout from scratch on a `#EAE6DF` background, animating each layer into place according to the timeline with crisp Bauhaus geometric easing."