---
title: Configuration
description: Every key of the Pattern Dump configuration, pattern-dump.config.ts, with its type, its default and what it does.
layout: doc
---

```ts
import { defineConfig } from "pattern-dump";

export default defineConfig({
  outDir: "./dist",
});
```

Pattern Dump reads `pattern-dump.config.ts` at the project root, or `pattern-dump.config.json` when there is no `.ts` file. With both, the `.ts` file wins. `--config <path>` loads exactly the file it names, which may be outside the root.

If that file is missing, `pd` stops with `--config file not found: <path>`. With no config file and no `--config`, it stops with `No pattern-dump.config.ts or pattern-dump.config.json found in <root> (and no --config given)`.

A `.ts` config is bundled with esbuild, with its imports inlined, and its default export is the config.

Every folder path in the config resolves against the project root (`--root`), never against the config file's folder or the current folder, even when `--config` points outside the root.

`defineConfig()` only gives the object its type and returns it unchanged, without defaults. Pattern Dump fills in the defaults when it validates the config, after merging in the folders from the `patternDump` field of the project's `package.json`. A top-level `$schema` key is accepted, as a string, and the config's type has it too: an editor can check a JSON config against the JSON Schema it names. No part of Pattern Dump reads it.

## Problems in the config

Pattern Dump validates the config when it loads it, and lists all problems at once: first `<file>: invalid config`, then one line per problem, two spaces and `- <problem>`. `<file>` is the config file, and in the problem lines `<path>` is the key's full path, such as `styles.dir`. The command line prints a config problem without a stack trace; with `PD_DEBUG=1` set, it prints the stack too.

A config that can't be read stops with one line that names the file:

A JSON config that isn't valid JSON
: `<file>: not valid JSON (<reason>)`.

A TypeScript config that can't be bundled or imported
: `<file> could not be loaded: <reason>`, with the place in the file when the bundler names one. When the config can't find `pattern-dump`, the line ends `: Pattern Dump isn't installed where the config can see it; run npm install in the project`.

A missing required key
: `missing required "<path>"`.
: When an unknown key is a likely typo of it: `missing required "<path>" (found "<typo>": did you mean "<path>"?)`.

An unknown key, at any depth
: `unknown key "<path>"`.
: Free-form objects such as `site.globals` are not checked for unknown keys.
: When a known key is within 2 edits, or 3 when the first three letters match, it ends with `: did you mean "<path>"?`. Both are counted without regard to case.

A wrong type
: `"<path>" must be a string`, `"<path>" must be true or false`, `"<path>" must be a list of strings`, `"<path>" must be a string or a list of strings` or `"<path>" must be an object`.

A config that is not an object
: ``the config must be an object (a .ts config must `export default defineConfig({ … })`)``.

## Required

`outDir`
: A string. The only required top-level key.
: The folder `pd build` writes the workbench to when neither `--out` nor `build.outDir` is given. It stays required with `build.workbench: false`, and `pd init --styleguide` writes `outDir: "./dist"`, with a comment that nothing is written there.

## Source folders

```ts
export default defineConfig({
  sourceDir: "./src",
  patternsDir: "./src/patterns",
});
```

None of these folders has to exist. The snippets on this page show the defaults.

`sourceDir`
: A string. Default `./src`.
: Its trailing slashes are dropped in the defaults of `patternsDir` and `styles.dir`.

`patternsDir`
: A string. Default `<sourceDir>/patterns`.

### Style settings

```ts
export default defineConfig({
  styles: {
    dir: "./src/styles",
    strategy: "parallel",
  },
});
```

An object. Default `{ strategy: "parallel", dir: "<sourceDir>/styles" }`.

`styles.dir`
: A string, required whenever a `styles` object is given.
: The folder whose `.scss` files are compiled.

`styles.strategy`
: `"parallel"`, the only value accepted.
: `"co-located"` is refused: `"styles.strategy": "co-located" is not supported yet: use "parallel", or leave it out`.

`styles.entry`
: A string or a list, relative to `styles.dir`. No default.
: Only these files are compiled. Without it, every `.scss` under `styles.dir` not starting with `_` is compiled.

`styles.allowProperties`
: A list of strings: names, or a prefix ending in `*` (`"--dialog-*"`). Default `[]`.
: Custom properties a component may read without a fallback that no stylesheet or theme declares: ones a script sets, or the site that uses the design system. Any other is a [`PROPERTY_UNDECLARED`](/reference/diagnostics/#kinds) warning on the component and in `pd audit`. Kiosk (component pages) lists these under "Adjust with". `site.checks.allowProperties` is the same for the site's own pages.

`styles.tokens`
: A path from the project's root, or `false`. Default: `design.tokens.json` in `styles.dir`, when it exists.
: The DTCG file that describes the design tokens: when to use each, its type and whether it is deprecated. `false` reads none. [Design tokens](/reference/design-tokens/#the-dtcg-file) has the file's format and its findings.
: Any other value: `"styles.tokens" must be a path to the DTCG file, such as "src/styles/design.tokens.json", or false for none`.

## Base layer

`documentBase`
: A list of paths relative to `styles.dir`. `"."` is the whole tree.
: Turns on the base layer, `/_pd/base.css`, which is linked first in every preview. It is linked when the project's list is not empty, or when a package used with its styles declares a non-empty `styles.documentBase`. A base layer with no rules is neither linked nor written, so a site whose base comes from a skin package has no `/_pd/base.css` of its own.
: An entry that matches no file warns at startup: `[sass] documentBase "<entry>" matches no stylesheet in <dir>`. For a package's entry the warning ends with ` (<package>)`.
: Base-layer rules that no component owns and the list doesn't name are summed up in one line at startup. `BASE-LAYER.generated.md` in the scratch folder lists each file that has such rules, with the number of them, most first. It is rewritten at every start.

Each source has a base layer of its own: the project's at `/_pd/base.css`, and a pattern package's at `/_pd/base/<package name>.css`. A document links only the ones it needs, in cascade order: packages first and the project last, except that a site page links the skin's last.

An example, a component's preview
: The base layer of the component's source, of the sources of what it includes, and of every source whose base layer declares a custom property its stylesheets read. A source with no components, such as a package of tokens and resets, is linked in every example. The site skin's base layer, of the source of the site's `page` layout, never is, unless the component is the skin's own.

A site page
: The base layer of the skin, last, and of every source whose components the page renders: its layout and what that includes, the components it places, and the owners of the classes its markup uses. With them come the sources whose base layer declares a custom property those components read, unless the skin's base layer declares it too. So a design system's base layer reaches only a page that shows one of its components.

A page of Kiosk (component pages)
: Only the sources its layout and the components it places come from, so the design system's base layer never reaches it. Its examples link their own, as every example does.

## Themes

`themes`
: An object. `themes.default` is required in a `themes` object. `themes.dir`, `themes.switch`, `themes.order` and `themes.swatch` are optional.

`themes.dir`
: A string.
: Theme folders are the project's `themes.dir` first, then each package's `themes.dir`, in package order. A theme name found first hides a later one of the same name.

`themes.default`
: A string.
: The theme previews start with. With no `themes` object, the default is the `default` of the first package, in package order, that has `themes`.
: A default that matches no theme warns: `[sass] themes.default "<name>" matches no theme; available: <a, b>`. With no theme folder at all: `[sass] themes.default "<name>" matches no theme; no theme folder is configured or provided by a package`.

`themes.switch`
: `"attribute"` or `"stylesheet"`.
: The project's `themes.switch` wins over a pattern package's. Without it, the switch is `"stylesheet"` when any package with themes says so, else `"attribute"`. When a package asks for another switch than the project's, `pd dev` writes a note at start, one per package: `[sass] themes.switch is "<switch>", and the pattern package <package> asks for "<value>": the project's setting is used`.
: `"attribute"` links every theme stylesheet. With `"attribute"`, the theme picker sets `data-theme` on the preview's `<body>`. `"stylesheet"` links only the active theme, as `<link data-pd-theme="<name>">`. With `"stylesheet"`, the theme picker changes that link's `href`.
: Any other value: `"themes.switch" must be "attribute" or "stylesheet"`.

`themes.order`
: A list of strings. No default.
: The order of the theme picker: the themes it names come first, in its order, and the rest follow sorted by name, with numbers by their value (`teal2` before `teal10`). Without it, every theme is sorted by name. [Themes](/reference/themes/#the-theme-picker) has the picker.
: A name no theme has is left out, and the rest of the order still holds: `[sass] themes.order names "<name>", and no theme has that name: it is left out of the order`, a warning at start.
: Any other value: `"themes.order" must be a list of strings`.

`themes.swatch.slots`
: A list of strings. Default `["--bodyBackground", "--themePrimary", "--accent"]`. `slots` is required in a `themes.swatch` object.
: Applies to the project's own themes.
: At startup a package's themes use the default slots, whatever the config says. When a theme file of a linked package changes while `pd dev` runs, its swatches are read again with the project's slots.

## Assets

`assets.strategy`
: `"central"`, the only value accepted.
: `"component-relative"` is refused as not supported yet.

`assets.dir`
: A string or a list.
: `/assets/<folder name>/<rest>` is served from the root with that folder name, also with one root. Any other `/assets/<path>` is looked up in the first root. Asset roots are the project's, in the order of `assets.dir`, then each package's `assets`, in package order. `../…/<root name>/` at any depth, and `/<root name>/` at the start of a URL, are rewritten to `/assets/<root name>/`. The rewrite applies in markup, in component and base-layer CSS, and in theme CSS. A root named `assets` is not rewritten for root-absolute references. Of two roots with the same folder name, the first wins.
: `pd dev` then warns: `[images] assets: <root> is hidden by <by>, which has the same folder name; its files are not served`.
: `pd build` leaves the hidden root out.

`assets.css`
: A list.
: An entry containing `://` is linked as written. Any other entry is linked as `/assets/<entry>`. Linked after the base layer, before themes and component CSS.

`assets`
: An object.
: Accepts only `strategy`, `dir`, `css` and `symbols`.

`assets.symbols.currentColor`
: A colour token's name. Default `--color-text`.
: The colour token that `currentColor` becomes in a symbol image's standalone file. `assets.symbols` accepts only `currentColor`.
: The name is `--color-` followed by letters, digits, `_` or `-`. Any other value: `"assets.symbols.currentColor" must be a colour token's name, such as "--color-text"`.
: Whether the base layer declares the token is checked only when a standalone file of a symbol that uses `currentColor` is made: by `pd build`, or by `pd dev` when its `/_pd/symbols/<stem>.svg` route is asked for one, which then answers 500 naming the token. `<stem>` is the symbol's file name without `.svg`.

## Images

A raster image in an image slot is written as WebP variants. A raster image in a page's markdown is written as WebP variants only when its path starts with `/assets/`. `/assets/` covers every asset folder: the project's, in the order of `assets.dir`, then each package's (see `assets.dir`). An image outside `/assets/` is left as the markdown writes it. When the layout declares no slot for prose images (`x-pd-prose-images`), such an image is a problem, not a variant. `images.quality` and `images.effort` set how the variants are encoded.

`images.quality`
: A whole number from 1 to 100. Default `75`.
: Any other value: `"images.quality" must be a whole number from 1 to 100 (WebP quality)`.

`images.effort`
: A whole number from 0 to 6. Default `4`.
: Any other value: `"images.effort" must be a whole number from 0 to 6 (WebP effort: 0 fastest, 6 smallest)`.

## Scripts

`scriptsDir`
: A string.
: Behaviour script folders are searched in the project first, then in each package's `scripts`. A script id resolves only as `<scriptsDir>/<id>.ts`. Scripts in sub-folders can't be named: the path is cut to its base name.

`globalScripts`
: A list of strings.
: Packages' `globalScripts` come first, then the project's, each once. They are put before each component's own `requireScript`. An entry with a full URL (`://`) is loaded as it is. Scripts load as `<script type="module">` after the markup.

## Data and helpers

`dataDir`
: A string.
: Every `*.json` in it is read in name order, dotfiles left out, and the files are deep-merged. Packages' data folders come first and the project's last, so a later value wins.
: A missing folder warns: `[components] dataDir not found: <path>`.
: The JSON reloads while `pd dev` runs.

`helpers`
: A string.
: The project's own Handlebars helpers. A helper module exports functions by name, or registrars that are given the Handlebars environment (the Pattern Lab form). Project helpers are registered after the built-in ones and after the packages' helpers, so a project helper replaces a package's helper of the same name.
: A helper named like a built-in one replaces it too, and `pd dev`, `pd build` and `pd audit` warn once per helper. The built-in stays available as `pd-<name>` ([Helpers](/reference/helpers/#a-helper-named-like-a-built-in)).

`compat`
: `"pattern-lab-handlebars"` or `"pattern-lab-mustache"`. Left out, Pattern Dump renders by its own rules.
: Renders as Pattern Lab does, for a library that moves from it. The value names the template engine the library used there: its `@pattern-lab/engine-*` dependency in `package.json`. Both values give an include only the data its caller passes, not the included component's own `.json`. Both also put the data's `bodyClass` on the `<body>` of a component preview. `"pattern-lab-mustache"` adds Mustache's name lookup: a name the current data lacks is looked up in the data around it.
: `pd audit` lists each place that relies on it. Once it lists none, remove the setting ([Command line](/reference/cli/#pattern-labs-rules)).

## Workbench

`overviews`
: True or false. Default `true`.
: `false` turns off the gallery pages of every folder.

`shell.brand`
: An object.
: Accepts only `title`, `logo`, `logoAlt` and `href`.

`shell.brand.title`
: A string. Default `"Pattern Dump"`.
: The title of the browser tab and of previews. The Nav Rail's wordmark when `shell.brand.logo` is not set.

`shell.brand.logo`
: A path, or `{ light, dark }`.
: The Nav Rail shows the logo instead of the title. A path is used as the `<img src>` exactly as written. `{ light, dark }` renders a `<picture>` with a `(prefers-color-scheme: dark)` source.
: Any other value: `"shell.brand.logo" must be a path or { light, dark }`. Another key in the object: `unknown key "shell.brand.logo.<key>"`, with `: did you mean "shell.brand.logo.<name>"?` when one is close.

`shell.brand.logoAlt`
: A string. Default: an empty `alt`.

`shell.brand.href`
: A string.
: Wraps the brand in `<a class="rail-brand-link">`.

`shell.start`
: A component id, such as `"layouts/home"`. No default.
: The component the workbench opens at its root, in `pd dev` and in the static build. The root's address is replaced by the component's, so Back leaves the workbench. Without the key, the root opens on nothing.
: An id the project doesn't have stops `pd dev` and `pd build`: `"shell.start": there is no component "<id>"`, followed by `: did you mean "<id>"?` when one is close.

`dev.clearScreen`
: True or false. Default `true`.
: `pd dev` clears the terminal once when it starts, then prints its start line. Only the visible screen is cleared: earlier output stays in the scrollback. It never clears in a pipe, with `CI` set or with `TERM=dumb`. `false` keeps what the terminal showed. `pd dev --no-clear-screen` and `--clear-screen` override the key.

`shell.inset`
: A number of rem from 0 to 8. Default `1`.
: The space around a component on the Stage, `0` for none. A full layout and a partial get none. The frame takes the page's background, so the space shows the theme's ground.
: Any other value: `"shell.inset" must be a number of rem from 0 to 8, such as 1 (0 for none)`.

## Pattern packages

`packages`
: A list of package names or `{ name, exclude?, styles? }` objects.
: Any other value: `"packages" must be a list of package names or { name, exclude, styles } objects`. Another key in an object: `unknown key "packages[<n>].<key>"`, where `<n>` is its place in the list from 0, with `: did you mean "packages[<n>].<name>"?` when one is close.
: A package is used once, also when it is named and is a peer of another. A package's `exclude` and `styles` apply however it is reached. `exclude` adds globs, relative to the package's patterns folder, to the package's own `exclude`. `styles: false` drops the package's styles, and with them its `documentBase`. With `styles: false` its templates, data, themes, scripts and assets stay.

`exclude`
: A list of strings.
: Globs, relative to `patternsDir`, of the project's own templates to leave out. `**` spans folders, `*` stays in one, `?` is one character. A folder glob also matches with a trailing `/`.

## Build

`pd build` takes `--root`, `--config`, `--out`, `--base`, `--audit`, `--no-audit`, `--browser`, `--check-workers` and `--skip-checks`.

`build`
: An object.
: Accepts only the six keys below.

`build.outDir`
: A string. Default `outDir`.
: `pd build --out` overrides it. Resolved against the root; `--out` against the folder `pd build` runs in.
: The folder is replaced as a whole, and only at the end of a build that passed every check. The build writes into a hidden folder beside it, `.<folder name>.pd-build-<process id>`, and renames that into the folder's place. The earlier folder is moved aside first and put back if the rename fails. A build that stops before that step leaves the folder as it was.
: The workbench takes its place before the site. When the site then can't take its own, the build stops with the workbench folder already replaced: `pd build: the workbench in <dir> is this build's, but the site could not take its place in <dir>: the two are out of step. The site in it is the earlier one; run pd build again.`, with the underlying error on a line of its own. The first `<dir>` is the workbench's folder, the second the site's.
: It may not contain the project: `pd build: --out <dir> would contain the project itself: choose a folder inside or beside it, like ./dist`. It may not overlap anything Pattern Dump reads: the patterns, styles, data, scripts, theme, asset and pages folders, the helpers file or folder, the site's head file, the social images folder (with `site.socialImages`) and each mounted folder (`site.mounts`): `pd build: --out <dir> overlaps <kind> <src>, which Pattern Dump reads: choose another folder`, where `<kind>` says which, such as `the data folder`.

`build.basePath`
: A string. Default `/`.
: Normalised to one leading and one trailing slash: `docs` is `/docs/`. `--base` overrides it.

`build.audit`
: True or false. Default `true`.
: `--no-audit` leaves the audit out. `--audit` puts it back in over `build.audit: false`. `--audit` and `--no-audit` together: `--audit and --no-audit cannot both be given`.

`build.skipChecks`
: A list of `"a11y"` and `"html"`.
: Any other value: `"build.skipChecks" must be a list of the checks pd build may skip: "a11y", "html"`.
: `--skip-checks` replaces it.

`build.workbench`
: True or false. Default `true`.
: `false` makes `pd build` write the site only.
: `false` without a site stops: `pd build: build.workbench is false and the project has no site, so there is nothing to build`.
: With `false`, the workbench folder is neither replaced nor written, and a file already there stays. With `false`, the workbench folder's overlap checks and the same-host base path check are skipped. With `false`, `pd build` prints `[pd build] workbench: not built (build.workbench: false); the pages link to it at <workbenchUrl>`. It has no command-line flag.

`build.graph`
: True or false. Default `true`.
: `pd build` writes the project graph into the workbench as `api/graph.json`, the same JSON as `pd graph --json`. `false` leaves it out, for a project whose structure shouldn't be published. A build with `build.workbench: false` writes none either way. `pd graph --json` prints the graph whatever the key says.
: Any other value: `"build.graph" must be true or false`.

## MCP server

```ts
export default defineConfig({
  mcp: {
    host: "mcp.localhost",
  },
});
```

`pd dev` runs an MCP server for agents on a host name of its own, at its own port ([MCP server](/reference/mcp/)).

`mcp`
: An object. Accepts only `host`. Any other value: `"mcp" must be an object`.

`mcp.host`
: A host name. Default `"mcp.localhost"`.
: The name the MCP server answers to in `pd dev`. It joins `pd dev`'s own host names.
: A name with a scheme, a port or a path: `"mcp.host" must be a host name with no scheme, port or path, such as "live.localhost"`.
: A name of the workbench's, `localhost`, `127.0.0.1` or `pd.localhost`: `"mcp.host": "<host>" is the workbench's: give the MCP server a name of its own, such as "mcp.localhost"`.
: The site's host: `"mcp.host": "<host>" is the site's host as well: give the MCP server a name of its own, such as "mcp.localhost"`.

## Site

`site`
: An object.
: `site.pagesDir` and `site.outDir` are required, both strings. Any key other than those below, such as `layouts`, is an unknown key.

The keys `site` accepts:

- `pagesDir`
- `outDir`
- `host`
- `workbenchUrl`
- `globals`
- `url`
- `lang`
- `dates`
- `index`
- `requireDescription`
- `image`
- `images`
- `head`
- `categories`
- `tags`
- `tagPages`
- `categoryPages`
- `search`
- `llms`
- `socialImages`
- `checks`
- `feeds`
- `mounts`
- `pages`
- `kiosk`
- `organization`
- `authors`

`site.pagesDir`
: A string.
: Every `.md` file in it is a page, except a name starting with `.`, which is skipped, and `404.md`, which is the 404 page. A file or folder name is lowercase letters, digits and hyphens: any other is a problem, and such a folder isn't read. A page's route is its path without `.md`, `index` dropped, slash-wrapped: `guides/setup.md` is `/guides/setup/`.

`site.outDir`
: A string.
: `pd build` writes the site there. It may not contain the project: `pd build: site.outDir <dir> would contain the project itself: choose a folder inside or beside it`. It may not overlap anything Pattern Dump reads, the same folders and files as `--out`: `pd build: site.outDir <dir> overlaps <kind> <src>, which Pattern Dump reads: choose another folder`. It may not overlap the workbench folder: `pd build: site.outDir <a> and --out <b> overlap: the site and the workbench each need a folder of their own`.

`site.pagesDir`, `patternsDir` and `site.outDir` are three separate folders, none inside another. The check compares the config before the defaults are filled in: the values the config file writes, with the project's own `package.json` `patternDump` manifest merged in. A key left out of both is not checked: with no `patternsDir`, its default `<sourceDir>/patterns` is not compared, but a `patternsDir` the manifest names is. A pair is skipped when either value is not a string. The check runs only when validation found no other problem. In the messages, `<a>` and `<b>` are the keys, `<x>` and `<y>` their values as written.

The same folder twice
: `"<a>" ("<x>") and "<b>" ("<y>") are the same folder: each needs a folder of its own`.

One folder inside another
: `"<a>" ("<x>") is inside "<b>" ("<y>"): each needs a folder of its own, outside the other`.

### Addresses

`site.host`
: A host name. Default `live.localhost`.
: The host `pd dev` serves the site on. A bare host name, with no scheme, port or path, stored lower-cased.
: Any other value: `"site.host" must be a host name with no scheme, port or path, such as "live.localhost"`.
: A name of the workbench's, `localhost`, `127.0.0.1`, `pd.localhost`, `::1` or `[::1]`: `"site.host": "<host>" is the workbench's: give the site a name of its own, such as "live.localhost"`.
: `mcp.localhost` while `mcp.host` is not set, since that is the MCP server's default: `"site.host": "mcp.localhost" is the MCP server's: give the site a name of its own, such as "live.localhost"`.
: `pd dev` serves the workbench on `pd.localhost`, `localhost` and `127.0.0.1`. Without a `site` object, all three serve the workbench and no host serves a site. A request for any other host name is refused with 403: `Forbidden: this server answers only to its own host names`.
: `pd dev` listens on `--port`, else `PD_PORT`, else port 4000. Live reload listens on `--ws-port`, else `PD_WS_PORT`, else the HTTP port plus one.

`site.workbenchUrl`
: An absolute http(s) URL, or a root-relative path.
: A URL has no query or fragment. A path has at least one segment, each of letters, digits, `.`, `_`, `~` or `-`: no `.` or `..` segment, not `//host`, and not `/` alone. Stored with exactly one trailing slash.
: Any other value: `"site.workbenchUrl" must be an absolute http(s) URL for a workbench on its own host, such as "https://workbench.example.com/", or a path for one on the site's host, such as "/workbench/"`.
: `pd build` of a project with a site requires it: `pd build: site.workbenchUrl is required to build the site: its pages link into the workbench at that address`.
: When the build writes the workbench, a workbench on the site's host (a path, or an absolute URL on the origin of `site.url`) must be built for that path. Otherwise: `pd build: site.workbenchUrl is <url>, so the workbench must be built for <path> (build.basePath or --base); it is being built for <base>`.
: Templates read it as `{{site.workbenchUrl}}`: this address in `pd build`, and the address of `pd dev`'s own workbench in `pd dev`.

`site.url`
: An absolute http(s) URL.
: No query, no fragment and no empty path segment, except doubled slashes at the very end, which are collapsed. It is stored as origin and path with one trailing slash, and its path is the site's base path. With it, pages get a canonical URL and Open Graph tags (the 404 page gets neither), and only with it does Pattern Dump write JSON-LD and `sitemap.xml`. Without it, the only search engine tag is `noindex` on a page that isn't indexed.
: Any other value: `"site.url" must be the site's absolute http(s) address, with no query or fragment, such as "https://example.com/", or "https://example.github.io/project/" for a site published under a path`.

`site.lang`
: A language tag. Default `en`.
: The `lang` of every page's `<html>`, and the language a page's dates are written in for its readers, in the style of `site.dates`. The starter's config writes `lang: "en"`.
: Any other value: `"site.lang" must be a language tag, such as "en", "de-AT" or "zh-Hant-TW"`.

### Dates

`site.dates`
: An object of `Intl.DateTimeFormat` options for a day. Default `{ dateStyle: "long" }`, which writes "November 1, 2026" in `en`.
: How a page's dates are written for its readers, in the language of `site.lang`: `page.dateText`, `page.createdText` and `page.updatedText`, an entry's `dateText` and `updatedText`, and a social image's `dateText`. Pattern Dump formats each date as the day it is written, in UTC, so the time zone of the machine that builds the site never moves the day.

`site.dates` takes these options:

- `dateStyle`
- `weekday`
- `era`
- `year`
- `month`
- `day`
- `calendar`
- `numberingSystem`

A date is a day, so `site.dates` refuses the options that write a time or pick a time zone:

- `timeZone`
- `timeStyle`
- `hour`
- `minute`
- `second`
- `dayPeriod`
- `fractionalSecondDigits`
- `hour12`
- `hourCycle`
- `timeZoneName`

In the messages, `<option>` is the option as the config writes it.

Not an object
: `"site.dates" must be an object of Intl.DateTimeFormat options for a day, such as { dateStyle: "long" }`.

An option for a time
: `"site.dates.<option>": a page's date is a day, so site.dates takes no time: leave it out`.

`timeZone`
: `"site.dates.timeZone": a page's date is a day, so site.dates takes no time zone (the day is written as it is, wherever the site is built): leave it out`.

Any other unknown option
: `unknown key "site.dates.<option>": site.dates takes dateStyle, weekday, era, year, month, day, calendar, numberingSystem`, with `: did you mean "site.dates.<name>"?` at the end when one is close.

`dateStyle` with parts
: `"site.dates": dateStyle is a whole style, so it can't be set with <parts>: use dateStyle alone, or the parts alone, such as { day: "numeric", month: "long", year: "numeric" }`. `<parts>` names the parts set beside it: `weekday`, `era`, `year`, `month` or `day`.

A value `Intl.DateTimeFormat` refuses
: `"site.dates": <error>`, where `<error>` is the message of `Intl.DateTimeFormat`. This check runs only when the ones above found no problem in `site.dates`.

### Search engines and link previews

`site.index`
: True or false. Default `true`.
: `false` gives every page `noindex`. `false` leaves out `sitemap.xml` and `llms.txt`.

`site.requireDescription`
: True or false. Default `false`.
: `true` stops `pd build` on a page search engines see that has no description of its own, neither `description` nor `seo.description`, so that its meta description is the site's, `site.globals.description`. The message is the page's warning with ` (site.requireDescription)` after it. With `false`, each such page is a warning. `pd dev` notes such a page either way, so a page you are still writing shows. [Search and SEO](/reference/search-and-seo/#head-tags) has the warning and the pages it applies to.

`site.image`
: A path in the assets.
: The link-preview image of every page that names none. Must match `/assets/<file>`, with at least two characters after `/assets/`, no query or fragment, and not ending in `/`.
: Any other value: `"site.image" must be a path to a file in the assets, such as "/assets/images/share.png"`.
: The file must exist and be PNG, JPEG, GIF or WebP, read from its bytes.

`site.socialImages`
: An object, `{ component }`. Off when it is left out.
: Any other value: `"site.socialImages" must be an object`.
: Each page without an `image` of its own gets a link-preview image rendered from this component of the style guide. [Social images](/reference/search-and-seo/#social-images) has the rest.

`site.socialImages.component`
: A component's id, such as `"components/social-image"`. Required in a `site.socialImages` object.
: Any other value: `"site.socialImages.component" must be a component's id, such as "components/social-image"`. Without it: `missing required "site.socialImages.component"`. Whether the component exists is checked with the site's pages.

`site.images`
: An object with `quality` and `effort`.
: Both are checked as in `images`. Merged over the project's `images`.

`site.llms`
: True or false.
: On unless `site.index` or `site.llms` is `false`. With `site.index: false`, `llms: true` doesn't turn it on. `pd build` writes `llms.txt` at the root of the site's output.

### Head

`site.head`
: A path to a Handlebars file.
: Relative to the project root, ending in `.hbs`, not absolute.
: Any other value: `"site.head" must be a Handlebars file relative to the project's root, such as "./head.hbs"`.
: Whether the file exists is checked when a page is built. Rendered into every page's head after the skin's `partials/head`, before the stylesheets.

`site.globals`
: A plain object, with any keys.
: The values every page shares. Layouts read them as `{{site.…}}`.
: Checked against the `site` property of the schema of `partials/document`, at every depth, with no coercion. `navigations`, `collections` and `categories` have checks of their own. A top-level key that schema declares and the config doesn't set is passed as `null`.
: A global named `workbenchUrl` is a config problem, since Pattern Dump gives templates `site.workbenchUrl` itself: `"site.globals.workbenchUrl": templates get site.workbenchUrl from Pattern Dump (site.workbenchUrl, or pd dev's own workbench): remove this global and use site.workbenchUrl`.

### Categories and tags

`site.categories`
: An object of categories by key.
: The categories a page's `categories:` may name.

`site.tags`
: An object of tags by key.
: The tags a page's `tags:` may name. Without it, a page may name any tag of lowercase letters, digits and hyphens. An undeclared tag's label is its key.

A category or a tag, in either object, has a key of lowercase letters, digits and hyphens. Its value is `{ label, description?, aliases? }`, with `label` required. An alias is an old key: it may not be a key of its own, and two terms may not claim the same alias. The messages below are for categories. For tags they say `site.tags` and `tag`. `<alias>` is the old key, `<other>` the term that claimed it first.

A key with other characters
: `"site.categories.<key>": a category's key is part of a URL, so it is lowercase letters, digits and hyphens only`.

An alias that is a key of its own
: `"site.categories.<key>.aliases": "<alias>" is a category of its own, so it can't be an old key of "<key>"`.

An alias claimed twice
: `"site.categories.<key>.aliases": "<alias>" is an old key of "<other>" already: one old key leads to one category`.

`site.tagPages`
: `true`, `false` or `{ path?, title? }`.
: A tag that a published page names gets a page at `/tags/<key>/`. The index of the tags is at `/tags/`, only when at least one tag has a page.

`site.categoryPages`
: `true`, `false` or `{ path?, title? }`.
: A category that a published page names gets a page at `/categories/<key>/`. The index of the categories is at `/categories/`, only when at least one category has a page.

`site.tagPages` and `site.categoryPages`
: Left out, the pages are on when the skin has the term's layout (`tag`, `category`), and the index only when the skin also has its own layout (`tags`, `categories`). Without the layout they are off, with no message.
: `false` turns them off. `true` or an object turns them on, and then a missing layout is a problem. In the object, `path` changes the first segment of the routes and is lowercase letters, digits and hyphens. `title` is the index's title, default `"Tags"` or `"Categories"`.
: Both on the same path: `"site.tagPages.path" and "site.categoryPages.path" are both "<p>": tag pages and category pages need a path each`, where `<p>` is the path. That check runs only when validation found no other problem.

### Search

`site.search`
: True or false.
: Left out: on when the project has Pagefind, off otherwise. `pd build` writes the index to `_pd/search/` in the site's output.
: `true` without Pagefind stops `pd build` before anything is built: `pd build: site.search is on, and this project has no Pagefind to build the index with: npm install --save-dev pagefind (or set site.search to false)`.
: `false` never loads Pagefind.

### Feeds

`site.feeds`
: `true`, `false` or an object of the feeds' settings. Off when it is left out.
: Each folder whose `index.md` has `sort: date` gets a feed of its newest pages, and the site a feed across them. A feed needs `site.url`, and a site with `site.index: false` has none. `true` turns them on with the defaults, an object with its settings. Since Atom is the default format and an Atom feed needs an author, `true` alone is refused: `"site.feeds.author.name": an Atom feed needs an author: set site.feeds.author to { name: "<who writes the site>" }, or format: "rss"`. Give `site.feeds.author`, or `format: "rss"`. [Feeds](/reference/feeds/) has what each feed holds, its file and its address.
: Any other value: `"site.feeds" must be true, false, or an object of the feeds' settings, such as { author: { name: "The team" } }`.

The object takes these keys:

`site.feeds.format`
: `"atom"`, `"rss"` or `"both"`. Default `"atom"`.
: Any other value: `"site.feeds.format" must be "atom" or "rss" or "both"`.

`site.feeds.content`
: `"summary"`, the only value accepted.
: What a feed's entry carries: the page's summary. `"full"` is refused: `"site.feeds.content": "full" is not supported yet: use "summary", or leave it out`.

`site.feeds.limit`
: A whole number of 1 or more. Default `20`.
: The newest pages each feed lists. Any other value: `"site.feeds.limit" must be a whole number of 1 or more, such as 20`.

`site.feeds.collections`
: A list of strings. Default: every folder with `sort: date`.
: Only these folders' feeds, by their paths.

`site.feeds.site`
: True or false. Default `true`.
: The site's feed, across the folders' feeds.

`site.feeds.path`
: A file name ending in `.xml`, or `{ atom, rss }` with `format: "both"`. Default `feed.xml`, and `rss.xml` for the RSS feed in both formats.
: The site feed's file name, at the site's root. Any other value: `"site.feeds.path" must be a file name ending in .xml, such as "index.xml", or { atom, rss } for a feed in both formats, such as { atom: "feed.xml", rss: "index.xml" }`. `"sitemap.xml"` is refused: `"site.feeds.path": "sitemap.xml" is the site's sitemap: give the feed another name`. [Feeds](/reference/feeds/) has the checks of a name against the format.

`site.feeds.author`
: `{ name, url }`, with `name` required in it.
: Who writes the site. An Atom feed needs a name: `"site.feeds.author.name": an Atom feed needs an author: set site.feeds.author to { name: "<who writes the site>" }, or format: "rss"`. `<who writes the site>` is part of the message, not a placeholder.
: `site.feeds.author.url`, when set, must be an absolute http(s) URL: `"site.feeds.author.url" must be an absolute http(s) URL, such as "https://example.com/about/"`.

### Mounts

`site.mounts`
: A list of `{ from, to, sitemap }`, with `from` and `to` required in each. No default.
: Folders of another tool's finished files, each published at a route of the site, unchanged. `pd build` copies them byte for byte into the site's output, after its own files, and checks none of them. `pd dev` serves them from disk. A mounted file in the place of a file the site writes, or of another mount's, stops the build, and so does a missing folder: the other tool's build runs first.

`site.mounts[].from`
: A string: a folder relative to the project's root, such as `"../docs/tool"`.
: An empty value, or one that starts with `/`, `~` or a drive letter, is refused.

`site.mounts[].to`
: A string: the route the folder is published at, before the site's path. It starts and ends with `/`, such as `"/tool/"`, and `"/"` publishes the folder's files at the site's root. No segment is `.` or `..`.

`site.mounts[].sitemap`
: True or false. Default `false`.
: `true` puts every `.html` file of the folder in the sitemap, an `index.html` by its folder's URL.

In the messages, `<i>` is the mount's place in the list, from 0, and `<j>` the place of the mount that has the route first.

Not a list
: `"site.mounts" must be a list of { from, to }, such as [{ from: "../docs/tool", to: "/tool/" }]`.

A mount that is not an object
: `"site.mounts[<i>]" must be { from, to }, such as { from: "../docs/tool", to: "/tool/" }`.

A `from` that is not relative
: `"site.mounts[<i>].from" must be a folder relative to the project's root, such as "../docs/tool"`.

A `to` that is not a route
: `"site.mounts[<i>].to" must be a route that starts and ends with "/", such as "/tool/", or "/" for the site's root`.

Two mounts at one route
: `"site.mounts[<i>].to": "<to>" is site.mounts[<j>]'s route too: publish each folder at a route of its own`.

A mount at the workbench's path, or inside it
: `"site.mounts[<i>].to": "<to>" is the workbench's path, site.workbenchUrl "<url>": publish the mount at another route, or give the workbench another address`, with `is inside the workbench's path` for a route under it. It applies when the workbench is on the site's host.

### Pages from other folders

`site.pages`
: A list of `{ from, route, title, layout, headingOffset }`, with `from`, `route` and `title` required in each. No default.
: Markdown files outside `site.pagesDir`, such as a package's `CHANGELOG.md`, each a page of the site without a copy. The page counts as the file its route names in the pages folder: the navigation, declared navigations, the folder's `index.md` and its `childLayout` treat it as that file.

`site.pages[].from`
: A string: a markdown file relative to the project's root, such as `"../core/CHANGELOG.md"`.
: The file has no front matter of its own: its entry is its front matter.

`site.pages[].route`
: A string: the page's route, below the site's root, starting and ending with `/`, each segment lowercase letters, digits and hyphens, such as `"/changelog/core/"`.

`site.pages[].title`, `site.pages[].layout`
: Strings: the page's `title`, and its `layout` when it names one.

`site.pages[].headingOffset`
: A whole number from 1 to 5. No default.
: Moves every heading of the file down that many levels before the anchors are set. With `1`, `#` is an `<h2>`, so the layout's title stays the page's one `<h1>`.

The page's dates come from the git history of its file, in the repository that holds it. `pd dev` reloads the page when the file changes. In the messages, `<i>` is the entry's place in the list, from 0, and `<from>` its file as the config writes it.

A file in the pages folder
: `site.pages[<i>] (<from>): the file is in the pages folder, so it is a page already: site.pages is for files outside it`.

A page at that route already
: `<path> and site.pages[<i>] (<from>) are both the page at <route>`.

No file
: `site.pages[<i>] (<from>): there is no file <file>`.

A file with front matter
: `site.pages[<i>] (<from>): the file starts with a frontmatter block (its first line is ---), and a page from site.pages takes its frontmatter from its entry: remove the block from the file, or move the file into the pages folder`.

### Component pages

`site.kiosk`
: `{ path, sections, components, slugs }`, with `path` required. No default.
: Kiosk (component pages): `pd build` writes a documentation page for every chosen component, and an overview of them, under `path`. [Kiosk (component pages)](/reference/kiosk/) has every key, what a page shows and the problems.

### Organisation and authors

`site.organization`
: `{ name, url, logo, profiles }`, with `name` required. No default.
: The organisation behind the site, written as an `Organization` in the home page's [JSON-LD](/reference/search-and-seo/#json-ld), and the `publisher` of every article. `url` is an absolute http(s) URL, the site's address when left out. `logo` is a raster image in the assets, as `site.image` is: `site.organization.logo: <message>` stops the home page when it isn't there. `profiles` is a list of absolute http(s) URLs, written as `sameAs`.

`site.authors`
: An object: each key names an author, and its value is `{ name, url }`, with `name` required. No default.
: The people a page may name with `author:`. A key is lowercase letters, digits and hyphens. An article names its author as a `Person` in its JSON-LD, with `url` when the config gives one, and a layout gets the author as [`page.author`](/reference/layouts/#page-data).

Nothing is made up: without `site.organization` there is no organisation, a page that names no author has none, and without `site.url` there is no JSON-LD at all.

### Checks

`site.checks.classes`
: `"warning"`, `"error"` or `"off"`. Default `"warning"`.
: `"warning"` lists a class outside the style guide in the report. `"error"` stops the build.
: `"off"` skips the class check.

`site.checks.allowClasses`
: A list of strings. Default `[]`.
: Classes a page may carry anyway, a trailing `*` matching a prefix.

`site.checks.allowProperties`
: A list of strings. Default `[]`.
: Custom properties a fallback-less `var()` may read without a definition in CSS.

## Names before 0.8.0

Until 0.8.0 the site's key was `storefront`, and `site.globals` was `storefront.site`. 1.0 no longer reads the old names: a config with `storefront` fails to load, and nothing else in it is checked until it is renamed. The first line names the key, then each key under it has a line of its own. [Upgrading to 1.0](/guide/upgrade/) shows the renamed config.

The key itself
: `storefront is now site: rename the key`.

A key `site` takes
: `storefront.<key> is now site.<key>`.

The old shared values
: `storefront.site is now site.globals`.

A key `site` doesn't take
: `storefront.<key> is no key of site: a value every page shares goes under site.globals`.

The config's types are named `Site…`: `SiteConfig` (the `site` key, with `globals`), `SiteChecks`, `SiteTermPages`, `SiteTag`, `SiteCategory` and `SiteNavEntry`, exported from `pattern-dump`. The `Storefront…` names are gone in 1.0, and neither config type has a `storefront` key.

`defineConfig` takes `PatternDumpConfigInput`, with `site`: that is the type to write a config against. The exported `PatternDumpConfig` type is the loaded config.

## Changes while `pd dev` runs

`pd dev` watches the config file, not the modules it imports. A change to `site.globals` alone is taken live, and every page reloads. Any other change, with or without `site.globals`, isn't taken until `pd dev` restarts. A config that no longer loads leaves `pd dev` running with the config it has. A change that needs a restart and a config that no longer loads also show in the workbench as an error notice: the same message, without its label.

A change to `site.globals` alone
: `[reload] Config changed: <file>, site.globals → page-changed (every page)`.

Any other change
: `[pd] <file> changed: restart pd dev to load it (only site.globals is taken without a restart)`.

A save that changes nothing `pd dev` reads
: Comments, whitespace or key order: `[pd] Config saved: <file>, nothing pd dev reads changed`.

A config that no longer loads
: `[pd] <file> cannot be loaded, so pd dev keeps running with the config it has: <error>`.
