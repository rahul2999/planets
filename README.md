# Planets

Planets is a free, open-source astrology app. Explore a fictional birth chart by selecting a planet on the wheel or in the list. The chart highlights its sign and house and offers a question for reflection.

This early preview uses nine invented placements and Taurus rising. It does not calculate positions from birth details.

See the [0.1 feature roadmap](docs/feature-roadmap.md) for the planned mobile-first Vedic astrology website, chart layouts, calculations and local backups.

## Try it locally

Use Node.js 22.12 or newer. From the repository root, run

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite.

## Verify the production build

```sh
npm test
npm run build
npm run preview
```

Vite serves the static files from `dist/`. Open the preview URL printed in the terminal.

- [Design and calculation scope](docs/design.md)
- [Test guide](tests/README.md)
- [Prototype and publishing status](docs/publishing.md)
- [Contributing](CONTRIBUTING.md) and [security](SECURITY.md)
- [Changelog](CHANGELOG.md)

## License

[MIT](LICENSE) © 2026 Rahul Verma
