# Getriebe specifications

Getriebe is an experimental workflow-engine study. Its specifications describe
observable contracts and their scope. This repository does not promise BPMN
conformance, production suitability, or compatibility between study revisions.

- [MVP specification](specification/mvp.md) defines the currently agreed
  workflow and server contracts.
- [HTTP session binding](specification/http-session.md) defines login, session and
  CSRF handling for clients.
- [HTTP task assignment binding](specification/http-task-assignment.md) defines
  personal assignment and its observable error behavior.
- [Embedded React worklist](specification/react-worklist.md) defines the host
  boundary and observable component behavior.
- [HTTP administrative problem overview](specification/http-admin-problems.md)
  defines the open-problem list and its visibility boundaries.
- [MVP capability profile](specification/capabilities.md) relates those
  contracts to configurable capabilities and implementation status.
- [Verification and evidence](specification/evidence.md) states what has been
  checked and how to reproduce published evidence.
- [BPMN feature catalogue](catalogues/bpmn-features.md) relates the supported
  profile to BPMN 2.0.2.
- [Workflow pattern catalogue](catalogues/workflow-patterns.md) relates the
  profile to published workflow patterns and Getriebe-specific behavior.

The specifications are written so that different implementations can implement
the same observable contract. An implementation can expose a smaller profile
or a different, explicitly identified capability. Its release, configuration
and evidence determine what it actually supports.

## Documentation website

Use the Node.js version in `.node-version` and the pnpm version pinned in
`package.json`. Keep a clean checkout of `getriebe-ts` on `main` next to this
repository and install dependencies in both workspaces.

```sh
pnpm --dir ../getriebe-ts install --frozen-lockfile
pnpm install --frozen-lockfile
pnpm dev
```

Open <http://127.0.0.1:4321/>. Edit explanatory pages in `src/content/docs/`.
The site reads `specification/` and `catalogues/` directly. Keep links between
those files relative so they also work when you read the Markdown in Git.

The brand marks and wordmarks in `public/brand/` are SVGs for light, dark,
black, and white applications. The site header uses the light and dark
wordmarks from `src/assets/brand/`; keep those copies in sync with `public/brand/`
when changing them. The wordmarks use paths rather than a font.
`public/favicon.svg` is the compact mark on a dark background for browser tabs.

```sh
pnpm check
pnpm preview
```

`pnpm check` type-checks the site, tests the pattern state transitions, builds
it into `dist/`, and checks local
links and fragments in the rendered HTML. External links are checked during
editorial review. The production preview includes the Pagefind search index.
Run `pnpm build` to produce the static files on their own.

### Build the API reference

`pnpm dev`, `pnpm build`, and `pnpm check` generate the HTTP and TypeScript
library reference before starting Astro. The generator builds `getriebe-ts`
and reads its package declarations and Effect server OpenAPI export from the
same `main` checkout. The pages display that commit, and the generated files
are included in the static site build.
The full HTTP reference at `/reference/server/openapi/` uses a pinned Redoc
build bundled by Astro. It reads the same OpenAPI file the site offers for
download and works on a static host.

GitHub Actions checks out GitHub's `getriebe-ts/main` at the start of each
Docs build. Local commands use the adjacent checkout. Set
`GETRIEBE_ENGINE_SOURCE` to use a different local checkout of `main`.
To refresh just the reference locally, run:

```sh
pnpm generate:reference
```

### Check a documentation release

Use the same TypeScript checkout and toolchain as for the reference build.
Install `curl` and `jq` for the HTTP guide.

```sh
pnpm check:release
```

The command generates the reference, checks the documented verification
commands and runs the quickstart, tutorial fixtures, and embedded and HTTP
integration examples against the same checkout.
It also verifies the combined order example, the 9,500 and 10,000 review
rounds, and their recorded decisions. The same command type-checks and runs
the Node embedding example and uses an isolated Effect server to check
the JavaScript BPMN example with opt-in, both vote outcomes and invalid output.
It uses an in-memory example server and a separate temporary SQLite database
to exercise the deadline tutorial across a restart with a controlled clock.
The servers listen on ephemeral loopback ports. Use `pnpm check` for the
website build and static checks.

See [publishing the documentation](docs/publishing.md) for CI, hosting,
and release checks.
