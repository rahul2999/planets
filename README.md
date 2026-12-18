# Planets

Planets is a free, open-source astrology app. Explore a fictional birth chart by selecting a planet on the wheel or in the list. The chart highlights its sign and house and offers a question for reflection.

This early preview uses nine invented placements and Taurus rising. It does not calculate positions from birth details.

See the [0.1 feature roadmap](docs/feature-roadmap.md) for the planned mobile-first Vedic astrology website, chart layouts, calculations and local backups.

## Try it locally

Open [src/index.html](src/index.html) in a browser. Choose **Chart guide** to learn how the rings fit together. Use Tab and Enter to select a placement from the list.

The app works offline from the local files. All artwork and scripts are included. There are no accounts, analytics, remote fonts or API keys. Reloading the page resets the selection and theme.

## Develop

Use Node.js 22 or newer for checks and packaging. No package installation is required. From the repository root, run

```sh
node --check src/app.js
node --test
node scripts/build.js
```

Open `site/index.html` to review the prototype locally. The generated directory stays out of Git.

- [Design and calculation scope](docs/design.md)
- [Test guide](tests/README.md)
- [Prototype and publishing status](docs/publishing.md)
- [Contributing](CONTRIBUTING.md) and [security](SECURITY.md)
- [Changelog](CHANGELOG.md)

## License

[MIT](LICENSE) © 2026 Rahul Verma
