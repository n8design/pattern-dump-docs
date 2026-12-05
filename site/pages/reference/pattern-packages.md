---
title: Pattern packages
description: Share a design system as an npm package with Pattern Dump: the patternDump field in package.json, package order, overrides, and a package of your own.
layout: doc
---

```json
"patternDump": {
  "patterns": "src/patterns",
  "styles": {
    "dir": "src/styles",
    "documentBase": [
      "base"
    ]
  },
  "themes": {
    "dir": "themes",
    "default": "light",
    "switch": "attribute"
  },
  "scripts": "src/scripts",
  "assets": [
    "assets"
  ]
}
```

A pattern package is an npm package with a `patternDump` field in its `package.json`: a style guide another project uses. The field says where its patterns, styles, themes, scripts and assets are, as the one above, which `pd init` writes into every design system it makes. A project names the packages it uses in `packages` in its config, installs them with npm, and renders their components beside its own.

## Using a package

```ts
export default defineConfig({
  packages: ["@acme/styleguide"],
});
```

`packages`
: A list of package names, or of `{ name, exclude?, styles? }`. Anything else: `"packages" must be a list of package names or { name, exclude, styles } objects`.

`exclude`
: Globs, relative to the package's patterns folder, of templates to leave out, on top of the package's own `exclude`.

`styles: false`
: Leaves out the package's styles, its `documentBase` included. Its templates, data, themes, scripts and assets stay.

A package is found at `node_modules/<name>/package.json`, looking from the project's root upward, so a hoisted install works. Its `peerDependencies` that have a `patternDump` field are used too, helpers included, and theirs, at any depth; a peer that isn't installed, or has no field, is skipped without a word. Each package is used once, even when it is named and a peer, and its options apply however it is reached.

A package that isn't installed
: Stops startup: `pattern package "<name>" is not installed. Run: npm install --save-dev <name>`.

A package without the field
: Stops startup: `"<name>" has no "patternDump" field in its package.json, so Pattern Dump cannot tell where its patterns, styles and themes are. See https://pattern-dump.design/reference/pattern-packages/ for the field.`, which links to this page.

### At startup

`pd dev` prints a line per package, `[components] pattern package <name>@<version>`, with ` (peer)` for a peer, and `: an installed copy, not watched` or `: linked, nothing in it to watch` where that applies; the version defaults to `0.0.0`. A package is used from its real folder, links resolved, and counts as linked when that folder isn't inside a `node_modules`. A linked package is watched like the project's own files; an installed copy is not. Installing, updating or adding a package needs a restart of `pd dev`.

## A package you edit

When the design system is a repository of its own that you change while you build the site, keep it in a folder of the project and link it, rather than install a copy. A git submodule consumed through a relative `file:` dependency is the setup this is made for:

```sh
git submodule add https://github.com/acme/styleguide.git vendor/styleguide
npm install --save-dev ./vendor/styleguide
```

npm writes `"@acme/styleguide": "file:vendor/styleguide"` into `package.json` and links the folder into `node_modules`. The submodule's commit pins the version, and `git submodule update --remote` moves it. Name the package in the config as any other:

```ts
export default defineConfig({
  packages: ["@acme/styleguide"],
});
```

`pd dev` uses a linked package from its real folder, `vendor/styleguide`, and watches it like the project's own files. An edit there, or through `node_modules/@acme/styleguide`, which is the same file, reloads the open previews and site pages. A workspace package in a monorepo is linked the same way. If the package's helpers are TypeScript, run its watch build beside `pd dev` (see [Helpers ship compiled](#helpers-ship-compiled)).

### Symbolic links

A package is found through `node_modules` as before, so a `file:` dependency outside the project and a package in a folder of the project both work.

Inside the folders Pattern Dump reads, a symbolic link is followed when it leads to a place inside the project, or inside the package whose folder it is in. That holds for the pages, the patterns, the stylesheets, the themes, the assets that `pd build` copies, and the files `pd dev` watches. Any other link is left out and named, and `pd dev` doesn't watch where it leads:

```txt
<path> is a link to <target>, outside the project: Pattern Dump reads only files inside the project, so it is left out; copy the file in, or remove the link
```

In the pages folder it is a problem of the page; elsewhere a warning, labelled `[components]` or `[sass]`, and in the summary of `pd build` for an asset. An asset's message names its asset folder in place of the project, and says to add the folder the link leads into to `assets.dir` instead. `pd build` copies an asset link it follows as the file it points to, so no file of a build is a link.

## The `patternDump` field

Every field is optional. Paths are relative to the package's folder, except `styles.entry`, relative to `styles.dir`, the `exclude` globs, relative to `patterns`, and `styles.documentBase`, relative to `styles.dir`.

`patterns`
: The patterns folder.

`data`
: The global data folder.

`helpers`
: The helpers: compiled JavaScript. A `.ts` file stops startup, `pattern package "<name>": its helpers are TypeScript (<path>), which Node does not load from an installed package. Ship compiled helpers: …`, and so does a folder with TypeScript and no `.js`; with both, the `.js` loads and a warning names the TypeScript it skipped.

`assets`
: A list of asset folders.

`styles`
: `{ dir, entry?, documentBase? }`: the styles folder, the files to compile (else every `.scss` under `dir` that isn't a partial), and the base layer's files.

`themes`
: `{ dir, default?, switch? }`: the themes folder, the default theme and the switch mode.

`scripts`, `globalScripts`
: The scripts folder, and the scripts every preview loads.

`exclude`
: Globs of the package's own templates to leave out.

Pattern Dump checks the field as it checks the config, and names the package in each message as `pattern package "<name>"`:

A field of the wrong type
: An error that stops `pd`: `pattern package "<name>": "<field>" must be <what it takes>, not <value>`, such as `a list of strings`.

A required field left out
: An error: `pattern package "<name>": "<field>" is required in "<object>"`, such as `dir` in `styles` or `themes`.

A field that isn't an object of folders
: An error: `pattern package "<name>": "patternDump" must be an object of the package's folders, such as { "patterns": "patterns" }`.

A field Pattern Dump doesn't know
: A warning, never an error, so a package written for a later 1.x still loads: `pattern package "<name>": "<field>" is not a field Pattern Dump reads, so it is ignored`, with `: did you mean "<name>"?` when one is close.

## How sources combine

The project comes first, then the packages, in the order the config names them, each followed directly by its peers, depth first.

Components
: The same handle in the project and a package: the project's wins. Between two packages, the earlier one's. Both are logged, `[components] <id> overrides <package>'s component of the same handle ("<handle>")`. Two components with one handle in the same source are a collision. "Hide packages" in the Nav Rail hides the packages' components from the tree and the galleries; they stay usable, and reachable by address. The control shows only when the tree has package components.

Classes
: A class belongs to the first stylesheet that defines it, the project's first. The base layer is written packages first, so the project's own base rules come last and win.

Global data and helpers
: Packages first, in package order, the project last: later data merges deeply over earlier, and a later helper of the same name replaces an earlier one.

Scripts
: Looked up in the project's scripts folder first, then the packages'. `globalScripts` lists the packages' first.

Assets
: A package's asset folders are served under `/assets/<folder name>/`. A project folder, or an earlier package's, of the same name hides it.

Themes
: Theme folders are the project's first, then each package's, in package order, and a theme name found first hides a later one. See [Themes](/reference/themes/#configuration).

## A package of your own

A design system that `pd init` makes is a pattern package from the start: its `package.json` gets a `patternDump` field naming the same folders as its config. A project whose own root `package.json` has the field takes from it every folder its config leaves out:

| Field | Config key |
|---|---|
| `patterns` | `patternsDir` |
| `data` | `dataDir` |
| `helpers` | `helpers` |
| `scripts` | `scriptsDir` |
| `globalScripts` | `globalScripts` |
| `exclude` | `exclude` |
| `assets` | `assets.dir` |
| `styles.dir`, `styles.entry` | `styles.dir`, `styles.entry` |
| `styles.documentBase` | `documentBase` |
| `themes.dir`, `themes.default`, `themes.switch` | the same under `themes` |

The field is merged before the config is validated and before the folders' defaults, so a folder it names is never mistaken for a default. A root `package.json` that is missing, isn't valid JSON or has no field leaves the config as it is.

A key set in both must have the same value. Paths are compared normalised, so `./patterns` is `patterns`, and one path equals a list of one; `globalScripts`, `exclude`, `themes.default` and `themes.switch` are compared as values. A difference stops with:

```txt
<config file>: the config and the project's own package manifest disagree
  - "<config key>" is <value> in <config file>, but "patternDump.<field>" is <value> in package.json: name it in one of them, or give both the same value
```

Since `themes` is merged before validation, a field with `themes.dir` but no `themes.default`, and a config without `themes.default`, fail with `missing required "themes.default"`.

A site on a style guide in a folder of its own, made with `pd init --styleguide`, uses it as a package: [A site on a style guide](/guide/a-site-on-a-style-guide/) shows the setup.

### Publishing it

The folders the `patternDump` field names have to be in the package: list them in the `files` field of its `package.json`, or the installed copy lacks them.

An asset folder is served under its own name, and a project's folder of the same name hides a package's. Give a package's asset folder a name of its own, such as the package's (`assets/acme-design-system/`), and reference its files by that path.

### Helpers ship compiled

Node doesn't load TypeScript from a package installed in `node_modules`, so a package's helpers are JavaScript. Write them in TypeScript if you like, then publish the `.js` built from them and name it in `helpers`. One esbuild command bundles a helper module, and what it imports, into one file:

```json
{
  "scripts": {
    "build": "esbuild helpers/index.ts --bundle --platform=node --format=esm --outfile=dist/helpers.js",
    "watch:helpers": "esbuild helpers/index.ts --bundle --platform=node --format=esm --outfile=dist/helpers.js --watch",
    "prepack": "npm run build"
  }
}
```

Leave `dist/` out of version control, and build it before the package is packed: the `prepack` script does that on `npm pack` and `npm publish`.

To work on a package's helpers next to a site, run two processes: `npm run watch:helpers` in the package rebuilds the file on every save, and `pd dev` in the site reloads the rebuilt helper in place. A change to a file that a helper imports isn't reloaded, since Node keeps a module once imported: `pd dev` says `<file> changed: restart pd dev to load it (a helper's own imports are not reloaded)`. A bundled helper, one file as above, imports none.
