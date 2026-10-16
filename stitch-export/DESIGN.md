---
name: Aerial Perception Lab
colors:
  surface: '#111317'
  surface-dim: '#111317'
  surface-bright: '#37393e'
  surface-container-lowest: '#0c0e12'
  surface-container-low: '#1a1c20'
  surface-container: '#1e2024'
  surface-container-high: '#282a2e'
  surface-container-highest: '#333539'
  on-surface: '#e2e2e8'
  on-surface-variant: '#c2cab0'
  inverse-surface: '#e2e2e8'
  inverse-on-surface: '#2f3035'
  outline: '#8c947c'
  outline-variant: '#424936'
  surface-tint: '#98da27'
  primary: '#ccff80'
  on-primary: '#213600'
  primary-container: '#a3e635'
  on-primary-container: '#416400'
  inverse-primary: '#446900'
  secondary: '#7bd0ff'
  on-secondary: '#00354a'
  secondary-container: '#00a6e0'
  on-secondary-container: '#00374d'
  tertiary: '#ffecd9'
  on-tertiary: '#472a00'
  tertiary-container: '#ffc989'
  on-tertiary-container: '#805000'
  error: '#ffb4ab'
  on-error: '#690005'
  error-container: '#93000a'
  on-error-container: '#ffdad6'
  primary-fixed: '#b2f746'
  primary-fixed-dim: '#98da27'
  on-primary-fixed: '#121f00'
  on-primary-fixed-variant: '#334f00'
  secondary-fixed: '#c4e7ff'
  secondary-fixed-dim: '#7bd0ff'
  on-secondary-fixed: '#001e2c'
  on-secondary-fixed-variant: '#004c69'
  tertiary-fixed: '#ffddb8'
  tertiary-fixed-dim: '#ffb95f'
  on-tertiary-fixed: '#2a1700'
  on-tertiary-fixed-variant: '#653e00'
  background: '#111317'
  on-background: '#e2e2e8'
  surface-variant: '#333539'
typography:
  headline-xl:
    fontFamily: Space Grotesk
    fontSize: 36px
    fontWeight: '600'
    lineHeight: 44px
    letterSpacing: -0.02em
  headline-xl-mobile:
    fontFamily: Space Grotesk
    fontSize: 28px
    fontWeight: '600'
    lineHeight: 34px
    letterSpacing: -0.01em
  headline-lg:
    fontFamily: Space Grotesk
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
    letterSpacing: -0.01em
  headline-sm:
    fontFamily: Space Grotesk
    fontSize: 18px
    fontWeight: '500'
    lineHeight: 24px
    letterSpacing: 0em
  body-lg:
    fontFamily: Inter
    fontSize: 15px
    fontWeight: '400'
    lineHeight: 22px
  body-md:
    fontFamily: Inter
    fontSize: 13px
    fontWeight: '400'
    lineHeight: 18px
  body-sm:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '400'
    lineHeight: 16px
  label-lg:
    fontFamily: JetBrains Mono
    fontSize: 13px
    fontWeight: '500'
    lineHeight: 16px
    letterSpacing: 0.04em
  label-md:
    fontFamily: JetBrains Mono
    fontSize: 11px
    fontWeight: '500'
    lineHeight: 14px
    letterSpacing: 0.06em
  label-sm:
    fontFamily: JetBrains Mono
    fontSize: 10px
    fontWeight: '400'
    lineHeight: 12px
    letterSpacing: 0.08em
rounded:
  sm: 0.125rem
  DEFAULT: 0.25rem
  md: 0.375rem
  lg: 0.5rem
  xl: 0.75rem
  full: 9999px
spacing:
  gutter: 0.75rem
  gutter-desktop: 1rem
  margin: 0.75rem
  margin-desktop: 1.25rem
  space-xs: 0.25rem
  space-sm: 0.5rem
  space-md: 0.75rem
  space-lg: 1rem
  space-xl: 1.5rem
---

## Brand & Style

This design system embodies the calculated precision, mission-critical clarity, and understated authority of advanced aerospace avionics and defense-grade computer vision research. It rejects consumer SaaS fluff, decorative gradients, and rounded whimsy in favor of technical minimalism fused with engineered dark glassmorphism.

The visual language establishes an atmosphere of high-stakes analytical capability:
- **Atmosphere:** Deep vacuum graphite surfaces layered with ultra-low-opacity crystalline planes, evoking modern mission control consoles, HUD targeting arrays, and sensor fusion terminals.
- **Tone:** Methodical, surgical, authoritative, and focused. Data density is treated as a first-class feature rather than visual clutter.
- **Target Audience:** Autonomous flight system engineers, computer vision researchers, remote payload operators, and geospatial defense analysts who evaluate high-framerate multispectral telemetry in dim control room environments.
- **Aesthetic Movement:** Technical Minimalism crossed with Aerospace Glassmorphism—crisp hairline delineation, optical translucency, micro-radii, and tactical signal accents against near-black voids.

## Colors

The palette is engineered specifically for extended night-shift perception analysis, optimizing optical contrast while preventing cognitive fatigue.

### Core Roles
- **Primary (`#A3E635` / High-Vis Lime):** Reserved exclusively for mission-positive validation, confirmed object detections, locked bounding boxes, live stream indicators, and active inference states. Never use this for decorative fills.
- **Secondary (`#38BDF8` / Tactical Cyan):** Designates telemetry metrics, radar sweeps, vector paths, model confidence readouts, and secondary system telemetry.
- **Tertiary (`#F59E0B` / Warning Amber):** Denotes thermal alerts, edge-case inference drops, sensor degradation, tracking drift, and degraded latency flags.
- **Neutral (`#0B0D11` / Deep Graphite Void):** The foundational substrate of the interface. Surface layers stack upward through `#13171F` and `#1A202C` via disciplined translucency.

### Structural Alpha Layers
- **Surface Hairline:** `rgba(255, 255, 255, 0.08)` for container boundaries and grid partitions.
- **Active Hairline:** `rgba(163, 230, 53, 0.40)` for focused or targeted viewports.
- **Surface Fill Base:** `rgba(19, 23, 31, 0.75)` combined with backdrop filtering.
- **Surface Fill Elevated:** `rgba(26, 32, 44, 0.85)` for inspector flyouts, context menus, and telemetry overlays.

## Typography

The typographic hierarchy enforces a tripartite duty structure:
1. **Architectural Display (`Space Grotesk`):** Used for viewport designations, payload system modes, module titles, and critical system status states. Provides an industrial, post-modern engineering character without sacrificing scanning efficiency.
2. **Context & Operation (`Inter`):** Delivers maximum neutral legibility for analytical descriptions, user configuration text, pipeline documentation, and logs.
3. **Telemetry & Data Instrumentation (`JetBrains Mono`):** Applied to all coordinate vectors (lat/long/alt), bounding box pixel offsets, frame rates, inference latencies, probability indexes, and raw sensor values. Tabular numerals are mandatory across all mono styles to ensure rock-solid numerical alignment during high-frequency live feed refreshes.

Uppercase styling is strictly reserved for `label-md` and `label-sm` tokens when displaying status flags, telemetry attributes, or hardware states.

## Layout & Spacing

The workstation layout relies on an ultra-compact, high-density Bento Grid architecture built on a rigid 4px base increment. The screen is treated as an operational HUD rather than an editorial web page:
- **Workstation Grid:** A full-bleed, dynamic 12-column grid system designed to occupy 100% of the viewport height (`100vh`/`100dvh`) without unnecessary root scrolling.
- **Bento Modules:** Modular viewports (e.g., Live Drone Video, Spectral Heatmaps, Latency Graphs, Detection Class Breakdown, Geofence Map) occupy designated 2, 3, 4, 6, or 8-column spans.
- **Rhythm:** Spacing tokens (`space-xs` through `space-md`) prioritize dense, compact alignment to ensure maximum simultaneous telemetry visibility.
- **Breakpoints:**
  - `Desktop (>= 1280px)`: Full mission bento array with persistent lateral control wings and a centralized high-framerate canvas.
  - `Tablet / Field Console (768px - 1279px)`: 6-column reflow; drone canvas maintains top prominence, while telemetry inspectors collapse into tabbed horizontal bento trays.
  - `Mobile / Tactical Handheld (< 768px)`: 1-column vertically stacked feed; non-essential visual telemetry collapses into drawer sheets to prioritize raw target frames and critical alerts.

## Elevation & Depth

This system avoids heavy, blurred drop-shadows typical of consumer interfaces. Depth is simulated through disciplined optical transmission, edge illumination, and layered ambient refraction:

- **Surface 0 (Canvas Void):** `#0B0D11` pure matte background. Non-interactive grid canvas.
- **Surface 1 (Base Bento Tile):** `rgba(19, 23, 31, 0.70)` with `backdrop-filter: blur(16px)` and a continuous hairline frame of `1px solid rgba(255, 255, 255, 0.08)`.
- **Surface 2 (Floating Instrument/HUD Overlay):** `rgba(26, 32, 44, 0.85)` with `backdrop-filter: blur(24px)` and a perimeter stroke of `1px solid rgba(255, 255, 255, 0.12)`.
- **Surface 3 (Modal / Critical Alert / Dropdown):** `#13171F` solid background with dual rim-lighting: an inner highlight of `inset 0 1px 0 0 rgba(255, 255, 255, 0.15)` and an outer directional shadow of `0 12px 32px -4px rgba(0, 0, 0, 0.7)`.
- **Targeting Elevation (Active Lock):** Active cards, hovered detections, or prioritized viewports swap their standard hairline border to an electrified glow: `1px solid rgba(163, 230, 53, 0.60)` accompanied by `box-shadow: 0 0 16px -2px rgba(163, 230, 53, 0.15)`.

## Shapes

To sustain the look and feel of high-end optical avionics and rack-mounted lab hardware, geometry remains disciplined and precise:
- Base elements (buttons, inputs, chip indicators) feature a compact radius of `0.25rem` (4px).
- Bento grid tiles, modal dialogs, and video viewports step up to `0.5rem` (8px).
- Large backdrop panels or grouping wrappers cap at `0.75rem` (12px).
- Circular rounding (`9999px`) is strictly forbidden except for live status pulse pips and target reticle crosshairs.
- Reticle brackets, bounding boxes, and crop masks use hard right angles (`0px`) with open-corner tactical tick marks to maintain unobstructed vision of edge pixels.

## Components

### Buttons & Trigger Controls
- **Primary Action (Active Engagement):** Background `#A3E635`, text `#0B0D11`, typography `label-md` uppercase, font weight 600. On hover, background shifts to `#BEF264` with a subtle perimeter glow.
- **Secondary Action (System Operations):** Background `rgba(255, 255, 255, 0.04)`, border `1px solid rgba(255, 255, 255, 0.12)`, text `#F1F5F9`. Hover states elevate background to `rgba(255, 255, 255, 0.08)` and border to `rgba(56, 189, 248, 0.5)`.
- **Destructive / Abort Action:** Hairline border `1px solid rgba(244, 63, 94, 0.5)`, text `#F43F5E`, background `rgba(244, 63, 94, 0.08)`.

### Chips & Telemetry Badges
- Constructed with `label-sm` mono typography and compact `2px 6px` padding.
- **Active Detection:** `rgba(163, 230, 53, 0.12)` fill, `#A3E635` text, left-aligned 4px blinking dot.
- **Telemetry Metric (FPS, Latency, Altitude):** `rgba(56, 189, 248, 0.10)` fill, `#38BDF8` text, hairline cyan stroke `rgba(56, 189, 248, 0.25)`.
- **System Warning:** `rgba(245, 158, 11, 0.12)` fill, `#F59E0B` text.

### Inspection Lists & Telemetry Feeds
- Zebra-free styling; items are separated by `1px solid rgba(255, 255, 255, 0.04)`.
- Row layout pairs an analytical target name (Inter, `body-sm`) with a right-aligned mono block (JetBrains Mono, `label-md`) conveying confidence intervals (e.g., `98.4% [0.84, 0.12]`).
- Row hover produces a instant background flash of `rgba(255, 255, 255, 0.03)` with an `#A3E635` 2px left border strip.

### Form Inputs & Slider Thumbs
- **Inputs:** Background `rgba(11, 13, 17, 0.85)`, border `1px solid rgba(255, 255, 255, 0.10)`, font `JetBrains Mono` at `body-sm`. Focused inputs switch to border `1px solid #38BDF8` with zero outer shadow blur.
- **Range Sliders (Confidence Threshold / Frame Scrubber):** 2px hairline track in `rgba(255, 255, 255, 0.15)`. Active range fill in `#38BDF8`. Thumb is a sharp 8x14px rectangular block (`roundedness: 0`) colored `#A3E635`.

### Bounding Boxes & Perception Overlays
- Bounding boxes drawn over video streams must use hair-thin `1px` or `1.5px` vectors in `#A3E635` (or `#F59E0B` for unverified objects).
- Corner brackets feature an extended 4px tick to ensure target geometry is easily isolated.
- Overlay identification tags sit anchored to the top-left outer corner: micro-pill (`roundedness: 1`), background `rgba(11, 13, 17, 0.9)`, border `1px solid currentColor`, displaying target class and confidence in `label-sm` JetBrains Mono.

### Bento Cards & Viewport Modules
- Built with `backdrop-filter: blur(16px)` and deep graphite glass surfaces.
- Every card header features a structural metadata bar: module title in `Space Grotesk` (`headline-sm` or `label-lg`), followed by right-aligned real-time metrics (e.g., `FREQ: 60Hz`, `IO: 1.2GB/S`) rendered in muted cool grey mono.