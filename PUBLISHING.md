# Publishing style-kit to npm

Not published yet. `package.json` still has `"private": true`, so nothing can go out by accident.

## Two things ship separately

- **The registry** (styles, components) is what `npx shadcn@latest add @style-kit/…` installs from. It's the docs site's `/r/` folder, so it goes live when the site is deployed to styles.bernardyamoah.com. It doesn't need npm.
- **The npm package** is the `style-kit` command: `new` (the Vite + Preact starter), `init`, `add`, `pencil`, `design`. Publishing it makes `npx style-kit init` work for anyone, without `npm link`.

## Decide first

1. **The name.** Both are free on npm (checked 4 Nov 2026):
   - `style-kit`: unscoped, so it's `npx style-kit init`. Short; the one people would type.
   - `@bernardyamoah/style-kit`: scoped to you; `npx @bernardyamoah/style-kit init`. Scoped packages are private by default, so they need `--access public` (already set in `publishConfig`).
2. **A licence.** There's none yet. MIT matches everything the kit builds on. Add a `LICENSE` file and `"license": "MIT"`. The shadcn-derived files keep shadcn's notice (`registry/ui/LICENSE-shadcn.md`).
3. **A public GitHub repo**, if you want provenance (below). Publishing works without one.

## The first publish (from this machine)

npm's trusted publishing is set up per package, so the first version goes out by hand:

```bash
npm login                      # opens the browser; your npm account needs 2FA on
cd style-kit
# in package.json: set "name", add "license", delete "private": true
npm pack --dry-run             # check the file list: about 110 files, ~245 kB
npm publish                    # runs prepublishOnly first: build + tests
```

npm asks for a one-time code (2FA) on publish. Then check https://www.npmjs.com/package/style-kit.

## After that: publish from GitHub, no tokens

npm's recommended way is **trusted publishing**: GitHub Actions proves who it is with OIDC, so there are no long-lived tokens to leak, and npm adds **provenance** (a signed link from the package to the commit that built it) automatically when the repo and package are public.

1. On npmjs.com, open the package's Settings, then Trusted Publisher, then GitHub Actions: your user, the repo, and the workflow file name (`publish.yml`). Allow `npm publish`. A new connection must be used within 2 days or it expires.
2. Add `.github/workflows/publish.yml` to the repo:

   ```yaml
   name: Publish
   on:
     release:
       types: [published]
   permissions:
     contents: read
     id-token: write # lets npm verify this workflow
   jobs:
     publish:
       runs-on: ubuntu-latest
       steps:
         - uses: actions/checkout@v6
         - uses: actions/setup-node@v6
           with:
             node-version: '24' # npm 11.5.1+ is needed for trusted publishing
             registry-url: 'https://registry.npmjs.org'
         - run: npm ci
         - run: npm publish # build and tests run in prepublishOnly
   ```

3. Then on npmjs.com: Settings, Publishing access, "Require two-factor authentication and disallow tokens". Trusted publishing keeps working.

To release: bump `version` in `package.json` (`npm version patch|minor|major`), push, and publish a GitHub release.

## Before every release

```bash
npm run build && npm test          # tokens, registry, contrast, motion lint, CLI paths
cd site && npm run check           # every page × style × mode: axe, 30 behaviour tests
```

The install matrix (shadcn CLI into Vite and Next.js; `style-kit new`, `new --next` and `init`, each with all 59 components, typechecked and built) needs the network and a local registry server, so it isn't in `npm test` yet.

Sources: [npm trusted publishing](https://docs.npmjs.com/trusted-publishers), [publishing scoped public packages](https://docs.npmjs.com/creating-and-publishing-scoped-public-packages).
