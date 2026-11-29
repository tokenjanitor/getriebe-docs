# Publish the documentation

The documentation will be published as a GitHub Pages project site at
`https://tokenjanitor.github.io/getriebe/`. GitHub uses the repository name
`getriebe` as the project path. [GitHub Pages site types](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages).

## Check the production build locally

Use the Node.js and pnpm versions pinned by the repository.

```sh
pnpm install --frozen-lockfile
DOCS_SITE=https://tokenjanitor.github.io DOCS_BASE=/getriebe pnpm check
DOCS_SITE=https://tokenjanitor.github.io DOCS_BASE=/getriebe pnpm preview
```

Open `http://127.0.0.1:4321/getriebe/`. Check a direct link, search for a
specification page, and follow a BPMN or OpenAPI download. The build writes
the search index and sitemap and checks links and anchors under the project
path. For local development at the root URL, leave `DOCS_SITE` and
`DOCS_BASE` unset.

Complete the local release check with the matching engine, UI and Modeler
source revisions and walk through Getting Started, the complete Modeling
tutorial and both integration guides. Update the release links once the
matching distributions are publicly reachable.

## Enable publication after release approval

1. Rename the documentation repository to `tokenjanitor/getriebe`. Update
   existing checkout remotes to use its new address and make the repository
   public as part of the release.
2. In **Settings → Pages**, select **GitHub Actions** as the publishing source.
   Use the `github-pages` environment with `main` as its deployment branch.
3. Require the `Build and check` job before merging into `main`. Set the
   repository variable `DOCS_PUBLISH` to `true` when publication is approved.
4. Run the **Documentation** workflow on `main` for the first release.
   Subsequent pushes to `main` publish after the checks succeed.

The workflow uses the Pages artifact from the same run as the checks.
The deployment job receives the Pages permissions and GitHub's identity
token. [Publishing source](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)
and [custom Pages workflows](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages).

## Verify production and recover

Record the published commit, deployment status and URL. From the public
site, follow a navigation link, open a search result, and download the
OpenAPI document. Confirm that those URLs use `/getriebe/`.

A failed build leaves the deployment job skipped. Use the GitHub Actions
run to diagnose the failure and confirm the previous successful version at
the public URL. For a faulty published change, revert its source commit and
let the workflow publish the corrected version. Unset `DOCS_PUBLISH` to
pause new deployments while investigating.
