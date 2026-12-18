# Planets

[Open Planets](https://rahul2999.github.io/planets/) to explore a free, mobile-first Vedic astrology prototype. Choose **Explore sample chart** to try it without entering personal information.

**The chart positions are fictional.** Birth details can be entered, saved and restored. They do not determine planetary positions yet. The [0.1 roadmap](docs/feature-roadmap.md) describes the planned calculation engine and release scope.

## Try the workspace

- Scroll from D1 to D9. Tap a planet or open its placement list. Change the chart style to North Indian, South Indian, wheel or table.
- Use **Add chart** to append a division, tap a chart title to replace it or use **Edit layout** to reorder and remove views. Open the layout menu to switch presets, save a copy or set a reset default.
- Save birth records in this browser. Use **Export JSON** before clearing site data. **Import JSON** opens a preview. Saving creates a separate record. Files contain personal notes in plain text.
- Today's Panchang currently estimates local sunrise and sunset. Its city picker has a starter list. The birth form also accepts free text. A manual city overrides device location.

## Develop

Use Node.js 22.12 or newer. From the repository root, run

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. React renders the UI. TypeScript checks the components, data model and tests.

## Verify

```sh
npm test
npm run build
npm run preview
```

Open the preview URL printed by Vite. Use the [test guide](tests/README.md) for browser tests. The production site contains only static files in `dist/`.

- [Design and calculation scope](docs/design.md)
- [Manual publication](docs/publishing.md)
- [Contributing](CONTRIBUTING.md) and [privacy](SECURITY.md)
- [Changelog](CHANGELOG.md)

## License

[MIT](LICENSE) © 2026 Rahul Verma. The site build includes notices for bundled dependencies in `LICENSE.txt`.
