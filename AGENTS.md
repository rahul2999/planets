# Working on Planets

Read [CONTRIBUTING.md](CONTRIBUTING.md), [design](docs/design.md) and the [test guide](tests/README.md) before changing code. Check the working tree and preserve existing edits.

## Local work and commits

- Proceed with routine implementation, documentation, tests, builds and local commits within the requested scope. No separate owner review is needed for these steps. Respect requests to plan only or leave work uncommitted.
- Commit often, once each small, coherent change is ready. Check the staged diff, include only the intended files and run relevant checks. Use a short, plain-language message that describes what changed, such as “Show D9 below D1 on phones”.
- Start focused branches from the latest main. Push the working branch, open a pull request and squash merge into main when the requested work is ready. Report local test results in the pull request. Follow any narrower instructions for a given task.

## Website changelog

For each squash merge, finish the commit body with one to three short lines starting with `Change: `. Put a blank line before this group. Use everyday language about what visitors can do or what was fixed. The Changelog tab pairs these bullets with the date and commit link at build time. If there are no such lines it uses a historical summary or the commit subject. Keep the subject readable on its own.

## When to ask

- The normal pull request process and manual Pages updates from merged main are authorized for this prototype. Follow [publishing](docs/publishing.md) and verify each deployment. Keep automated CI checks off. Ask before changing repository visibility or protections, rewriting shared history, pushing tags or creating releases.
- Ask before discarding user work or taking other destructive actions unless the owner has already authorized that specific action. Explain the impact and what decision is needed.

## Other repositories

Do not open, search, inspect, copy from, mention or link to the owner's other GitHub repositories, including local checkouts, without explicit permission for that specific use. If you need a reference, first explain which repository you want to use, why and where the reference would appear. Wait for the owner's approval before proceeding. Permission to consult a repository privately does not grant permission to name it in code, documentation, commits, issues or pull requests.

## Project standards

- Keep the implementation, documentation, history and review text specific to Planets. Do not consult, cite or link other projects as examples without explicit permission. Keep artwork, fonts and runtime code local. Avoid network requests, trackers and remote calculation services.
- Keep sample data fictional. Do not include personal birth records, local paths, credentials or private context in public files or history. Follow [SECURITY.md](SECURITY.md).
- Keep calculation logic independent of the browser. Document assumptions, cover boundary cases and label invented results. Preserve released behavior with regression tests.
- Run the README checks before finishing. Verify visible changes at narrow and wide widths. Update the documentation and [changelog](CHANGELOG.md) for user-facing changes. Report skipped checks and why.
