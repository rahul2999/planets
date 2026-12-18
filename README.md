# Planets

[Open Planets](https://rahul2999.github.io/planets/) to explore a free, mobile-first Vedic astrology prototype. Choose **Explore sample chart** to try it without entering personal information.

Choose **Calculate chart** with a date, local time and birthplace. Planets computes positions in your browser for 1900–2100. Search 34,296 places or enter coordinates and a time zone. With an unknown time or a range, the result shows sampled possibilities. Only the separate sample uses invented positions.

**0.1 is in development.** Start with the [calculation notes](docs/design.md) for accuracy limits and the [roadmap](docs/feature-roadmap.md) for remaining work. The Moon exceeded our proposed one-arcminute target in an independent comparison.

## Try the workspace

- Scroll from D1 to D9. Tap a planet or open its placement list. Change the chart style to North Indian, South Indian, East Indian, wheel or table. Use the dropdown on a phone or the buttons on desktop.
- Use **Add chart** to append a division, tap a chart title to replace it or use **Edit layout** to reorder and remove views. Open the layout menu to switch presets, save a copy or set a reset default.
- Save birth records in this browser. Use **Export JSON** before clearing site data. **Import JSON** opens a preview. Saving creates a separate record. Files contain personal notes in plain text.
- **Saved → Back up charts** exports selected records or the library. Names and notes are optional. A library import previews the records and skips exact duplicates unless you choose to keep them.
- Open **Positions** for coordinates and a table of all 16 divisions. **Timing** shows five levels of Vimshottari periods and transits. **Panchang** works on its own from Home and for the birth date. The daily city is separate from the birthplace.
- **Analysis** explains selected traditional combinations, aspects and Ashtakavarga points. **Compare** shows two charts and overlapping periods. On phones swipe the row of tools sideways for more options.
- Print the current view or download a chart as SVG, positions as CSV or a period as ICS. Use JSON to restore charts.
- Open **Changelog** to see recent updates by commit.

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

[MIT](LICENSE) © 2026 Rahul Verma. The local [city dataset](CITY_DATA.txt) is credited separately under CC BY 4.0. The site build includes notices for bundled dependencies in `LICENSE.txt`.
