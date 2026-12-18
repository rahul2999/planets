# Testing Planets

Run the [README checks](../README.md) in a Git checkout. All fixtures must be fictional.

- [Chart](chart.test.ts) and [layout](layout.test.ts) tests cover whole-sign boundaries, sample placements and preset ordering.
- [Home](home.test.ts) and [library](library.test.ts) tests cover dates, solar estimates and JSON validation.
- [Publication tests](public.test.ts) build in memory, verify asset names and relative paths, and check for private filenames and local paths.

## Browser checks

Build first. With Chrome installed, run `PLANETS_BROWSER=chrome npm run test:browser` on macOS or Linux. Alternatively install Chromium with `npx playwright install chromium` and run `npm run test:browser`.

The [browser suite](mobile.spec.ts) starts its own local preview under the project path. It covers layout editing, keyboard and touch selection, widths from 320 to 1280 pixels, city selection and a JSON round trip. The tests use isolated browser contexts.

Also check on physical phones when available. Verify the date and time pickers, focus, text zoom, scrolling, drag handles, file download and restore. Test with location allowed, denied and unavailable. Confirm no personal data appears in the URL or outgoing requests.
