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
`package.json`.

```sh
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

### Regenerate the API reference

`reference-source.json` identifies the matching TypeScript and Modeler
source revisions. The reference generator reads the declarations
from the TypeScript workspace and calls the Effect server's OpenAPI
export. The website builds from the checked-in generated files.
The full HTTP reference at `/reference/server/openapi/` uses a pinned Redoc
build bundled by Astro. It reads the same OpenAPI file the site offers for
download and works on a static host.

Use the Node.js version of the TypeScript source distribution to regenerate
the reference. Check out the pinned revisions and build the TypeScript workspace using their README instructions. Then run from this project:

```sh
node scripts/generate-reference.ts "$ENGINE_SOURCE"
node scripts/generate-reference.ts "$ENGINE_SOURCE" --check
```

Use the path to the built, clean `ENGINE_SOURCE` checkout. When that source revision changes, update the pin, regenerate
the output and review the resulting reference changes with the implementation.

Check that the Verification page lists commands available at the pinned
engine revision with:

```sh
node scripts/check-verification.ts "$ENGINE_SOURCE"
```

### Check a documentation release

With the pinned TypeScript and Modeler source checkouts available, build
the TypeScript workspace and use the documented engine Node.js version
for the source and example check below. Install `curl` and `jq` for the
HTTP guide.

```sh
node scripts/check-release.ts "$ENGINE_SOURCE" "$MODELER_SOURCE"
```

The command checks revision pins, regenerates the reference in memory,
checks the documented verification commands, and runs the quickstart,
the tutorial fixtures, and the embedded and HTTP integration examples.
It also verifies the combined order example, the 9,500 and 10,000 review
rounds, and their recorded decisions. The same command type-checks and runs
the Node embedding example and uses an isolated Effect server to check
the JavaScript BPMN example with opt-in, both vote outcomes and invalid output.
It uses an in-memory example server and a separate temporary SQLite database
to exercise the deadline tutorial across a restart with a controlled clock.
Both servers listen on ephemeral loopback ports. Use `pnpm check` separately with the
website's pinned Node.js version for the website build and static checks.

See [publishing the documentation](docs/publishing.md) for CI, hosting,
and release checks.
