# Publish the documentation

## Static hosting

Use Cloudflare Pages with the Git integration. The free plan accommodates the
site's static assets and build frequency, and a Pages project serves them at
the root of its own hostname. It supports a custom subdomain later. GitHub
Pages would also host the static files, but its default project URL uses a
repository path prefix. A runtime deployment adds an application lifecycle
that this documentation does not need.

[Cloudflare Pages limits](https://developers.cloudflare.com/pages/platform/limits/)
and [GitHub Pages limits](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits).

## Before enabling production

Complete a local release check with the matching engine, UI, and Modeler
source revisions. Run the production preview and walk through Getting Started,
the complete Modeling tutorial, and both integration guides. Inspect the
generated reference and linked verification evidence. Update the release
source references when the matching distributions are publicly reachable.

The `Documentation / Build and check` job checks every pull request and
push to `main`. Configure the repository's merge policy to require that
check before merging. A successful run retains the static site as an
artifact named for its commit.

## Pages settings after release approval

Connect the documentation repository to a new Cloudflare Pages project
using the approved account. Use `main` as the production branch and
disable automatic preview deployments. The local production preview is
the review path for changes before merge.

| Build setting | Value |
| --- | --- |
| Build image | v3 |
| Repository root | `.` |
| Install and build command | `pnpm install --frozen-lockfile && pnpm check` |
| Output directory | `dist` |
| `NODE_VERSION` | The version in `.node-version` |
| `PNPM_VERSION` | The version in `package.json` |
| `SKIP_DEPENDENCY_INSTALL` | `1` |
| `DOCS_SITE` | The approved HTTPS origin for production |

The build writes the search index and validates links against the files
it will serve. `DOCS_SITE` supplies the production canonical origin and
enables a sitemap. Set it to the Pages hostname or the approved custom
subdomain. See the [Pages Git integration](https://developers.cloudflare.com/pages/configuration/git-integration/),
[build image](https://developers.cloudflare.com/pages/configuration/build-image/),
and [domain setup](https://developers.cloudflare.com/pages/configuration/custom-domains/).

## Verify production and recover

After an approved change reaches `main`, inspect the Pages check and the
production deployment's commit. Open the homepage, try a search that
returns a specification page, and download the OpenAPI document. Record the
commit, deployment identifier, and canonical origin.

If a build or deploy fails, inspect its check and confirm which successful
commit continues to serve production. If a successfully published change is
faulty, restore the previous successful production deployment and correct
the source before publishing again. Keep the rejected deployment's check
and the restored deployment's identifier with the release record.
[Cloudflare Pages rollbacks](https://developers.cloudflare.com/pages/configuration/rollbacks/).
