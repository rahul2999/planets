# Testing Planets

Run the [README checks](../README.md) from a Git checkout. The repository check includes untracked, non-ignored files so it also works before the first commit. Review the tree manually for sensitive data as well.

- [Chart tests](chart.test.js) cover sign transitions, house order, invalid inputs and the synthetic lunar nodes.
- [Publication tests](public.test.js) build in a temporary directory, verify the asset list and local links, and check for private paths and filenames.

## Browser checks

Open the built page at desktop and phone widths. Confirm the following with both themes.

1. The Sun starts in Leo in house 4. Select the Moon on the wheel. The list and caption should move to Pisces in house 11.
2. Tab to Jupiter in the list and press Enter. The wheel should highlight Jupiter in Sagittarius in house 8.
3. Open the chart guide and dismiss it with Escape. Check focus, text wrapping and horizontal scrolling.
4. Reload and confirm the default selection returns. Inspect the console for errors and the network panel for external requests.
