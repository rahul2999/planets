# Testing Planets

From a Git checkout, run `npm ci` followed by `npm run check`. This verifies formatting and lint, runs the unit and integration tests, then type-checks and builds the site. Use synthetic records for all tests.

## Test structure

[Unit tests](unit) isolate calculations and application features. [Integration tests](integration) check civil time, city lookup and the packaged site. [End-to-end tests](e2e) exercise the production build in a browser.

- [Chart](unit/astrology/chart.test.ts) and [layout](unit/features/layout.test.ts) tests cover whole-sign boundaries, sample placements and preset ordering.
- [Home](unit/features/home.test.ts) and [library](unit/features/library.test.ts) tests cover dates, solar estimates and JSON validation.
- [Civil time](integration/time.test.ts), [positions](unit/astrology/sky.test.ts) and [divisions](unit/astrology/varga.test.ts) cover historical offsets, clock transitions, reference longitudes, nodes and divisional boundaries.
- [Timing](unit/astrology/timing.test.ts), [analysis](unit/astrology/analysis.test.ts) and [marker](unit/features/markers.test.ts) checks cover lunar boundaries, local events, nested periods, individual point contributions and crowded wheels.
- [Indicators](unit/astrology/indicators.test.ts), [transits](unit/astrology/transits.test.ts) and [time windows](unit/astrology/windows.test.ts) cover Arudha exceptions, the Karaka schemes, lunar cycles, retrograde stations, eclipses and daylight saving boundaries.
- [Strengths](unit/astrology/strength.test.ts) checks cover component totals, special aspects, planetary war and missing solar events. [Matching](unit/astrology/matching.test.ts) checks exercise lunar quarters and scoring boundaries.
- [Publication tests](integration/public.test.ts) build in memory, verify asset names and relative paths, and check for private filenames and local paths.

## Browser checks

Build first. With Chrome installed, run `PLANETS_BROWSER=chrome npm run test:browser` on macOS or Linux. Alternatively install Chromium with `npx playwright install chromium` and run `npm run test:browser`.

The [browser suite](e2e) starts its own local preview under the project path. It covers layout editing, keyboard and touch selection, widths from 320 to 1280 pixels, city selection, local birth calculation, chart comparison, Changelog navigation, library restoration and SVG, JSON, ICS and CSV downloads. The suite rejects requests outside the local project path. The tests use isolated browser contexts.

[Appearance checks](e2e/appearance.spec.ts) cover the 50% text setting, changes to the device theme, color resets and table readability on small screens.

[Accessibility checks](e2e/accessibility.spec.ts) use axe in Chrome for the home, chart, positions, Panchang, analysis and timing views. [Reading checks](e2e/reading.spec.ts) cover the chart tools at five widths, event selection and Muhurta filters. This does not establish full accessibility conformance.

[Yoga checks](e2e/yogas.spec.ts) cover reading a match, inspecting the D1 planets by keyboard, theme search and unmatched examples. [Interpretation tests](unit/features/interpretations.test.ts) check coverage of every calculated rule.

[Report checks](e2e/reports.spec.ts) verify identifying details are hidden initially and inspect printed page sizes and orientation in Chrome. [Profile checks](e2e/profiles.spec.ts) cover house settings, an aspect overlay, PNG download and adding a strengths panel to the chart stack.

Also check on physical phones when available. Verify the date and time pickers, focus, text zoom, scrolling, drag handles, file download and restore. Test with location allowed, denied and unavailable. Confirm no personal data appears in the URL or outgoing requests.
