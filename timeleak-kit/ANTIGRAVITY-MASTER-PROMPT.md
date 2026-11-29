# TIMELEAK — Master redevelopment directive

## 0. Role and execution mandate
Act as a senior product designer, creative front-end engineer, data-visualization architect and accessibility-focused QA engineer. Rebuild the supplied Time Waste Calculator into **TIMELEAK**, an exceptionally polished, original, fast, privacy-first digital-time exploration tool. Treat this as a real product, not a demo dashboard, template reskin, pitch deck, or collection of decorative cards. Implement the working application in the existing repository, run it, test it, inspect actual desktop/mobile screenshots, resolve errors and refine the result. Do not stop after delivering a plan or mockup.

Inputs: existing `time-waste-calculator-main.zip` and this TIMELEAK kit. Read `README.md` and `ASSET-MANIFEST.json` in this kit. Inspect the original repository, including `src/App.jsx`, `src/styles.css`, `src/main.jsx`, `package.json`, `index.html`, and any license/attribution information. The existing app uses React 19 + Vite 6, plain CSS, two sliders, instant calculations, a fixed age-80 horizon, four equivalents, and client-side rendering. Keep the accurate core functionality but restructure it into modular, testable components. Do not copy `node_modules` into the redevelopment. The uploaded archive contains no visible LICENSE file; confirm upstream reuse permission before publishing a derivative, retain applicable notices and existing attribution, and if permission cannot be established, use independently written implementation and assets with no copied source. Branding is not a claim of authorship of upstream code.

## 1. Identity and design thesis
Product name: **TIMELEAK** (uppercase wordmark). Footer signature: **RHLIVERSE** exactly, letterspaced in restrained typography, with text `TIMELEAK · A project by RHLIVERSE` for the new design contribution and appropriate separate upstream acknowledgment if applicable. Do not invent social profiles, partner logos, awards or external URLs.

Concept: **THE TIME OBSERVATORY** — an editorial digital instrument that makes an abstract resource, time, tangible and understandable. Main headline: `Time is yours. Make it visible.` Supporting text: `Explore your digital habits and imagine what small changes could create.` CTA `Explore my time`; secondary `How it works`. Write human, neutral, encouraging microcopy. Screen use for education, work, accessibility, connection, creative work, rest and entertainment can be valuable. Never equate all screen time with waste. The user decides what discretionary time they wish to explore. No guilt, fear, countdown-to-death, red danger judgments, public leaderboards, streak penalties or productivity scores. No claim that using less screen time makes somebody better. A zero-minute reduction is a valid scenario.

Design direction: **Obsidian / Botanical Future**. Near-black forest graphite, porcelain-white typography, precise lime signal color, restrained coral comparison accent, fine geometric lines, premium analog instruments, contemporary editorial spacing. Use the included original broken-dial identity and Chronosphere art. The supplied desktop/mobile PNGs are static concept references with sample values; implement real responsive layouts and data-driven graphics, not screenshots as the UI. Do not copy all layout positions blindly. Build an unmistakably coherent identity. Avoid generic purple-blue gradients, excessive glassmorphism, opaque neon overload, wall-to-wall rounded cards, emoji KPI icons, stock-photo backgrounds, gigantic empty hero, excessive shadows, meaningless visual noise and animation that delays access to the tool.

## 2. Design system
- Dark primary palette: background `#101411`, elevated `#171D18`, secondary surface `#202821`, subtle border `#343E35`, foreground `#F3F5EF`, muted `#A4AAA4`, signal `#D9FA73`, comparison `#FF9278`. Define semantic CSS variables for background, surface, border, text, muted, accent, chart series, focus, disabled and error states. Ensure WCAG AA contrast, including text on selected and hover states.
- Additional themes: **Paper** (light ivory, dark ink, deep olive accent), **Midnight** (cool navy graphite, pale cyan), **Monochrome** (neutral high-contrast), and a system-following preference. All theme choices must be intentional palettes, not indiscriminate hue rotation. Offer safe accent presets, compact/comfortable density, and motion setting `system / reduced / off`. Do not let user overrides break contrast; fall back safely when invalid.
- Typography: use a licensed display sans such as Space Grotesk or a locally available system alternative; body Inter/system sans; tabular numeric values with font-variant-numeric. Use self-hosted fonts only if legally supplied; don't block rendering on third-party fonts. Strong title hierarchy, readable 14–16px body, modest uppercase instrument labels, 12px minimum auxiliary text. Use clamp() and avoid overflowing numeric results.
- Responsive content max width ~1320px; spacing 8/12/16/24/32/48/64/96; card radii 16–24px, borders 1px. Grid: 12-column desktop, 8-column tablet, single-column mobile. Mobile 360px and up, touch targets at least 44px, safe-area aware, no horizontal overflow. Header navigation collapses to accessible menu. Footer stays in document flow, never obscures content.
- Use SVG assets for decoration and icons, meaningful labels and dynamic accessible HTML/SVG for data. Decorative art `aria-hidden` or empty alt. Use original assets without external downloads where possible.

## 3. Information architecture and main interaction
Create a smooth single-page experience with meaningful anchors: Explore, Simulator, Goals, Methodology. Add an appearance panel; desktop may use a floating popover, mobile accessible drawer. Keep the primary calculator within easy reach from the hero. No authentication, remote APIs, required onboarding, paywall or backend for MVP.

### A. Hero / Chronosphere
Use `assets/chronosphere-hero.svg` as the atmospheric instrument illustration; on desktop place it right of editorial text, mobile stack it above/below the CTA depending on viewport. Preserve contrast and legibility. For animated art, create a live SVG composition inspired by the supplied source: separate orbital groups, a slow orbit transform and subtle instrument ticks; do not rasterize text or animate the entire UI. One graceful entrance, no loading gate. A responsive header shows TIMELEAK mark, navigation, theme and reset access. The CTA scrolls to the calculator (reduced-motion mode uses instant scroll). When the page is scrolled, the nav may become compact, but must not obstruct controls.

### B. Digital Day / live calculation studio
Default example: 4h/day discretionary screen time, 16h awake, 7 days/week, horizon 1 year. Mark defaults as example estimates and allow easy reset. Start from simple input with synchronized slider and numeric hours/minutes fields; allow zero. Use integer minutes internally. Let users choose their awake-hours estimate for contextual comparison only (not a goal), and enforce total screen minutes <= awake minutes. Do not recommend changes to sleep. Optional advanced category breakdown: rename, add, remove and reorder via accessible controls. Presets such as social media, browsing, streaming, gaming, messaging, other discretionary use; allow user-defined names, chosen icons/colors, and minutes. No assumptions that any category is inherently wasteful. Explicitly distinguish quick mode total from breakdown sum; switching modes must not silently double count or discard existing values; use deterministic conversion, preserve drafts or ask before destructive reset.

Control options: days/week (0–7), horizon presets week/month/year/5 years/custom positive years (bounded e.g. 1–50), optional separate age-to-planning-horizon comparison only if user opts in, with adjustable age and target, no assumed death date. No life-expectancy shock copy. Keep legacy lifetime arithmetic available as `Long-range projection` with explicit assumptions rather than default personal lifespan prediction. Show valid min/max, helper errors and clear units. Changes should update charts and totals immediately, not require submit.

### C. Signature data visualizations
1. **24-Hour Time Dial**: accessible SVG radial chart of sleep/other awake time/selected discretionary time with exact proportional arcs. Center can switch between hours and percentage of awake time, with visible legend and numeric table. Keyboard/touch friendly segment selection, tooltip optional. Avoid ambiguity: percentage denominator is awake minutes; whole ring is 24h if showing sleep. Alternative use awake-only ring with explicit label. Never combine the two denominator conventions in one arc without explaining.
2. **Calendar Mosaic**: responsive 365-cell year grid with visual legend, and week/month views. Default aggregate view: show full-day equivalents (e.g. 60 full 24-hour days plus 0.83 day out of 365 at 4h/day), clearly labeled as illustrative equivalent units, NOT actual daily history or observed behavior. Use partial fill. Optional logged-day mode is a separate feature only if user actually records entries; missing data stays unknown. Provide text summary and keyboard-accessible detail rather than 365 tab stops.
3. **Time Cascade**: weekly, average-month, annual and selected-horizon hours / equivalent 24h days, consistent formatting, units and labels. Animate digits subtly after drag settles (not an inaccessible rapidly changing aria-live region). Chart legend and assumptions visible.
4. **Activity Spectrum**: horizontal stacked bar for category composition when breakdown mode active; labels, exact values, color-independent patterns or markers and text equivalents. Empty state shows `Add an activity to see your breakdown`.
5. **Projection Observatory**: interactive area/line chart showing cumulative current-rate and scenario-rate hours across time. Clearly label as constant-rate projections. Show 2D line graph on low-powered/mobile devices; no fake 3D data. Chart values match the same shared calculation engine.
6. **What-if comparison**: baseline vs scenario, visually clear side-by-side bars and time reallocated. Use meaningful animation to connect the moving slider to the two visual states. No score, shame colors or pressure to reduce.

### D. The What-if Lab
A dedicated scenario playground: `What if you changed 15, 30, 45, or 60 minutes on your selected days?` Include precise custom adjustment and target amount, synchronized with baseline. Clamp reduction between 0 and baseline. If baseline is zero, show a calm neutral state. Allow optional scenario name (editable), save and compare up to three locally, remove/reset, and display the current-rate baseline distinctly. Show hours reallocated over week/month/year/horizon and explain that this is arithmetic, not a prediction of behavior. Support `Keep current routine` with equal prominence. No notifications, competitive challenges, or automatic surveillance.

### E. Personal Goals Studio
Rename built-in equivalents or choose a custom goal. Example estimates: reading 6h/book, language study 600h/learning milestone (not guarantee of fluency), film 2h/movie, creative project 10h/project, time outdoors 1h/session, catching up with friends 1h/session, unstructured rest 1h/session. Preserve original marathon equivalent only as optional, explicitly rough arithmetic rather than training advice; do not encourage overexercise. Default choices should include rest and connection as first-class options.

Goal editor: customizable name, short description, singular/plural unit, estimated minutes per unit, icon from included assets, accent choice, and optional custom headline for report. Validate text length (e.g. 60-char names, 160-char description), positive finite duration, max 20 goals. Render as text, never HTML. Offer a toggle between total selected hours and scenario-reallocated hours with clear labeling. Show whole units and remainder hours; show fractional estimates only when useful. A goal is an optional illustration, not a task quota. Allocation mode: user may distribute reallocated minutes among several selected goals, normalized to 100%, with live summary and no double counting. If allocations are below 100%, display unallocated time. Do not silently multiply the same time across different goals as if simultaneously possible. In equivalence view explain that individual alternatives are separate illustrations, not additive.

### F. Customization and sharing
Appearance studio: theme, density, reduced motion, custom report title, goal names, activity categories, unit format (hours/minutes vs decimal), and optional number locale. Keep TIMELEAK and RHLIVERSE signatures stable. Include sensible reset options for scenario, goals, appearance, and full local data. Remember settings only with clear browser-local storage disclosure; handle unavailable/corrupt/old storage safely; allow `Do not save on this device`. Do not store age by default. Share controls: download an attractive report PNG generated from the actual values, accessible plain-text summary, optional local CSV/JSON export for user-controlled data; no personal data sent to server. If using Web Share API, provide fallback when unavailable. Optional share-link uses only explicitly selected non-sensitive settings, with preview and confirmation; don't include age, labels or private details by default. No automatic clipboard or social posting. Use `assets/social-preview.png` for static Open Graph metadata, not for live data export. Report layout is independently rendered from current state with sample/estimate labels, readable at small sizes, includes TIMELEAK + RHLIVERSE and methodology note.

### G. Methodology and privacy
Expandable assumptions for 7-day week, 365-day arithmetic year, average month 365/12 days, constant habits, user-entered estimates, no guarantees. Link this section from every chart that needs context. Explain why educational, social, accessibility-related or work use may be different from discretionary use and why breaks/rest can be valuable. Clearly state that this app does not measure device usage automatically. All calculations run locally; no tracking, ads, analytics, hidden network requests or accounts. If optional PWA added later, transparent cache and update behavior; no install prompt gating. Include keyboard shortcuts only if discoverable, avoid intercepting browser-native shortcuts, and allow escape to close overlays.

## 4. Motion and interaction design
Motion must communicate state, hierarchy or continuity. Create a motion-token system: 120–180ms immediate feedback, 220–320ms layout/selection, ~400–550ms initial section reveal. Use easing such as cubic-bezier(.2,.8,.2,1); avoid high bounce and persistent flashing. Subtle orbit cycles of ~20–45s if enabled; no autoplay audio, no full-screen intro, no pointer-trailing particles, no background video, no scroll hijacking. Use IntersectionObserver for one-time section reveal only when content remains visible if JS fails; no hiding essential info. Use SVG/CSS transform + opacity, requestAnimationFrame if genuinely needed, pause decorative movement when offscreen/backgrounded. Honor prefers-reduced-motion and the explicit setting. Chart updates should be immediate during slider drag; nonessential transitions can run on commit. Ensure focus indicators are never removed. Tooltips accessible on hover, focus and touch; no essential info available only via tooltip. Add quiet tactile hover/focus and empty/error/saved state feedback. Avoid oversized dynamic shadows that degrade mobile performance.

## 5. Calculation contract (central pure module)
Use integer minutes for inputs, float only for projection/formatting. `D = selected minutes per active day`, `W = awake minutes per day`, `F = active days per week`, `Y = horizon years`, `R = selected reduction minutes per active day`.
- `weeklyMinutes = D * F`
- `annualMinutes = D * F * 365 / 7` (matches D*365 at seven days/week)
- `averageMonthMinutes = annualMinutes / 12`
- `horizonMinutes = annualMinutes * Y`
- `awakeSharePercent = W > 0 ? 100*D/W : null` (active-day share only)
- `fullDayEquivalent = annualMinutes / 1440`
- `scenarioDailyMinutes = D - R`, `reallocatedAnnualMinutes = R * F * 365/7`; scenario values use same formulas as baseline.
- `goalWholeUnits = floor(selectedAvailableMinutes / minutesPerUnit)`; `remainderMinutes = selectedAvailableMinutes - goalWholeUnits * minutesPerUnit`.
- `projectionYears = max(0, targetAge - age)` only when optional planning-horizon mode is active. Do not use fixed 80 as universal expected lifespan.
- Weekly frequencies introduce a 365/7 average annual model; explicitly disclose. Calendar mosaic represents total annual 24h-day equivalents, not calendar-specific actual use. Format at presentation layer; use Intl.NumberFormat with explicit rounding, consistent singular/plural, avoid negative zero, clamp inputs and reject NaN/Infinity. Do not clamp invalid data invisibly: communicate validation and allow correction. Charts must derive from these functions; no separate hard-coded numbers.

Required arithmetic examples:
| Scenario | Expected |
| --- | --- |
| 4h/day, 7 days/week, 16h awake | 28h/week, 1,460h/year, 60.8333 equivalent days, 25% of awake time |
| Reduce 1h/day from 4h, 7 days/week | 365h/year reallocated, 1,095h/year scenario |
| 2h/day, 5 days/week | 10h/week, ~521.4286h/year |
| 0h/day or 0 active days/week | relevant projections zero; valid state |
| 4h/day, 7 days/week, 5 years | 7,300h projected |
| 365h available, 6h/book | 60 whole books, 5h remainder |
| target age equals current age | zero planning horizon |
| invalid imported strings, negative values, NaN, zero goal duration | reject or safely recover, never render NaN/Infinity |

## 6. Engineering and repository plan
Retain React 19 + Vite where practical, prefer typed modules (TypeScript if migration justified), semantic HTML and modular CSS with CSS variables. No need for a heavy framework, database, WebGL, AI API or paid service. For icons prefer supplied vector set; for live charts use native SVG/CSS or a small accessible charting dependency only if demonstrably beneficial. Use React state/context or reducer, derived selectors, memoization for expensive computations and a schema version for local storage. Avoid duplicated derived state and unnecessary re-rendering. If adding a dependency, use compatible stable versions and document why. Never use remote or inline executable SVG from user-supplied strings; bundled trusted SVG is fine. Sanitize filenames and validate JSON imports against known schema; escape CSV cells that begin with spreadsheet formula characters.

Suggested structure (adapt sensibly):
```
src/
  app/App.jsx
  components/ui/                 # buttons, inputs, slider, modal, tabs, tooltips
  features/explore/              # time inputs, category editor, time dial
  features/visualizations/      # mosaic, spectrum, cascade, projection
  features/simulator/           # scenarios and comparison
  features/goals/               # goal studio, allocation, equivalences
  features/settings/            # themes, preferences, local storage disclosure
  features/report/              # report preview, export logic
  lib/calculations.js           # pure formulas and validation
  lib/format.js
  lib/storage.js
  lib/export.js
  styles/                       # tokens, global, responsive, motion
  assets/timeleak/               # selected SVG/PNG assets
  tests/                        # pure functions + interactions
public/                          # favicon, OG preview, optional static files
```
Use Vite base-path compatibility and relative imports. Update index title, description, favicon, social image metadata, package name and README. Avoid invalid canonical URLs until deployment origin known. Preserve static Vercel hosting compatibility; no secret keys. Include a concise architecture note and a methodology section in the README. Use original repo history/attribution appropriately.

## 7. Prioritized implementation (do not trade functionality for polish)
**P0 — working foundation:** calculation engine and tests; branded responsive app; theme tokens; hero; calculator and category editing; live time dial, cascade and calendar mosaic; comparison lab; goal equivalents and custom names/units; local settings opt-out; methodology, attribution, accessible footer. This must be production-ready first.
**P1 — complete product:** projection chart, multiple local scenarios, allocation mode, robust custom appearance, report PNG/text/CSV export, accessible menus and feedback, responsive polish, performance testing.
**P2 — optional only after P0/P1 verified:** PWA offline shell, explicit non-sensitive share-link, extra themes, optional manual daily logging with missing values treated as unknown. Do not add untested extras, simulated AI insights, invasive device permissions, gamification, backend or social features merely for visual drama. If P2 is omitted, document it as optional—not a broken or hidden feature.

## 8. Acceptance and delivery gate
- Run `npm install` (or `npm ci` if lockfile appropriate), `npm run dev`, `npm run build`, and automated tests. Add a test script if none exists. Inspect production preview, not only the dev server. Check the browser console and network panel; resolve runtime errors, missing asset requests, React key warnings and hydration issues (if applicable).
- Unit tests for every arithmetic example above, conversion/rounding, upper bounds, invalid values, local storage migration/corruption, goal allocation and scenario clamping. Test zero values and long custom labels. Integration tests cover slider/numeric sync, category changes, add/remove/edit goal, theme settings, reduced motion, local save/opt-out and reset, scenario compare and exports. If tooling permits, use browser automation with actual screenshots at 390x844, 768x1024, 1440x900 and 1920x1080. If unavailable, report honestly which checks could not be run.
- Responsive layout, dark/light contrast, keyboard navigation, focus restoration on dialogs, labels, sensible ARIA and non-color-only indicators, screen-reader data summaries, reduced motion, 200% text zoom. Test touch interaction, narrow widths and long numbers. Never hide focus outlines. Check report PNG visually and text/CSV values against formulas.
- Target fast static first load and smooth interactions; keep initial JS budget modest (~150KB gzip target where feasible), avoid heavy dependencies and full-frame repaints. Use lazy loading for below-fold decorative art, dimensions to prevent layout shift, and optimize assets. Lighthouse goals: performance 90+, accessibility 95+ on representative runs; report actual measured results only, never fabricate scores.
- All buttons, nav links, controls, theme options and export actions must work or be removed. No fake data presented as observed usage, no placeholder text, stock widgets, inaccessible chart-only information, console errors or dead CTAs. Use reference images as inspiration and make real responsive UI more refined than the concept screenshots.
- Deliver the implemented repository with clean source, assets, lockfile, tests, working build, run commands and a short changelog. Provide desktop/mobile screenshot paths, test/build outcomes, actual implemented feature list, limitations and any unresolved upstream license questions. Do not claim success for work not verified. Final product should be unmistakably TIMELEAK, with **RHLIVERSE** visible in the footer, calm premium aesthetics and accurate, genuinely useful visualization.
