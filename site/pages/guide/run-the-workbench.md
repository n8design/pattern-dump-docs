---
title: Run the workbench
description: Start pd dev and find your way around the workbench, the part of Pattern Dump where your components render, with their docs, themes and checks beside them.
layout: doc
order: 3
---

A style guide on disk is a folder of templates and stylesheets. To see the components, you run the workbench: Pattern Dump's own interface, which `pd dev` runs on your machine while you work.

This step starts it, names its four regions and shows two of its pickers: themes and colour vision.

## Start the workbench

In the project folder, run:

```sh
npm run dev
```

The `dev` script that `pd init` wrote runs `pd dev`. When it is ready, it prints where to open the site and the workbench:

```text
<pd> pattern-dump 1.0.0 · http://127.0.0.1:4000
[sass] SCSS compiled (dependency tracker ready)
[site] Website:   http://live.localhost:4000/
[pd] Workbench: http://pd.localhost:4000/
[mcp] MCP:       http://mcp.localhost:4000/ (or http://localhost:4000/mcp)
[site] Search: the index is built by pd build, so the site's search finds nothing in pd dev
[pd] Ready in 250ms, 30 components
```

`pd dev` clears the screen once at start, so npm's own lines stay in the scrollback above it. The first line names the version and the address, and each line after it starts with where it comes from, such as `[sass]` or `[site]`. The last line counts the components `pd dev` found, variants not included: the starter's four (the button, the search field, its input and the example page) and the site's 26 (seven components, eleven layouts, four partials and four views).

Each source has its label:

`[ts]`
: Scripts: `globalScripts`, `requireScript`, and a package's TypeScript helpers it skipped.

`[sass]`
: Stylesheets, themes and the base layer.

`[components]`
: Templates, data, docs, helpers, pattern packages, handle collisions and render errors.

`[reload]`
: The file watcher itself, a reload with no single source, and a change to the config.

`[site]`
: The site: its address, pages, mounts and search.

`[images]`
: Images, symbols and hidden asset folders.

`[audit]`
: The audit, when a request had to wait for it.

`[mcp]`
: The MCP server's address.

`[pd]`
: The workbench's address, `Ready in`, the config and request errors.

In a terminal that shows colour, `[ts]` is blue, `[sass]` magenta, `[components]` cyan and `[reload]` orange, and a warning's text is yellow and an error's red. Node decides whether there is colour, from the terminal and the variables `FORCE_COLOR` and `NO_COLOR`.

Open the workbench at `http://pd.localhost:4000/` in a browser. `pd dev` listens on `127.0.0.1` only, so only your own machine reaches it.

### Ports

`pd dev` uses two ports: one for the workbench, and one for live reload, the connection that updates an open page. Each has a flag:

`--port <n>`
: The workbench's port. Without the flag, the `PD_PORT` environment variable, else `4000`.

`--ws-port <n>`
: The live-reload port. Without the flag, the `PD_WS_PORT` environment variable, else the workbench's port plus 1.

Inside the project, `npx pd` runs the same command as the script, with flags of your own:

```sh
npx pd dev --port 4100
```

A flag takes a whole number from 0 to 65535. Port `0` takes any free port. Anything else stops `pd dev` with exit code 1, with the message `[pd] Error: --port must be a port number (got "<value>")` (with `--ws-port` for that flag) and the usage after it, where `<value>` is what you typed. The two environment variables are not checked this way.

### When a port is taken

Before it binds its ports, `pd dev` checks the live-reload port first, then the workbench's, on `127.0.0.1` and on `::1`. When a server answers on either, it stops with exit code 1, and no stack trace. Most often that server is another `pd dev` still running. If you read these docs on your own machine, their server already uses 4000 and 4001. With one already on the default ports, a second prints:

```text
[pd] Port 4001 is already in use, so live reload cannot start. Another `pd dev` is probably still running: stop it, or start this one on other ports:
  pd dev --port 4100   (live reload then uses 4101)
```

When the workbench's port is the taken one, the message says `so the workbench cannot start`. The suggested port is the workbench's plus 100. When the taken port is a live-reload port you chose yourself, with `--ws-port` or `PD_WS_PORT`, the suggestion is `pd dev --ws-port <a free port>` instead.

### Host names

`pd dev` answers only to its own host names, at its own port, in any case: `localhost`, `127.0.0.1`, `pd.localhost` and `mcp.localhost`. A request for any other name, or with none, gets `403` and `Forbidden: this server answers only to its own host names`. Live reload accepts a connection only from an `http:` page on one of those names at that port, or from a connection that names no origin.

An address that can't be read as a URL gets `400` and `Bad Request: the address can't be read as a URL`. A request that fails in any other way gets `500` and `Internal Server Error`, with the error named in the terminal, and `pd dev` keeps running.

With a site, as in this project, one `pd dev` runs both, told apart by host name:

`http://live.localhost:4000/`
: The site. `site.host` in the config changes the name.

`http://pd.localhost:4000/`
: The workbench.

`http://localhost:4000/`, `http://127.0.0.1:4000/`
: The workbench too.

`http://mcp.localhost:4000/`
: The MCP server, where an agent such as Claude Code asks about your project: what a component accepts, where it is used, what a change reaches. `http://localhost:4000/mcp` is the same server, for a client that doesn't resolve `*.localhost` names. [MCP server](/reference/mcp/) shows how a client connects.

Chromium and Firefox resolve `*.localhost` names themselves. Safari asks the system, which can answer with the IPv6 address `::1` first, where `pd dev` doesn't listen. If a `*.localhost` address doesn't load in Safari, add the names to `/etc/hosts`, with your `site.host` in place of `live.localhost` if you set one:

```txt
127.0.0.1  live.localhost pd.localhost mcp.localhost
```

This concerns `pd dev` only: a built site has a host of its own.

The `Search:` line at startup comes with site search: the site's search finds pages once `pd build` has indexed them. A project without a site prints `[pd] Workbench: http://localhost:<port>/` in place of the `Website:` and `Workbench:` lines, and `live.localhost` is not one of its names.

## Find your way around

![The workbench with the Nav Rail on the left, a note component on the Stage in the middle, its documentation in the Inspector on the right, and the Dock below the Stage.](/assets/screenshots/workbench-overview.webp "The four regions of the workbench, here on this site's own style guide: Nav Rail, Stage, Inspector and Dock.")

The workbench has four regions:

Nav Rail
: Your style guide's title, from `shell.brand.title` in the config, and the tree of your components, folder by folder. With `shell.brand.logo` set, the logo shows in place of the title.
: With a site, as in this project, the site's layouts, partials and views sit after your own folders, in a folder called Site that starts closed.
: Above the search field, Tokens opens the Tokens view on the Stage: every design token, with its value in each theme. [Design tokens](/reference/design-tokens/#in-the-workbench) describes it.
: It also holds the theme picker, Accessibility, and a status for the connection to `pd dev`: "Connected" while it runs, "disconnected" when the connection drops.

Stage
: The preview of the component you select, or the gallery of a folder: its public components, each in a preview of its own. A component sits 1rem in from the Stage's edge, on its theme's background; a full layout or a partial fills it. `shell.inset` sets the space.

Inspector
: Four tabs. Docs shows the component's documentation, with live examples. Relationships shows what the component includes, what includes it, and which stylesheets style it; for a layout of a site, it also lists the pages that render with it. Tokens lists the design tokens the component reads, with their values and descriptions. Audit holds the audit of every component and every variant, the same report `pd audit` writes.

Dock
: Six tabs. Source shows the component's template, Data its `.json` file and Schema its `.schema.json` file; Data and Schema show only when the component has the file. Each has a button that copies it. HTML shows the markup the component renders. Diagnostics lists what Pattern Dump finds in the component on the Stage, the accessibility checks that need a browser included; those run only while the tab is open. The Console tab shows the messages from `pd dev`: a warning starts with `Warning: `, such as a data variant left out because it has no template to overlay, and an error is shown in red.

The Nav Rail's viewport controls size the preview: Fit, Fit content, Mobile, Tablet and Desktop. Beside them, Full height switches the preview on the Stage between filling the Stage and being as tall as its content, for this view only. The choice is in the address, as `?layout=full` or `?layout=centered`, so a link shows the same view. It is dropped when you open another component, and nothing is saved. The [preview layout](/reference/component-files/#preview-layout) sets how a component is shown by default.

The filters, under Filter below the search field, show or hide parts of the tree: Show private, Show deprecated and Show removed, and Show packages when the project uses pattern packages.

Two buttons at the foot of the Nav Rail, under Interface, show and hide the Inspector and the Dock. On a first visit in a wide window, both are open. Beside them, Colours sets the workbench's own look: Auto, the default, follows your system's light or dark setting and names it, as in "Auto (dark)", while Light and Dark keep the workbench in one scheme. The workbench keeps these choices in the browser.

Every view has its own address, so a link, a reload and the browser's Back button work. A Pattern Lab link, such as `/#/atoms/button`, opens the same view. An address that names no component or folder says so, and lists the closest matches.

The workbench opens with nothing on the Stage until you pick a component. To open it on one, name the component in the config as `shell.start`, such as `layouts/home`. The [configuration reference](/reference/configuration/#workbench) has the key.

## Switch themes

The theme picker switches the previews between your themes, and only them: the Nav Rail, the Inspector and the Dock keep their own look, which Colours sets. The starter has two, `light` and `dark`, and `light` is the default, set by `themes.default` in the config. A theme applies to the preview on the Stage and to every preview in a folder's gallery.

![The theme picker open at the top of the Nav Rail, with a chip for each of three themes: ABC on dark, ABC on light, and a light and a dark ground side by side. A button is on the Stage.](/assets/screenshots/workbench-theme-picker.webp "The theme picker opens above Accessibility in the Nav Rail. This site's style guide has three themes; the starter has two.")

Each theme shows as a chip with a strip of swatches: the values of the custom properties that `themes.swatch.slots` names. The starter names `--color-surface`, `--color-primary` and `--color-text`. A theme that sets none of them shows the scheme it declares with `color-scheme` instead, as the themes of this site's style guide do: "ABC" in light or dark, or both grounds side by side for `light dark`. The [themes reference](/reference/themes/#the-theme-picker) has the rules.

The choice is stored in the browser's `localStorage`. Until you pick one, the project's default applies, and a later change of the default carries through. `?theme=<name>` on a workbench address picks a theme once, when it names a known one: the theme is then stored, and the parameter is removed from the address. An unknown name stays in the address and changes nothing. With no theme at all, the picker reads "(no theme)". The [themes reference](/reference/themes/#the-theme-picker) has the details.

## Simulate colour vision

Accessibility, in the Nav Rail, simulates colour-vision deficiencies on the preview on the Stage. Pick None, Protanopia, Deuteranopia, Tritanopia or Achromatopsia, then set the severity from 0 to 1, in steps of 0.01. The slider works once a type other than None is picked.

The simulation is a filter on the preview (an SVG `feColorMatrix`), so your markup and CSS stay as they are. The choice is kept in the workbench's address, as `?cvd=`, so a link carries it, and the browser doesn't store it.

Safari doesn't apply the filter to a preview that scrolls, or that has fixed or animated parts, so such a preview keeps its own colours there: [WebKit bug 335579](https://bugs.webkit.org/show_bug.cgi?id=335579).

## What reloads

`pd dev` watches your project's files and those of every linked pattern package, and takes most changes while it runs. Each change prints one line in the terminal, labelled by its source.

A template, its data, a stylesheet, a theme, a script or an asset
: The preview on the Stage and the open site pages show the change.

A component's `.md` or a folder's `index.md`
: The Nav Rail's tree updates, since titles, status and order come from it, and so does the component on the Stage.

A component added or removed
: The Nav Rail's tree updates, and every open site page reloads, since a page may place the component.

Global data and helper modules
: Reloaded when the config names them, then the open pages reload. A file that fails to load keeps the last good version in use. The terminal and the open pages say so: `<file>: global data not reloaded, the last good ones are still in use: <file>: <message>`, or `helpers` in place of `global data`. The next good save takes effect.

If a save doesn't show up in the workbench, save the file again. To see what the file watcher did with each save, start `pd dev` with [`PD_DEBUG=1`](/reference/cli/#environment).

## When to restart

Some changes are not taken while `pd dev` runs:

The config
: A change to anything in `pattern-dump.config.ts` but `site.globals` prints `[pd] <file> changed: restart pd dev to load it (only site.globals is taken without a restart)` in the terminal, where `<file>` is the config file, and the workbench shows it as an error notice, without `[pd] `. A config that no longer loads leaves `pd dev` running with the config it has.

Pattern packages
: Installing, updating or adding one, or editing an installed copy, which `pd dev` doesn't watch.

Another file in a helper's folder
: The helper module itself reloads. Any other file in its folder, such as one it imports, asks for a restart: `<file> changed: restart pd dev to load it (a helper's own imports are not reloaded)`.

The [configuration reference](/reference/configuration/#changes-while-pd-dev-runs) lists the config's messages.

## Your workbench

The workbench runs at `http://pd.localhost:4000/`, with the starter's components and the site's in the Nav Rail, and the site at `http://live.localhost:4000/`. Next, [add a component](/guide/add-a-component/) of your own and see it on the Stage.
