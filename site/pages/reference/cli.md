---
title: Command line
description: Every pd command of Pattern Dump, with its options, messages and exit codes: from pd init, dev, audit and build to the graph commands and pd mcp.
layout: doc
---

```sh
pd init [folder] [options]
pd dev [options]
pd audit [options]
pd build [options]
pd social [options]
pd export [options]
pd graph [options]
pd describe <id> [options]
pd affected <id|file>... [options]
pd mcp [options]
pd help
pd --version
```

The `pattern-dump` package has one command, `pd`. Before you have a project, `npx pattern-dump@latest <command>` runs it; inside one, `npx pd <command>` or an npm script does. The package requires Node.js 22.22 or later, and its library entry exports `defineConfig`, and as types only the config's types and the types of its machine-readable answers ([Output for scripts](#output-for-scripts)).

`pd init` adds `pattern-dump` to the project as a development dependency, and the project's config imports `defineConfig` from it. A `pd` installed globally, with `npm install --global pattern-dump`, can create projects with `pd init` from anywhere. A project still needs its own dependency, since its config's import is resolved from the project's `node_modules`. A global `pd` also runs its own version, never the project's, so inside a project `npx pd <command>` or an npm script runs the version the project pins.

`pd` with no command, `pd help`, `--help` or `-h` prints the usage text and exits with 0. `pd --version` or `pd -v` prints the installed version and exits with 0; the usage text lists it too. `pd help <command>` and `pd <command> --help` print the same full text. An unknown command prints `[pd] Error: unknown command "<cmd>"`, a blank line and the usage text to stderr, and exits with 1.

## Options and errors

Options are read strictly. An unknown option, an option without its value, or an argument that isn't an option is an error with exit code 1 and the usage text, never ignored. `pd init` is the exception: it takes one folder as an argument, and a second one is an error, `init takes one folder (got <a>, <b>)`. `--option value` and `--option=value` both work, and an option given twice takes the last value.

`--root <path>`
: On every command but `init`. The project's folder. Default: the current folder.

`--config <path>`
: On every command but `init`. The config file to load, which may be outside the root. Without it, `pd` looks for `pattern-dump.config.ts`, then `pattern-dump.config.json`, in the root.
: A file that doesn't exist: `--config file not found: <path>`. No config at all: `No pattern-dump.config.ts or pattern-dump.config.json found in <root> (and no --config given)`.

Both paths resolve against the current folder, each on its own. The paths inside the config resolve against the root, never against the config file's folder. A root `package.json` with a `patternDump` field gives the folders the config doesn't name.

An error stops a command with `[pd] Error: <message>`, without a stack trace, and exit code 1. A wrong option adds a blank line and the usage text, and `pd init`'s refusals print their own `✗` line. A port that is taken in `pd dev` has its own message ([`pd dev`](#pd-dev)).

### Environment

`PD_DEBUG`
: `1` prints the stack trace of an error after `[pd] Error:`, not its message alone.
: In `pd dev`, `1` also prints a line to stderr for each event a file watcher receives, handles or drops, with the reason it was dropped, such as `[pd] watch: handling change <file>` or `[pd] watch: dropped change <file>: as it was when last handled`. A save that doesn't show up in the workbench can be followed this way.

`PD_PORT`, `PD_WS_PORT`
: The ports of `pd dev`, when `--port` and `--ws-port` are not given.

### Output for scripts

A script or CI job reads the exit code and the JSON that `pd` prints for it: `pd audit --format json`, and `--json` on `pd graph`, `pd describe` and `pd affected`. The exit codes keep their meaning within 1.x. Each JSON answer starts with `version`, which is `1`. Within 1.x its fields are only added, so a script ignores a field it doesn't know, and a field removed or renamed raises the version. A build's `api/graph.json` is the same JSON as `pd graph --json`, with the same promise and at that path. The other files in `api/` are the workbench's own ([Build output](/reference/build-output/)).

`pattern-dump` exports the type of each answer, as a type only:

| Answer | Type |
|---|---|
| `pd audit --format json` | `AuditJson` |
| `pd graph --json`, `api/graph.json` | `ProjectGraphJson` |
| `pd describe <id> --json` | `DescribeAnswer` |
| `pd affected <id\|file>... --json` | `AffectedAnswer` |
| The MCP tool `components` | `ComponentsAnswer` |
| The MCP tool `checks` | `ChecksAnswer` |

Of the lines `pd` prints, scripts can rely on two. `pd dev`'s start line, `<pd> pattern-dump <version> · http://127.0.0.1:<port>`, gives the port. `[pd] Ready in <ms>ms, <n> components` says that `pd dev`, `pd mcp` or `pd social` is ready; `pd build` prints neither line. Each line after the start line begins with the label of its source, such as `[sass]` or `[pd]`, as [Run the workbench](/guide/run-the-workbench/#start-the-workbench) lists them. The label stays at the start of its line within 1.x, and the text after it may change. Four commands start their lines with a prefix of their own, `[pd audit]`, `[pd build]`, `[pd export]` and `[pd social]`, and the same holds for those prefixes. The rest of every line this page quotes, such as `failed:` and what follows it in `[pd audit] failed:`, shows what `pd` prints today, and its wording may change in any release.

## `pd init`

Sets up a project in `<folder>`, or in the current folder without one: a design system, a design system with a site, or a site on an existing style guide (`--styleguide`). Exits with 0 when the project is in place, and with 1 when it refuses or the install fails.

### Questions

In a terminal and without `--yes`, `pd init` asks, in this order; each option below skips its question:

1. A website on an existing style guide package? (only without `--styleguide` and without any of `--examples`, `--no-examples`, `--with-site`, `--without-site`, `--system-theme`, `--no-system-theme`)
2. Project name
3. Title in the Nav Rail (with `--styleguide`: Title of the site)
4. Include starter components (yes; not asked with `--styleguide`)
5. Include a website (no; not asked with `--styleguide`)
6. Include site search (Pagefind) (yes; only with a website or `--styleguide`)
7. Follow the viewer's light or dark setting (a system theme as the default) (yes; only with a website)
8. The workbench's address (only with `--styleguide`)
9. Initialise a git repository (only outside a repository)
10. Run npm install (yes)

A question with a default shows it in brackets, `Question (default): `; the site-package question has none. A yes or no question shows `(Y/n)` or `(y/N)`: an empty answer takes the default, and any answer starting with `y` is yes. Without a terminal, or with `--yes`, every question not answered by an option takes its default without asking.

### Options

`--name <name>`
: The `name` in `package.json`. Default: the `name` of a `package.json` already in the folder, else the folder's name: lowercase, each run of characters outside `a-z0-9._~-` turned into `-`, `-`, `.` and `_` trimmed from both ends, and `design-system` when nothing is left. A folder named `styleguide`, `style-guide`, `design-system`, `site`, `website`, `docs` or `www` takes its parent's name as a scope (`acme-web/styleguide` is `@acme-web/styleguide`), unless the parent's name has no letter or digit.

`--brand <title>`
: The title in the Nav Rail, `shell.brand.title`; with `--styleguide`, the site's title. Default: the name, or for a scoped name made from the folders, the parent folder's name as written. A name you typed is its own default.

`--examples`, `--no-examples`
: The starter components. Default: yes.

`--with-site`, `--without-site`
: A website beside the design system. Default: no, also with `--yes`. Their names until 0.8.0, `--storefront` and `--no-storefront`, fail with the new one named: `[pd] Error: --storefront is now --with-site`.

`--search`, `--no-search`
: Site search with Pagefind. Default: yes. Without a website (and without `--styleguide`): `✗ --search is a choice for a website: add --with-site. Nothing was written.`

`--system-theme`, `--no-system-theme`
: A `system` theme as the default, following the viewer's light or dark setting. Default: yes. Without a website: `✗ --system-theme is a choice for a website: add --with-site. Nothing was written.`

`--styleguide <package>`
: A site on an existing style guide: an npm name (with a version after `@`, or `latest`), or a folder, resolved from the current folder. With it, `--examples`, `--no-examples`, `--with-site`, `--without-site`, `--system-theme` and `--no-system-theme` are refused: `✗ --styleguide writes a website on an existing style guide, so <flags> has nothing to choose. Nothing was written.` See [A site on a style guide](#a-site-on-a-style-guide).
: Its name until 1.0, `--site`, fails: `[pd] Error: --site <package> is now --styleguide <package> (a website beside a new design system: --with-site)`.

`--workbench-url <url>`
: With `--styleguide` only: where the style guide's workbench is published. Default: `/workbench/`. An `http(s)://` address or a path starting with one `/`. Without `--styleguide`: `✗ --workbench-url is where a style guide's workbench is published, for a site on it: add --styleguide. Nothing was written.`

`--git`, `--no-git`
: Run `git init`. Default: yes, unless the folder is inside a git repository already, where the question isn't asked. `--git` runs it there too. A failed `git init` prints `✗ git init failed: is git installed? (the project is set up regardless)` and `pd init` carries on.

`--install`, `--no-install`
: Run `npm install`. Default: yes.

`--pd-source <src>`
: Where `pattern-dump` is installed from: an existing path becomes `file:<absolute path>`, `pattern-dump@<range>` becomes `<range>`, anything else is used as written. Default: the version of the `pd` that runs.

`-y`, `--yes`
: Take every default without asking.

A pair given together is an error, such as `--git and --no-git cannot both be given`; so are a yes and a no to the website, named as given: `--with-site and --without-site cannot both be given`.

### What it refuses

A folder that is a project already
: `✗ <file> already exists: this folder is already a Pattern Dump project`, for a `pattern-dump.config.ts` or `.json`. Exit code 1, nothing written.

A `package.json` that isn't valid JSON
: `✗ <path> is not valid JSON: fix it and run pd init again (<reason>)`. Exit code 1, nothing written.

An existing file
: Never overwritten: listed as `· <path>: already exists, left untouched`. A file that appears while `pd init` writes makes that write fail. The site's skin is written whole or not at all: when one of its files exists, it is left out with `<file>: already exists: the site skin (<n> files in src/patterns/layouts, src/patterns/partials, src/patterns/views and their styles) was left out as a whole, so it isn't mixed with the skin already here`.

### What it writes

Every mode but `--styleguide` writes `pattern-dump.config.ts`, `README.md`, `.gitignore`, `tsconfig.json`, `src/scripts/globals.d.ts`, `src/styles/base/_tokens.scss`, `src/styles/base/document.scss`, `themes/light.theme.scss` and `themes/dark.theme.scss`, with empty `assets/` and `src/patterns/` folders. The starter components add `atoms/button` (with the variants `~icon` and `~secondary`), `molecules/search-field` (with a private `input`), `pages/example`, their styles, `src/scripts/search-field.ts` and four `index.md` files.

A website adds seven pages (`index`, `about`, `guide`, `search`, `articles/index`, `articles/hello`, `articles/related`), seven components (`compact-card`, `feature-card`, `grid-card`, `listing-card`, `note`, `search`, `toc`), eleven layouts (`article`, `categories`, `category`, `component`, `components`, `doc`, `home`, `listing`, `page`, `tag`, `tags`), the partials `document`, `head`, `term-index` and `term-listing`, four views, `assets/icon.svg`, `src/scripts/site-search.ts`, `src/scripts/component-nav.ts`, their styles, and `.github/workflows/pages.yml`. With the system theme it adds `themes/system.theme.scss` and `src/styles/base/colors.scss`.

The config sets `sourceDir`, `patternsDir`, `outDir: "./dist"`, the styles, `documentBase: ["base"]`, the themes (default `light`, or `system` with the system theme), the assets, `scriptsDir` and `shell.brand.title`. A website adds the `site` block (`pagesDir: "./pages"`, `outDir: "./site"`, `workbenchUrl: "/workbench/"`, `lang: "en"`, a `notes` category, `globals`, and `kiosk` for the component pages, commented out) and `build: { basePath: "/workbench/" }`, and `.gitignore` adds `site` and `_site`.

A new `package.json` gets `name`, `version: "0.1.0"`, `private: true`, `type: "module"`, and a `patternDump` field naming the same folders as the config. An existing one is merged, every field kept, and gets no `patternDump` field. Into it go:

- the scripts `dev` (`pd dev`), `audit`, `typecheck` and `build:scripts`, and `build` with a website; a name taken by another command gets `pd:<name>` beside it, with `script "<name>" already exists: added "pd:<name>" instead`;
- `pattern-dump`, pinned to the exact version, and `typescript` at `^5.9.0`, as devDependencies; an existing `pattern-dump` at another version stays, with a note, and so does an existing TypeScript, noted when its range isn't `^5.9.0`;
- `pagefind` at `1.6.0` with site search; an existing one stays, with a note;
- `allowScripts` for `esbuild` and `@parcel/watcher`; an existing `false` stays, with `allowScripts denies <name>, left as is: Pattern Dump needs its install script`.

When the workflow is written and `pattern-dump` comes from a local file, `pd init` warns: `! pattern-dump is installed from a local file (file:…). The GitHub Pages workflow installs with npm ci, which can't reach it: depend on the published pattern-dump before you push.`

### Output

`pd init` prints `✓ <n> files written to <folder>` and `✓ package.json created: <name>, with pattern-dump <version>` (or `updated`), the notes and skipped files, the git line, and `… npm install`. It ends with "Next:" and the commands that start the project: `cd <folder>` (left out in the current folder), `npm install` when the install was skipped, and `npm run dev`, with a comment that names the addresses.

A failed install exits with 1: `✗ npm install failed. The project files are in place.`, then why, and last `  Fix that, then install again:  cd <folder> && npm install`.

npm wrote errors
: `  npm said:`, then npm's error lines, each once, at most eight, without colour codes or the pointers to npm's log files.

npm wrote no error
: `  npm stopped with exit code <n>; its output is above.`

npm could not be started
: `  npm could not be started: is Node.js (with npm) installed?`

### A site on a style guide

`--styleguide <package>` writes `pattern-dump.config.ts`, `README.md`, `pages/index.md`, `pages/about.md` and `.gitignore`, and `.github/workflows/pages.yml` only for a style guide from the registry. Its config names the style guide in `packages`, sets the `site` block and `build: { workbench: false }`, and keeps `outDir: "./dist"`, where nothing is written. Its `package.json` gets the scripts `dev` and `build`, and `pattern-dump`, the style guide and, with search, Pagefind as devDependencies; no TypeScript and no `patternDump` field.

A folder is written into `package.json` as `file:<path>`, relative to the site. A folder that is no style guide is refused: without a `package.json`, `<folder> has no package.json: --styleguide takes a style guide's npm name, or the folder of one`; the site's own folder, invalid JSON or a missing `name` too. A style guide without a `patternDump` field is a warning, and when its config can be loaded, `pd init` prints the field to add. A name that is neither a folder nor a package name: `"<input>" is neither a folder nor an npm package name (such as @acme/styleguide or @acme/styleguide@1.2.0)`.

After the install, a style guide given as `latest` is pinned to the version npm installed (`✓ <name> pinned to <version>`). Then `pd init` asks for every page of the site: `✓ every page renders with <name>`, or `! The pages don't render with <name> yet:` and each problem; it exits with 0 either way. With `--no-install` it says that the pages are checked once the style guide is installed.

## `pd dev`

Runs the workbench, and the site when the project has one, while you work. It clears the terminal once, then prints its start line, `<pd> pattern-dump <version> · http://127.0.0.1:<port>`, then the addresses, and ends its startup with `[pd] Ready in <ms>ms, <n> components`, variants not counted. Each line after the start line begins with the label of its source, such as `[sass]` or `[site]`.

`--port <n>`
: The HTTP port. Default: the `PD_PORT` environment variable, else `4000`.

`--ws-port <n>`
: The live-reload port. Default: the `PD_WS_PORT` environment variable, else the HTTP port plus 1.

`--clear-screen`, `--no-clear-screen`
: Whether `pd dev` clears the terminal at start. Default: `dev.clearScreen` in the config, which is `true`. Only the visible screen is cleared, and earlier output stays in the scrollback. It clears only on a terminal, never in a pipe, in CI or with `TERM=dumb`. Both together: `--clear-screen and --no-clear-screen cannot both be given`.

`--port` and `--ws-port` take a whole number from 0 to 65535, `0` for any free port; anything else: `--port must be a port number (got "<value>")` (or `--ws-port`), exit code 1. The environment variables are not checked.

Both bind to `127.0.0.1` only. Before binding, `pd dev` checks the live-reload port, then the HTTP port, on `127.0.0.1` and `::1`, unless the port is `0`. A taken port stops it with exit code 1 and no stack trace: `[pd] Port <n> is already in use, so the workbench cannot start.` (or `so live reload cannot start.`), then `Another `pd dev` is probably still running: stop it, or start this one on other ports:` and `pd dev --port <port + 100>   (live reload then uses <port + 101>)`. When the taken port is a live-reload port you chose, the advice is `pd dev --ws-port <a free port>`.

### Host names

`pd dev` answers only to its own host names at its own port, in any case:

- `localhost` and `127.0.0.1`;
- `pd.localhost`, the workbench's;
- the MCP server's, `mcp.host` (default `mcp.localhost`);
- with a site, the site's, `site.host` (default `live.localhost`).

Any other host, or none, gets `403` and `Forbidden: this server answers only to its own host names`. Live reload accepts a connection only from an `http:` page on one of those names at the HTTP port, or one that names no origin.

With a site, the site is on its host and the workbench on `pd.localhost`, and `localhost` and `127.0.0.1` get the workbench too. It prints `[site] Website:   http://<site host>:<port><base path>` and `[pd] Workbench: http://pd.localhost:<port>/`, and with site search, that the index is built by `pd build`, so the search finds nothing in `pd dev`. Without a site it prints `[pd] Workbench: http://localhost:<port>/`. After the workbench's line, with or without a site, it prints the MCP server's addresses ([MCP server](/reference/mcp/)). `<mcp host>` is `mcp.host`:

```text
[mcp] MCP:       http://<mcp host>:<port>/ (or http://localhost:<port>/mcp)
```

### Mounts

`pd dev` serves the folders in `site.mounts` on the site's host, at their routes, reading each file from disk on every request, byte for byte. Nothing watches them: when the other tool builds its folder again, the next reload shows it. A folder's address without its last `/` answers 302 to the address with it. [Navigation and routes](/reference/navigation-and-routes/#mounts) has the routes.

A mount whose folder doesn't exist is one warning at the start, and its addresses are the 404 page until the folder is there. `<from>` is the folder as the config writes it, `<to>` its route:

```text
[site] site.mounts: <from>, published at <to>, doesn't exist: its addresses are the 404 page until it does; build it, and the next request serves it (pd build stops without it)
```

A mount that is a file, or that holds a link out of its folder, is a warning at the start too, `[site] ` and the message `pd build` stops on ([Build output](/reference/build-output/#mounts)).

A mounted file where `pd build` would stop is a warning, once per file, and `pd dev` goes on:

A mounted file in the place of one the site writes
: `[site] site.mounts: <from>/<file> would be published at <path>, which is <claim>: pd dev serves the site's, and pd build stops on it; remove the file from the mount, or publish the mount at another route`. `<claim>` names the site's file, such as `the page /about/`.

Two mounts with the same file
: `[site] site.mounts: <from>/<file> would be published at <path>, which clashes with <from>/<file>: pd dev serves the first mount's, and pd build stops on it; remove the file from one of the mounts`. The later mount's file comes first, the first mount's after `clashes with`.

### Social images

With `site.socialImages` set, `pd dev` renders a page's social image in Chromium the first time its address is asked for, with the project's own Playwright, and keeps it in the cache `pd build` reads. A card already in the cache or in `social/` is served as it is. A card with problems answers 500, and `pd dev` prints them under `[site] <route>:`. Without Playwright, the page's head names no card, and `pd dev` prints once per page:

```text
[site] warning: <page>: no social image: its card is missing or stale and Playwright isn't installed: run pd social, or install Playwright
```

[Search and SEO](/reference/search-and-seo/) has the social image component.

### Changes while it runs

`pd dev` watches the config file, not the modules it imports. A change to `site.globals` alone is taken live, and every page reloads. Any other change is not taken: `<file> changed: restart pd dev to load it (only site.globals is taken without a restart)`, in the terminal and as a notice in the workbench.

A change to global data or a helper reloads them and what is open; one that fails to load keeps the last good version and says so, in the terminal and on the open pages. A change to another file in a helper's folder asks for a restart.

## `pd audit`

Checks every component and every variant, prints the report and writes it outside the project, to `<cache folder>/pattern-dump/<hash>/diagnostics-report.<md|json>`, with the serialized graph, `diagnostics-graph.json`, beside it. [Check your work](/guide/check-your-work/#run-pd-audit) explains the report. It opens with what was checked, such as `74 components checked: 20 static defects in 18 of them.`, or `51 components checked: no static defects found.`.

After the findings, the report lists the style couplings: what each component borrows from another, and whose classes its stylesheets style. Beside them are the custom properties nothing declares (`PROPERTY_UNDECLARED`), with a total of their own. Both are read from the stylesheets, so neither is in the defect count, and `--strict` doesn't fail on them. In the JSON report they are `style` and `undeclaredTotals`.

The JSON report starts with `"version": 1`. The version goes up only when a field is removed or renamed, or changes its meaning; a new field leaves it as it is, so a reader skips the fields it doesn't know.

Results are cached per component, and a component is audited again only when it or something it includes has changed. The first line after the report counts both.

`--format <md|text|json>`
: Default: `md`. Anything else: `--format must be one of md|text|json (got "<value>")`, exit code 1.
: With `json`, stdout holds only the JSON report, written in full over a pipe, and the `[pd audit]` lines go to stderr. With `md` or `text` they go to stdout.

`--strict`
: Any finding fails the audit, warnings included.

After the report, `pd audit` prints:

```txt
[pd audit] re-audited <n>, reused <n> (of <n>).
[pd audit] serialized graph: <path>
[pd audit] report: <path>
[pd audit] <n> defects across <a>/<n> components.
```

and `[pd audit] warning: <image warning>` once when sharp can't load. It exits with 0 with no findings or warnings only, and with 1 when a finding is an error, when `--strict` finds any finding, or when the audit itself fails, with `[pd] Error: …`. The verdict is the last line:

```txt
[pd audit] failed: <n> error(s) found (warnings alone don't fail it; --strict makes them fail it too).
[pd audit] failed: <n> defect(s) found, with --strict (a warning fails it too).
```

With `--format json`, an error still exits with 1 and stdout stays valid JSON.

### Pattern Lab's rules

With `compat` in the config ([Configuration](/reference/configuration/#data-and-helpers)), the audit also lists each place that relies on Pattern Lab's rules. It renders every component and variant with each rule off in turn, on every run, since a cached result can't say. A component relies on a rule when its markup changes without it, or, for the body class, when its data puts a class on `<body>`.

Each line names the component, the rule and the file to change. The rules are `include data`, `body class` and `name lookup`. The file is the template for an include's data and a name lookup, and the data file that sets `bodyClass` for a body class. The text report has them after the style couplings and the custom properties:

```txt
1 place relies on Pattern Lab compatibility (compat: "pattern-lab-handlebars"), in 2 of 3 previews; 1 couldn't be checked:
  molecules/card · include data · src/patterns/molecules/card/card.hbs
  Not checked, their markup differs on each render (a random id?): atoms/stamp
```

Since 1.1.1, the heading says what the count is out of: each component and variant is one preview, and the heading gives how many were compared and how many couldn't be. A preview can't be compared when its markup differs on each render, such as one with a random id, since a change with a rule off can't be told from the change every render makes.

The Markdown report has the same as a section, and the JSON report as `patternLab`: `compat`, `places`, each with `component`, `behaviour` (`includeData`, `bodyClass` or `lookup`) and `file`, `unchecked`, the ids it couldn't compare, and `previews`, the number of previews, the unchecked ones included. These lines are never findings, so they don't count as defects and don't fail the audit, with `--strict` or without.

A component whose markup differs on every render, such as one with a random id
: Can't be checked, and is listed apart: `Not checked, their markup differs on each render (a random id?): <ids>`.

Nothing relies on the rules, and every preview was compared
: `Nothing relies on it: remove compat: "<value>" from the config.`

After the report
: `[pd audit] <n> places rely on Pattern Lab compatibility (compat: "<value>"), in all <m> previews: it can be switched off.` when nothing relies on the rules and every preview was compared. Otherwise it ends `: see the report.`, and the count reads `in <c> of <m> previews; <u> couldn't be checked` when some couldn't be. `<m>` is the number of previews, `<c>` those compared and `<u>` those left unchecked. So the line never says compat can be switched off while a preview is unchecked, even with no place found: that preview may rely on a rule.

## `pd build`

Writes the workbench, and the site when the project has one, as static files. [Build output](/reference/build-output/) lists what it writes, what it checks and what it refuses.

`--out <dir>`
: The workbench's folder, resolved against the folder you run `pd build` in, as in `pd export`. Default: `build.outDir`, else `outDir`, each resolved against the root.

`--base <path>`
: The path the workbench is served from. Default: `build.basePath`, else `/`.

`--audit`, `--no-audit`
: Include the audit or leave it out, over `build.audit`. Both together: `--audit and --no-audit cannot both be given`.

`--browser`
: Check the site's pages in Chromium too.

`--check-workers <n>`
: How many workers run the checks: a whole number of 1 or more. Anything else: `--check-workers takes a whole number of 1 or more (got "<value>")`, exit code 1. Left out, the build chooses.

`--skip-checks=<list>`
: The checks to skip, comma-separated, over `build.skipChecks`: `a11y`, `html`. `--skip-checks=` runs every check.

`build.workbench` has no option. `pd build` exits with 0 once it has written everything, and with 1 and `[pd] Error: <message>`, without a stack trace, on any error.

## `pd social`

Renders the site's social images into the project, to commit, so a build on a host without Chromium uses them. It takes `--root` and `--config` and no other option, and uses the project's own Playwright.

`pd social` renders the same cards `pd build` would, for every page and for the scheduled pages, never for drafts. It writes them to `social/`, beside the pages folder, as `social/<route>/card.<hash>.png`, with the home page's card at the folder's top. A card already there at its hash is kept, one in the cache is copied, and the rest are rendered. Then it removes every other card file in the folder (an old hash, a route that has no card any more) and the folders left empty. Without `site.url`, no page has a card. The hash covers the card's document, the render settings and how Pattern Dump renders a card, so a change to what a card shows makes it stale. An upgrade keeps the cards since 1.0.4, unless a release's notes say how cards are rendered changed. `pd build` never writes into `social/`.

It prints one line, with `<folder>` relative to the project's root:

```text
[pd social] <n> social images in <folder>/: <r> rendered, <c> from the cache, <k> already there
```

When it removed cards, the line goes on with `; 1 old one removed` or `; <n> old ones removed`.

`pd social` exits with 0 once it has written the folder. It exits with 1 and `[pd] Error: <message>` on any error, and one problem writes and removes nothing:

A card with problems
: `pd social: the site's social images have problems, so nothing was written:`, then one line per problem, as `pd build` reports them.

A page with problems
: `pd social: the site has problems, so nothing was written:`, then one line per problem.

A project without a site
: `pd social: the project has no site, so there are no social images to render`.

No social image component
: `pd social: site.socialImages is not set, so there are no social images to render: set site.socialImages.component`.

No Playwright
: `pd social needs Playwright in this project: npm install --save-dev playwright, then npx playwright install chromium`.

A Chromium that doesn't start
: `pd social couldn't start Chromium (<reason>): npm install --save-dev playwright, then npx playwright install chromium`.

[Publish](/guide/publish/#on-a-host-without-chromium) shows it on a host such as Cloudflare Pages. [Build output](/reference/build-output/#social-images) has what `pd build` does with the cards.

## `pd export`

Writes the corrected form of the project's flattened component families, the ones `pd dev` reports as `FLATTENED`, to another folder, and never changes the project.

`--out <dir>`
: Where to write, resolved against the current folder. Default: `<cache folder>/pattern-dump/<hash>/export`. A folder inside the root is refused: `--out must be outside --root (the root is read-only; export writes the corrected form elsewhere).`, with both paths.

`pd export` collapses a family only when its members are byte-identical but for the class tokens of the root element: into `<base>.hbs`, `<base>.json` and a `<base>~<token>.json` overlay per member. A family that other components include is "threaded": their includes are rewritten too. Any other family is reported as "deferred" or "skipped" (`cross-folder`, `not-lossless-shape-a`) and never written.

It prints `[pd export] patterns:` and `sink:`, the counts of collapsed, threaded, deferred and skipped families, the files written, the `COLLAPSE` and `THREADED` blocks, a `REWRITE MAP`, and the `DEFERRED` and `SKIPPED` lines. It exits with 0, or with 1 and `[pd] Error: …` on a failure.

## `pd graph`

Prints the project graph: components, variants, stylesheets, style modules, classes, pages and assets, and how they connect. [Relationships](/concepts/relationships/) explains what the graph holds. Without an option it prints a summary, the nodes and edges counted by kind:

```text
Project graph (version 1)
  <n> nodes: <n> asset, <n> class, <n> component, …
  <n> edges: <n> borrows, <n> defines, <n> imports, …

pd graph --json prints it whole; pd describe <id> answers for one component.
```

`--json`
: The whole graph as JSON, `{ "version": 1, "nodes": […], "edges": […] }`, sorted. It is the same JSON as the workbench's `/api/graph` and as `api/graph.json` in the build, and it is printed whether or not `build.graph` is on. `pd help` names it too.

## `pd describe`

```sh
pd describe <id> [--json]
```

Answers four questions about one component or variant, by its id (`atoms/button`, `atoms/button~icon`): what it accepts (its contract), where it is used (usage), which stylesheets style it (ownership), and what breaks if it changes (its blast radius). Without an option, it prints a summary:

```text
atoms/button (component, from @pattern-dump-docs/styleguide)
  Contract: a schema; variants: atoms/button~icon, atoms/button~secondary
  Used by: molecules/search-field, organisms/search; on pages: /search/
  Stylesheets: @pattern-dump-docs/styleguide/src/styles/atoms/button.scss
  Styles classes of: none; its classes are styled by: none
  Blast radius: 4 components, 0 stylesheets, 1 pages

pd describe <id> --json gives each part in full, with the path to everything in the blast radius.
```

`--json`
: `{ "version": 1, "id": …, "contract": …, "usage": …, "ownership": …, "blastRadius": … }`. Each part is the answer of the MCP tool of that name ([MCP server](/reference/mcp/#the-tools)).

It takes exactly one id. None, or more than one: `pd describe takes one component id, such as atoms/button`, with the usage text, exit code 1. An id the project doesn't have exits with 1: `[pd] Error: there is no component "<id>" in this project`. When ids are close by spelling, the message goes on with `: did you mean` and them.

## `pd affected`

```sh
pd affected <id|file>... [--json]
```

Lists everything a change reaches: the components and pages to check before you hand the change over. It takes component ids, changed files, or both. A file's path is relative to the folder you run `pd` from. Pattern Dump maps each file to what it is (a template, a schema, a component's docs, a stylesheet, a shared Sass module or a page) and lists what all of them reach together.

```text
Changed: components/site-card
  2 components: components/site-card, components/site-cards
  2 pages: /, /in-practice/
```

An id or a file the graph doesn't know is no error: it is listed as `not in the graph`, and the command exits with 0. Without an id or a file: `pd affected takes one or more component ids or changed files`, with the usage text, exit code 1.

`--json`
: `{ "version": 1, "changed": […], "unknown": […], "components": […], "pages": […] }`, the MCP tool `affected`'s answer.

## `pd mcp`

Serves Pattern Dump's MCP tools over stdio, for a client that starts a process: a `.mcp.json` with a command, or the Claude desktop app. It runs the project's `pd dev` in the same process, on free ports on `127.0.0.1`, so its answers follow every save. Standard output carries the protocol only; everything else goes to standard error. It ends when its input closes. It takes `--root` and `--config` and no other option. [MCP server](/reference/mcp/) has the tools and the protocol.

## For all four

`pd graph`, `pd describe` and `pd affected` read the site as `pd build` does, without drafts and scheduled pages, so `pd graph --json` is the build's `api/graph.json`. `pd mcp` reads it as `pd dev` shows it, with them. The JSON they print carries `"version": 1`, the graph's version. A value may be added to any of the graph's lists of values, such as the kinds of node and edge, without raising the version, so a reader ignores the values it doesn't know. Files in it are named from the project's root, and a pattern package's as `<name>/<path>`, never with an absolute path.
