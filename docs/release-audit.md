# Release audit · 1.0.0

| Priority | Finding in the supplied archive                                                                                            | Resolution                                                                                                              |
| -------- | -------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| High     | npm reported seven affected packages, including five high-severity findings in the development toolchain.                  | Applied compatible lockfile updates and repeated the registry audit after a clean install.                              |
| High     | Native number-field step validation prevented saving the default custom goal through a real browser submit.                | Aligned accepted decimal hours with whole-minute conversion and tested creation and editing in Chrome.                  |
| High     | Imported category colors accepted arbitrary CSS values, and allocations and IDs could conflict.                            | Restricted colors to design tokens, bounded allocations to the available pool and normalized duplicate IDs.             |
| Medium   | A zero-year projection still accumulated time. Category totals and saved scenarios could disagree with the dial.           | Corrected the zero-horizon series and reconciled category and scenario limits at input and storage boundaries.          |
| Medium   | Downloading after editing could reuse an old PNG. Goal exports ignored allocation mode.                                    | Rendered downloads from current values, invalidated obsolete previews, and used shared allocation arithmetic.           |
| Medium   | Goal and appearance overlays lacked native keyboard containment. Mobile goal cards could exceed their column.              | Adopted native dialogs and responsive card widths. Tested Escape, focus return and all seven target viewport widths.    |
| Medium   | The release archive had no Git history, CI, ignore rules or project license.                                               | Prepared a new private repository, read-only CI and explicit attribution. Public distribution rights remain unverified. |
| Low      | Crawlers received application HTML for robots.txt. The source tree contained an unused legacy entry and duplicate artwork. | Added the crawler file, removed the obsolete entry and retained the supplied design kit as the artwork source.          |

### Verification scope

The production smoke suite runs against a local static preview in Chromium. It checks viewport overflow, keyboard dialogs, persistence, configuration import, PNG and CSV downloads, charts, goal editing, offline edits in a loaded tab, and unexpected network requests or browser errors. Unit and component tests run in Vitest. Mobile Lighthouse measures the default landing state. Safari, Firefox, assistive-technology sessions and a public deployment are outside the measured results.

Static review covered source rendering, export escaping, storage boundaries, tracked-file candidates, and likely credential patterns. Node package advisories describe the versions in the lockfile at the time of the audit. The archive credits berkindev for the original calculator concept and includes no license grant for public redistribution.
