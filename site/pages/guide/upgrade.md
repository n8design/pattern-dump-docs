---
title: Upgrade
description: Move Pattern Dump to a new version: the exact npm version your project pins, what to read first, and what changed in 1.1, 1.0, 0.10, 0.9, 0.8.2, 0.8.1, 0.8 and 0.7.
layout: doc
order: 10
---

`pd init` pins `pattern-dump` to the exact version that ran it, such as `1.0.0`, with no `^`. A new release never arrives on its own: your project changes version when you move the pin, and only then.

## Move the pin

Read the release's upgrade notes first: from 0.7 on, a release's entry in [Releases](/reference/releases/) starts with what to change when you come from the release before, under "Upgrading from". A release candidate's notes are under the release it leads to, such as 1.0.0 for 1.0.0-rc.2. The sections below sum up the last eight.

Then install the new version, exactly, in the project folder:

```sh
npm install --save-dev --save-exact pattern-dump@<version>
```

`<version>` is the release, such as `1.0.0`, and `--save-exact` keeps the pin exact in `package.json`. In a repository with a style guide and a site as two projects, as in [a site on a style guide](/guide/a-site-on-a-style-guide/), move the pin in both.

Restart `pd dev`, and run the audit and the build:

```sh
npx pd audit
npx pd build
```

`pd init` writes npm scripts for some of these, but not every project has both, so the commands above call `pd` directly.

## What 1.x promises

Within 1.x, a valid input never starts to fail the build. New checks arrive as warnings, and become errors only in a major release or when you opt in. An upgrade from one 1.x release to another can add warnings, never errors, to a project that built before.

The promise covers what you write and what a skin relies on: the config keys, front matter, schemas and templates the reference documents, and the names the docs tell a skin or a script to rely on:

- the classes `doc-figure`, `doc-image`, `doc-example*`, `doc-error`, `shiki-container`, `copy-btn` and `pd-problems`, and the `component-` classes of Kiosk (component pages);
- the attributes `data-pd-theme`, `data-pd-site`, `data-pd-regions` and `data-theme`;
- the workbench's addresses `<workbench>/<id>/` (the form without the slash still reaches it), `#<variant>` and `?theme=`;
- the search index's fields `section`, `tag`, `category`, `title` and `teaser`;
- `site.globals.title` and `site.globals.description`.

It does not cover the workbench's view parameters (`?vp=`, `?layout=` and `?cvd=`), or the wording of messages, which can change in any release: a script should not match a message's text. Config, site and build errors have no error codes in 1.0.

## Upgrading to 1.1

### Sass is your project's

Pattern Dump 1.1 compiles your styles with the project's own `sass`, 1.72.0 or a later 1.x, so installing Pattern Dump no longer changes the project's `sass` version. npm installs `sass` with `pattern-dump` when the project has none. A project on an older one updates it first, to the newest 1.x:

```sh
npm install --save-dev "sass@^1.72.0"
```

Not `sass@latest`: that installs sass 2, which Pattern Dump 1.1.0 doesn't accept.

### Social images, once more

Coming from 1.0.3 or earlier, run `npx pd social` once more and commit `social/`: 1.0.4 changed how a social image's hash is made, so every committed card is stale. The hash no longer covers Pattern Dump's version, so from then on an upgrade keeps the committed cards, unless a release's notes say that how cards are rendered changed. `pd build` counts the pages whose committed card is stale ([Search and SEO](/reference/search-and-seo/#social-images)).

## Upgrading to 1.0

From 1.0 on, a breaking change waits for 2.0, so 1.0 removes every name that changed before it. Each old name fails with a message that names the new one, so nothing changes silently. Rename them, and the project runs as before.

`storefront`
: Now `site`, in the config.

`storefront.site`
: Now `site.globals`.

`StorefrontConfig`, `StorefrontChecks`, `StorefrontTermPages`, `StorefrontTag`, `StorefrontCategory`, `StorefrontNavEntry`
: Now `SiteConfig`, `SiteChecks`, `SiteTermPages`, `SiteTag`, `SiteCategory`, `SiteNavEntry`, the config's types.

`pd init --storefront`, `--no-storefront`
: Now `--with-site`, `--without-site`.

`pd init --site <package>`
: Now `--styleguide <package>`.

`partials/base`
: Now `partials/document`, in the skin.

`site.feeds.author.uri`
: Now `site.feeds.author.url`, as in `site.authors` and `site.organization`. An Atom feed still writes it in its `<uri>` element.

### The config

A config with `storefront` fails to load. The message names the key, then each key under it by its new name:

```txt
pattern-dump.config.ts: invalid config
  - storefront is now site: rename the key
  - storefront.pagesDir is now site.pagesDir
  - storefront.site is now site.globals
```

Rename `storefront` to `site`, and the `site` inside it to `globals`, as in [`storefront` is now `site`](#storefront-is-now-site) below. Every other key keeps its name. A key that `site` doesn't take gets `storefront.<key> is no key of site: a value every page shares goes under site.globals`.

### `pd init`

`--storefront` and `--no-storefront` fail, naming `--with-site` and `--without-site`. `--site`, with a value or without, fails too: a site on a style guide you have is `--styleguide <package>`, and a site beside a new design system is `--with-site`.

### The page frame

The frame every layout fills is `partials/document`, and Pattern Dump reads the site's schema there: its `site` property declares what `site.globals` may hold. A project that has `partials/base` and no `partials/document` fails every site page:

```txt
partials/base is now partials/document: rename the file
```

Rename the component's folder and files, `partials/base/base.hbs` (and its `.json`, `.md` and `.schema.json`) to `partials/document/document.hbs` and the others. A frame kept as loose files beside the other partials, `partials/base.hbs` and its siblings, becomes `partials/document.hbs` and its siblings. Where the frame has a stylesheet, `styles/partials/base.scss` becomes `styles/partials/document.scss`, and every layout opens with `{{#> partials-document}}` in place of `{{#> partials-base}}` and closes with `{{/partials-document}}` in place of `{{/partials-base}}`. Search the layouts for `partials-base` alone, since a layout may write a space before the `}}`. A layout with only its opening tag renamed fails every page with Handlebars' own message, such as `partials-document doesn't match partials-base - 1:5`. A skin whose layouts fill a frame under another name renames `partials/base` all the same: Pattern Dump reads the schema there. The base layer, `documentBase`, `styles/base/` and the base path keep their names.

A skin that comes from a pattern package is renamed in that package, and a site on it moves both pins together.

### Removed: `site.collections`

`site.collections`, deprecated since 0.5, is gone. A skin whose `partials/document` schema still lists it gets a problem on every page:

```txt
partials/document lists site.collections, which is gone in 1.0: remove it from the schema, and declare a query on the layouts that show the list instead (x-pd-query on a sub-key of page, such as page.latest with { "collections": ["articles"], "sort": "date", "limit": 3 })
```

The folder in the example is the first one the schema listed, else `articles`. A config that sets `site.globals.collections` gets `site.globals.collections is gone in 1.0: remove it from the config, and declare a query on the layouts that show a list of pages (x-pd-query on a sub-key of page)`. [Collections and queries](/reference/collections-and-queries/) has the queries.

### Stricter checks

Some inputs that were taken without a word are refused now, each with a message that says what to write instead:

- A pattern package's `patternDump` field with a field of the wrong type stops `pd`, naming the package and the field. A field Pattern Dump doesn't know is a warning. [Pattern packages](/reference/pattern-packages/) has the messages.
- A key that a `packages` object or the `shell.brand.logo` object doesn't have is refused, with the nearest name.
- `site.host` can't be one of the workbench's names (`localhost`, `127.0.0.1`, `pd.localhost`, `::1`), nor `mcp.localhost` while `mcp.host` is not set.
- An operator `ifCond` doesn't know fails the render, naming it. It used to render the else branch.
- A pattern `.md` whose front matter is never closed stops `pd build`. That includes a component's, a variant's or a folder's `.md` whose first line is a `---` rule with no second `---` line: it was read as front matter with no body, without a word. Close the block, or put front matter above the rule. `pd build` lists each file under `pd build: a pattern .md has problems, so nothing was written:`, such as `src/patterns/atoms/chip/chip.md:1: the frontmatter block opened here is never closed: end it with a line holding only ---`. [Component files](/reference/component-files/#the-md-file) has the rule.

1.0 also adds checks that only warn, so an audit that was clean before can report findings now. `INLINE_STYLE` warns about a template's `style` attribute that sets more than custom properties, and the audit counts it among its defects. `PROPERTY_UNDECLARED` warns about a custom property that no stylesheet or theme declares, and `pd audit` lists it in a section of its own. Warnings don't fail the audit unless you run it with `--strict`. [Diagnostics](/reference/diagnostics/#kinds) has both.

### What else can need an edit

- `pd build --out` is resolved against the folder you run `pd build` in, as `pd export --out` is: `pd build --root x --out y` writes to `./y`, not `x/y`. `build.outDir` and `outDir` stay relative to the root.
- `pd graph`, `pd describe` and `pd affected` leave drafts and scheduled pages out, as `pd build` does, so `pd graph --json` is the build's `api/graph.json`.
- In `api/graph.json`, a `uses-property` edge's `context` is now `inContext`, and a page's `file` and a `renders` edge's `via` start at the project's root. [Relationships](/concepts/relationships/) has the graph.
- The MCP `checks` answer says `from: "last-audit"`, not `"last audit"`.
- `{{getLastNumericId}}` counts the ids a render has minted: 1, 2, 3. It answered `0` for almost every id, so ids built from it repeated; they differ now, and the markup changes with them.
- `lt`, `gt`, `lte`, `gte` and `ifCond` compare two numeric strings as numbers: `(lt "9" "10")` is true now.
- `pattern-dump`'s types declare `defineConfig`, the config types and the answers' types only. A project that imported `validateConfig`, `ConfigError` or another internal name as a type drops it. `DiagnosticKind` no longer lists `CASCADE_WARNING` and `HIGHLIGHT_FALLBACK`, which nothing produced.
- A layout or listing card whose schema declares `sitemap`, `seo` or `author` renames it: they are keys a page sets for the build now. A layout shows the author through `page.author`. [Frontmatter](/reference/frontmatter/#keys-for-the-build) has the keys.
- A page's `author:` names a key of `site.authors`, never a name. Declare each author there, and give the page their key. [Configuration](/reference/configuration/#organisation-and-authors) has the key.
- A symbolic link in the pages, patterns, styles or themes that leads out of the project is left out, and Pattern Dump names it. Copy the file in. [Pattern packages](/reference/pattern-packages/#symbolic-links) has the rule.
- `pd audit`, the Audit tab and the MCP `checks` answer open with what was checked, such as `74 components checked: 20 static defects in 18 of them.` A script that matches the old headline matches the new one; the JSON keeps its shape.
- The text below the front matter of the style guide's `src/patterns/index.md` is shown now: without `shell.start`, as the workbench's introduction, and `pd build` publishes it. Move notes not meant for readers out of it.
- `pd dev` labels each line by its source, such as `[sass]` or `[components]`, not `[dev-server]`, and no longer prints `Listening at`. Its first line is `<pd> pattern-dump <version> · <address>`, and it ends its startup with `[pd] Ready in`. A script that waits for a line waits for the new one.
- Each source's base layer reaches only the documents that show its components. A pattern package's base layer is at `/_pd/base/<package name>.css`, and a component that read its tokens from the skin's base layer needs them in its own design system's `documentBase`.
- The examples' theme control is a radio group. A skin that styled its `select` styles the radio group.
- `redirectFrom` refuses an old route that could name another file than it reads as: one with an empty, `.` or `..` part, a query or fragment, a backslash, whitespace other than a space, a control character, a scheme, a percent-escape that doesn't decode, or an escaped `/`, `.` or `\`. Case, underscores and other escapes are kept. It also refuses an old address of another kind of file, such as `/Downloads/Guide.pdf`, which a static host serves as that file, never as a page that forwards. Fix the route, or forward the address with the host's own redirect rules. [Frontmatter](/reference/frontmatter/#keys-for-the-build) has the rule.
- A symbol set (`requireAssets`) is looked up inside the asset folders only. A set that a symbolic link brings into an asset folder from outside it is no longer found: name its folder in `assets.dir` instead, such as `./node_modules/<package>/icons`. A pattern package's own `patternDump.assets` needs nothing.
- A code block is a `figure.shiki-container.pd-codeblock` now, not a `div`, with its label in a `figcaption`. A skin's rules for `figure`, `figcaption` and `pre`, such as a figure's margin, now reach it, so a skin sets `.pd-codeblock` and its parts back where it wants them, and gives the block its surface on the figure. [Markdown](/reference/markdown/#code-blocks) has the markup.
- A built variant preview moved from `preview/<id>/~<variant>.html` to `preview/<id>~<variant>/index.html`, the address `pd dev` serves, and its `data-component-id` is the variant's own id. The old address isn't redirected: a link, bookmark or embed that points at it needs the new one. [Component files](/reference/component-files/#preview-addresses) has the addresses.
- A symbol image's root `data-*` attributes now reach the page, on a group around the drawing, as its presentation attributes do.
- A `childDefaults` value that is wrong on its own is reported once, on the folder's `index.md`. Its pages no longer repeat it.
- The starter's tag and category partials use `term-title` and `term-description` in place of `page-title` and `page-description`. Only new projects get them.
- Pattern Dump checks accessibility with axe-core 4.14.1. A build can stop on a finding it didn't have before; [Releases](/reference/releases/) lists the rules that changed.

## Upgrading to 0.10

0.10.0 asks one change of a site whose skin's `partials/head` writes a feed link. Pattern Dump now links each page's feeds itself, so a head partial may no longer write one, and a page with such a link fails, in `pd dev` and in the build:

```txt
partials/head: <link rel="alternate" type="application/atom+xml"> is written by Pattern Dump on every page; a head partial must not write it
```

An RSS link gets the same message with `application/rss+xml`, and a link in the `site.head` file gets `site.head (<file>): <link rel="alternate" type="application/atom+xml"> is written by Pattern Dump on every page; the site's head must not write it`, where `<file>` is that file. Remove the link, and set `site.feeds` for the feeds ([Feeds](/reference/feeds/)). Any other alternate link, such as one to a page in another language, stays the skin's.

A date with a time, or written email style, now gets a message that names the day to write, such as `date "<value>" has a time: a page's date is a day, so write the day only, as written: date: <YYYY-MM-DD>`, where `<value>` is the value as written. Such a date was a problem before too, with a message that named no day, so a page that built in 0.9 builds in 0.10.

Two things change in the workbench. The project's `themes.switch` now wins over a pattern package's, and `pd dev` writes a note at start when the two differ: a project that sets `"attribute"` beside a package that asks for `"stylesheet"` now gets `"attribute"` ([Themes](/reference/themes/#configuration)). The theme picker lists the themes by name, the same on every machine; `themes.order` puts some first.

## Upgrading to 0.9

0.9.0 asks one change of a site: a global named `workbenchUrl` is now a config problem.

```txt
"site.globals.workbenchUrl": templates get site.workbenchUrl from Pattern Dump (site.workbenchUrl, or pd dev's own workbench): remove this global and use site.workbenchUrl
```

Pattern Dump now gives templates `site.workbenchUrl` itself: the configured address in `pd build`, and its own workbench in `pd dev`. Remove the global and keep `site.workbenchUrl` in the config. A template that read the global reads the same name, so it needs no change.

Two things look different in the workbench. The Relationships tab's "Style uses" is now "Borrows classes from", and the Nav Rail is at least 19.75rem wide, to hold the full-height button in the viewport row. A class that an `assets.css` file or a template's `<style>` defines is no longer listed as one no stylesheet defines.

## Upgrading to 0.8.2

0.8.2 fixes three things and needs no change to your project. A `pd-` tag can go over several lines, and a fence or inline code in a tag's content can show a `pd-` tag as code ([Placed components](/reference/markdown/#placed-components)). A style guide's `pd build` writes the images that `{{pd-image}}` places in its previews and docs.

## Upgrading to 0.8.1

### Sample data stays in the workbench

A component's sample `.json` no longer reaches a site page. On a page, a component gets only what it is given, its template's defaults (`defaultValue`) and the global data; the workbench, its previews and a page's live examples show it with its sample data as before. The checks that kept sample keys off the pages went with it, so sample data may set any key, and a header or footer in the frame can have sample data of its own. [Layouts](/reference/layouts/#sample-data) has the details.

### Helpers need their arguments

A helper called with too few arguments now fails the render and names itself, such as `defaultValue needs 2 arguments, got 1`, and `and` and `or` refuse a third. A template that showed `[object Object]`, or relied on a comparison quietly being false, fails until you give the helper its arguments.

### axe-core 4.11.4, exactly

The package depends on axe-core 4.11.4 and jsdom 27.4.0 exactly. With another axe-core installed, `pd dev`, `pd build` and `pd audit` stop and name the version to install.

### Reports in your cache folder

The audit report, the diagnostics graph and the other reports moved from the system's temporary folder to your own cache folder. [Run `pd audit`](/guide/check-your-work/#run-pd-audit) has the paths.

### The build refuses more output folders

`--out` and `site.outDir` are checked against everything Pattern Dump reads, the data and scripts folders, the helpers and the site's head file among them. A build whose output overlaps one of them stops, naming it.

### `pd --version`

`pd --version` and `pd -v` print the version installed in the project.

## Upgrading to 0.8

### `storefront` is now `site`

The part of Pattern Dump that builds a website is called the site, and the config follows. The key `storefront` is now `site`, with the same keys inside, except one: the values every page shares, `storefront.site`, are now `site.globals`. Layouts still read them as `{{site.…}}`.

Before:

```ts
export default defineConfig({
  storefront: {
    pagesDir: "./pages",
    site: {
      title: "Acme",
    },
  },
});
```

After:

```ts
export default defineConfig({
  site: {
    pagesDir: "./pages",
    globals: {
      title: "Acme",
    },
  },
});
```

From 0.8 to 0.10, a config with the old names still loaded, read as the new ones, with a warning per key. 1.0 removed them: [Upgrading to 1.0](#upgrading-to-10) has the messages.

The same goes for `pd init`: `--storefront` is now `--with-site` and `--no-storefront` is `--without-site`. The old flags worked until 1.0.

Messages follow too: they name `site.*`, and terminal lines about site pages start with `[site]`, where they started with `[storefront]`.

The config's types are named `Site…`, such as `SiteConfig`. The `Storefront…` names were deprecated aliases until 1.0, which removed them.

### Code colours on site pages

Highlighted code now carries a class per kind of token, `pd-code-<kind>`, in place of generated classes such as `__shiki_17h8wv`. Pattern Dump links `/_pd/code.css` into every site page that shows code, and a site sets the colours from its own tokens with the `--pd-code-<kind>` custom properties. `/_pd/shiki.css` no longer holds token colours: a site that linked it for them links `/_pd/code.css` instead, or nothing, since Pattern Dump links it.

### The audit checks every variant

`pd audit`, the Audit tab and the audit in `pd build` now check every variant under its own id, and a component a handle collision left out of the tree is an entry with a `HANDLE_COLLISION` error. Each variant also counts in a rule's blast radius. An audit that passed in 0.7 can fail in 0.8, and [check your work](/guide/check-your-work/) shows how to read it.

## Upgrading to 0.7

### Component metadata comes from the frontmatter only

A component's `.md` sets its `title`, `description`, `status`, `requireScript` and the other keys only in the `---` block at its top. A `key:` line in the body, or in a file without the block, is text now and sets nothing. A quoted value loses its quotes.

### `requireScript` takes a list

Several scripts are one list:

```md
---
requireScript: [toggle, menu]
---
```

Repeating the `requireScript:` line no longer adds a script: only the last line counts.

### A data variant without a template is reported

A `<name>~<variant>.json` with no `<name>.hbs` to overlay is left out, as before, and is now reported: `pd dev` names it in the terminal and in the Dock's Console tab, where it was dropped without a word.

### `pd build` replaces its output at the end

`pd build` writes into a hidden folder beside each output and replaces the output only when every check has passed. A build that stops leaves the earlier output as it was.

## Before 0.7

Releases before 0.7 have no "Upgrading from" section: what can need an edit is under Changed in each entry, from [0.6.0](/reference/releases/#060-2026-11-18) on down. From 0.5.x, two changes in [0.5.3](/reference/releases/#053) can need one:

- `pd audit` fails when it finds an error, with exit code 1, so a CI step that runs it can fail where it passed before. Correct the errors, or run `pd audit || true` where the step should only report.
- The navigation a layout gets is read-only, and a helper that changes a nav entry stops the render. Copy the entry in the helper before changing it.

## Up to date

The pin is on the new version, the audit and the build pass, and the next release's notes say what changes after that.
