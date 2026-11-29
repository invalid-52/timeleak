<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="timeleak-kit/assets/timeleak-wordmark-dark.svg">
    <img src="timeleak-kit/assets/timeleak-wordmark-light.svg" width="320" alt="TIMELEAK">
  </picture>
</p>

<h1 align="center">The Time Observatory</h1>
<p align="center"><em>Time is yours. Make it visible.</em></p>

What could you do with **15 minutes on five evenings a week**? Over a year, that adds up to about **65 hours**. TIMELEAK lets you start with your own routine, change one habit, and see what that time could mean for something you care about.

## Explore your time

- **Map a typical day.** Enter one daily total or break it down into activities. The time dial shows how much of your waking day those activities occupy.
- **Compare routines.** Adjust minutes per active day and see the two routines side by side over a week, an average month, a year, or a custom horizon. Save up to three scenarios.
- **Make room for a goal.** Translate hours into books, walks, creative projects, or a goal of your own. Explore each possibility independently, or divide one pool of time among several goals.

Estimates stay in your browser. Under **Appearance**, choose **Do not save on this device** to clear stored estimates and keep changes in memory. You can also download a PNG or CSV report, share a text summary, or transfer your settings with a JSON export.

## How projections work

Multiply minutes per active day by active days per week to get a weekly total. TIMELEAK scales that total by `365 / 7` for a year and divides the annual total by 12 for an average month. The dial uses your awake-hours estimate for its waking-day percentage. Every projection assumes the routine stays constant.

## Run locally

Use Node.js 24.15 or later in the 24.x line, or Node.js 26.

```sh
npm ci
npm run dev
```

TIMELEAK uses React and Vite. Run `npm test` to check the calculations and interactions. Build with `npm run build`, preview with `npm run preview`, and deploy the contents of `dist/` to a static host.

## Credits and license

Created under **RHLIVERSE**, inspired by the original _Time Waste Calculator_ concept by berkindev.

RHLIVERSE’s original TIMELEAK software and accompanying documentation are MIT licensed. Third-party materials retain their own terms. [MIT License](LICENSE)
