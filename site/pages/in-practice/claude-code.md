---
title: Claude Code on this site
description: Claude Code with MCP on this site's repository: the .mcp.json that starts pd mcp, and what Pattern Dump 1.0.0-rc.0 answers to three questions.
layout: doc
order: 2
---

Claude Code reaches this site's project through Pattern Dump's MCP server. One file in the repository starts it, and from then on Claude Code can ask what a component is, where it is used and what a change to it reaches, before it touches a file.

This page shows the file and three questions, each with the tools Claude Code called, what Pattern Dump 1.0.0-rc.0 answered, and Claude Code's reply, quoted as it gave it. They were asked of this repository as it is published, with the pinned version, each in a session of its own, and Claude Code could use the server's tools only, so every answer comes from the graph. [MCP server](/reference/mcp/) has every tool and option.

## The file

`.mcp.json`, in the repository's root:

```json
{
  "mcpServers": {
    "pattern-dump": {
      "command": "npx",
      "args": ["--no-install", "pd", "mcp", "--root", "site"]
    }
  }
}
```

Claude Code starts `pd mcp` in the repository and talks to it over stdio. `--no-install` keeps `npx` to the Pattern Dump the repository installed ([MCP server](/reference/mcp/#over-stdio-with-pd-mcp) says why). `--root site` points it at the site, not at the style guide: the site's project loads the style guide as a package, so its graph holds both, the components and the pages that use them. `pd mcp` runs the site's `pd dev` inside, so an answer after a save is about the files as they are.

Claude Code asks once before it uses a server from a project's `.mcp.json`.

## What uses atoms/button?

Claude Code called `usage` with `{"id":"atoms/button"}`:

```json
{
  "version": 1,
  "id": "atoms/button",
  "components": [
    "molecules/search-field",
    "organisms/search"
  ],
  "pages": [
    {
      "route": "/search/",
      "how": "tag",
      "through": "organisms/search"
    }
  ]
}
```

Claude Code's reply:

> Two components use `atoms/button`, and one page shows it:
>
> **Components**
> - `molecules/search-field`
> - `organisms/search`
>
> **Pages**
> - `/search/`, which gets the button through `organisms/search` (the page includes it with a tag).
>
> The tool doesn't say which of the two components includes the button directly. `organisms/search` most likely gets it through `molecules/search-field`, but I haven't checked that. If you're planning to change the button, I can run `blast_radius` on it to get the exact include paths and any stylesheets it affects.

The components and the page are right. The rest is not: `usage` lists only the components that include the button directly, so both do. `organisms/search` includes it in its own template, `{{> atoms-button … }}`. The tool's description doesn't say "directly", so the reply guessed.

## What breaks if site-header changes?

Claude Code called `blast_radius` with `{"id":"site-header"}` first. The tool answered with an error and the id to use, `there is no component "site-header" in this project: did you mean "organisms/site-header"?`, and Claude Code called it again with `{"id":"organisms/site-header"}`. The answer is everything the header reaches, each with the path that connects it: 13 components, 3 stylesheets and 58 pages.

The components are `pages/frame`, which includes the header, and the twelve that include the frame: `partials/document` and the eleven layouts. The 58 pages are every page `pd dev` shows, the four drafts in `/articles/` among them, each through its layout. `pd describe` leaves the drafts out and counts 54. One path, for the home page:

```json
{
  "route": "/",
  "path": [
    {
      "from": "component:pages/frame",
      "kind": "includes",
      "to": "component:organisms/site-header"
    },
    {
      "from": "component:layouts/home",
      "kind": "includes",
      "to": "component:pages/frame"
    },
    {
      "from": "page:/",
      "kind": "renders",
      "to": "component:layouts/home"
    }
  ]
}
```

The three stylesheets are `pages/frame.scss`, `base/xray.scss` and `base/document.scss`. None belongs to the header. The first two name its class `.site-header`, and `document.scss` names `.site-header-link`, so a change to the header's markup can change what they style.

Claude Code's reply began:

> Pretty much the whole site. `organisms/site-header` is included only by `pages/frame`, but every layout wraps itself in that frame. So a change to the header shows up on every page.

It then listed the thirteen components, the three stylesheets with the class each one targets, and the 58 pages by section, and said of `document.scss`: "This one is easy to miss, because the class lives in base styles rather than in the header's own stylesheet." Of the layouts, it said: "Seven of those layouts don't render any current page: `categories`, `category`, `component`, `components`, `page`, `tag` and `tags`. They still use the header, so check them in the workbench, not just on the site." `component` and `components` render the component pages, which only `pd build` writes, so `pd dev` has none.

It ended with what to check:

> **Markup or class changes:** check the three stylesheets first, then three pages, one per layout that renders pages: `/` (home), `/articles/` (listing) and any article page.

That list leaves out `layouts/doc`, which renders most of the site's pages, the `/reference/` and `/guide/` pages among them. A fourth page, any of those, belongs on it. Two of the three, `/articles/` and its articles, are drafts here, which `pd build` doesn't publish.

## Which stylesheet styles site-card?

Claude Code called `ownership` with `{"id":"site-card"}`, got `there is no component "site-card" in this project: did you mean "components/site-card", "components/site-cards"?`, and called it again with `{"id":"components/site-card"}`:

```json
{
  "version": 1,
  "id": "components/site-card",
  "stylesheets": [
    {
      "file": "@pattern-dump-docs/styleguide/src/styles/components/site-card.scss",
      "source": "scss"
    }
  ],
  "defines": [
    "site-card",
    "site-card-line",
    "site-card-link",
    "site-card-name"
  ],
  "importsModules": [
    "base/tokens"
  ],
  "stylesClassesOf": [],
  "classesStyledBy": [],
  "borrows": [],
  "unowned": []
}
```

Claude Code's reply:

> `components/site-card` is styled by one stylesheet: **`@pattern-dump-docs/styleguide/src/styles/components/site-card.scss`**.
>
> - **Classes it defines:** `site-card`, `site-card-line`, `site-card-link` and `site-card-name`.
> - **Module it loads:** `base/tokens`.
> - **Styles from elsewhere:** none. No other stylesheet styles site-card's classes, site-card's stylesheet doesn't style any other component's classes, and its template doesn't use classes from other components.
>
> The stylesheet is in the `@pattern-dump-docs/styleguide` package, not in this project's own source. There's also a separate `components/site-cards` (plural) component, in case that's the one you meant.

The same question, asked while 0.9.0 was being built, had a longer answer: `site-card.scss` also defined `site-cards` and `site-cards-list`, the classes of the list the cards sit in, which is a component of its own. The list's rules now live in `site-cards.scss`, so each component's stylesheet styles only its own.

## Before handing over

`affected` takes the components or files a change touched and gives back what to check. For a change to the card:

```sh
npx pd affected components/site-card
```

```text
Changed: components/site-card
  2 components: components/site-card, components/site-cards
  2 pages: /, /in-practice/
```

The home page and In practice are the two pages that show the cards, so those are the pages to look at before the change goes out.
