# Contributing to Planets

Read the [design](docs/design.md) and [test guide](tests/README.md). Start a focused branch from current main. Keep the browser app self-contained and use synthetic examples that anyone can reproduce.

1. Describe the behavior you want to change. For a bug, include the browser, steps, expected result and actual result.
2. Add a small regression test. For chart math, specify the units, conventions and expected values.
3. Run the [local checks](README.md) and inspect the packaged preview. Record any manual checks.
4. Update the [changelog](CHANGELOG.md) and relevant guides. Inspect the diff and new files for personal data or machine-specific details.
5. Open a pull request against main with a concise title, changes, checks and limitations. Report local test results, resolve review threads and squash merge when ready. The prototype has no CI or required reviewer. Pages publishing is a separate manual step.

Coding agents must follow [AGENTS.md](AGENTS.md). Report sensitive issues through the [security policy](SECURITY.md).
