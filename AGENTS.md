# Working on Planets

Read [CONTRIBUTING.md](CONTRIBUTING.md), [design](docs/design.md) and the [test guide](tests/README.md) before changing code. Check the working tree and preserve existing edits.

## Review and publishing

- Show the owner the exact proposed files or diff, checks and remaining limitations. Wait for explicit approval before committing.
- For each push, show the commits, destination and checks. Wait for separate approval covering that push. This applies to branches, tags, tools and APIs. Ask again if the changes or destination change.
- Once a remote exists, start focused branches from the latest main. Use pull requests and squash merges. Merge, create a remote repository, change protections or deploy Pages only when authorized. See [publishing](docs/publishing.md).

## Other repositories

Do not open, search, inspect, copy from, mention or link to the owner's other GitHub repositories, including local checkouts, without explicit permission for that specific use. If you need a reference, first explain which repository you want to use, why and where the reference would appear. Wait for the owner's approval before proceeding. Permission to consult a repository privately does not grant permission to name it in code, documentation, commits, issues or pull requests.

## Project standards

- Keep the implementation, documentation, history and review text specific to Planets. Do not consult, cite or link other projects as examples without explicit permission. Keep artwork, fonts and runtime code local. Avoid network requests, trackers and remote calculation services.
- Keep sample data fictional. Do not include personal birth records, local paths, credentials or private context in public files or history. Follow [SECURITY.md](SECURITY.md).
- Keep calculation logic independent of the browser. Document assumptions, cover boundary cases and label invented results. Preserve released behavior with regression tests.
- Run the README checks before review. Verify visible changes at narrow and wide widths. Update the documentation and [changelog](CHANGELOG.md) for user-facing changes. Report skipped checks and why.
