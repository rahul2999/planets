# Publishing the prototype

The [Pages workflow](../.github/workflows/pages.yml) is manual and restricted to main. There are no push or pull request checks. Run the [local checks](../README.md) and [browser tests](../tests/README.md) before merging.

1. Confirm the intended revision is on main. Check the generated bundle for private data, sample labels and relative asset paths.
2. Run `gh workflow run pages.yml --ref main`. The build installs the locked dependencies, prepares public static files with `npm run datasets` and packages only `dist/`. The deploy job alone has permission to publish.
3. Check the run and verify the published project URL on mobile and desktop. Check chart selection, the saved library and asset paths. Use fictional details.
4. If recovery is necessary, revert the change through a pull request and publish the corrected main.

Each deployment replaces the public static files. Never include local exports, profiles or test output.
