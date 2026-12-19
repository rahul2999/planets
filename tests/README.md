# Testing Planets

Run the [README checks](../README.md) in a Git checkout. All fixtures must be fictional.

- [Chart](unit/astrology/chart.test.ts) and [layout](unit/features/layout.test.ts) tests cover whole-sign boundaries, sample placements and preset ordering.
- [Home](unit/features/home.test.ts) and [library](unit/features/library.test.ts) tests cover dates, solar estimates and JSON validation.
- [Civil time](integration/time.test.ts), [positions](unit/astrology/sky.test.ts) and [divisions](unit/astrology/varga.test.ts) cover historical offsets, clock transitions, reference longitudes, nodes and divisional boundaries.
- [Timing](unit/astrology/timing.test.ts), [analysis](unit/astrology/analysis.test.ts) and [marker](unit/features/markers.test.ts) checks cover lunar boundaries, local events, nested periods, individual point contributions and crowded wheels.
- [Publication tests](integration/public.test.ts) build in memory, verify asset names and relative paths, and check for private filenames and local paths.

## Browser checks

Build first. With Chrome installed, run `PLANETS_BROWSER=chrome npm run test:browser` on macOS or Linux. Alternatively install Chromium with `npx playwright install chromium` and run `npm run test:browser`.

The [browser suite](e2e) starts its own local preview under the project path. It covers layout editing, keyboard and touch selection, widths from 320 to 1280 pixels, city selection, local birth calculation, chart comparison, Changelog navigation, library restoration and SVG, JSON, ICS and CSV downloads. The suite rejects requests outside the local project path. The tests use isolated browser contexts.

Also check on physical phones when available. Verify the date and time pickers, focus, text zoom, scrolling, drag handles, file download and restore. Test with location allowed, denied and unavailable. Confirm no personal data appears in the URL or outgoing requests.
