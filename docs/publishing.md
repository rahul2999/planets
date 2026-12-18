# Publishing on GitHub Pages

The [CI workflow](../.github/workflows/ci.yml) runs checks on pull requests and changes to main. The separate [Pages workflow](../.github/workflows/pages.yml) requires a manual run on main. A push alone does not publish the site.

1. Run the checks in the [README](../README.md) and inspect the generated site. Confirm the license, copyright, chart labels and absence of private files.
2. After the owner approves publication and the reviewed revision is on GitHub, select **GitHub Actions** as the source in **Settings → Pages**.
3. Confirm the intended commit is still the tip of main. Select **Actions → Pages → Run workflow** on main. The job repeats the checks and uploads only the generated site directory.
4. Open the deployment URL. Test the wheel, list, guide and theme. Verify that assets resolve from the project path. Record the deployed revision.

To recover from a regression, prepare a reviewed revert through a pull request. After approval, run Pages again on the corrected main branch.
