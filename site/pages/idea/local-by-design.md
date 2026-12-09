---
title: Local by design
description: Pattern Dump runs on your machine and sends nothing anywhere: no telemetry, usage data or crash reports, and no network requests of its own.
layout: doc
order: 3
---

Pattern Dump runs on your machine. It sends no telemetry, usage data or crash reports, and it makes no network requests of its own.

`pd dev` listens on `127.0.0.1` only, so only your own machine reaches it. The workbench, live reload and the MCP server are parts of that server, and `pd mcp` answers over its own input and output. `pd build` starts a server of the same kind for as long as it runs, and reads the pages from it.

## When the network is involved

Some commands start other tools, and your own files can name other addresses:

`pd init`
: Runs `npm install` in the new project, unless you pass `--no-install`, and with `--styleguide` installs that style guide too. npm fetches the packages from its registry: that is npm, not Pattern Dump. The `git init` it runs for a new repository stays on your machine.

Page dates
: When a page needs a date from git, `pd build` and `pd dev` read it with `git log` and `git status`, on your machine. Reading the status writes nothing into the repository and runs no program its config names ([Dates from git](/reference/collections-and-queries/#dates-from-git)).

A browser
: `pd build --browser`, `pd social` and the link-preview cards in `pd dev` start the project's own Chromium, from Playwright, when the project has installed it. It runs headless on your machine and opens the pages from Pattern Dump's local server.

Search
: `pd build` indexes the pages with the project's own Pagefind, on your machine.

Your own templates
: An image, a font, a stylesheet or a script that a template or the config names by another address, such as a `globalScripts` entry with a URL, is loaded from there by whatever shows the page: the workbench, a browser or Chromium.

A feature that ever needs the network will be opt-in, documented and off by default.

## Not part of the tool

This website, pattern-dump.design, is separate from the tool. It measures its visits with Ahrefs Web Analytics, which sets no cookies and stores nothing in your browser. It sends the address of each page you open, the page you came from, your browser's language, your screen size and the links you follow to other sites; [Credits & legal](/credits/#legal--publisher) has the rest. Editors, extensions and agents you use with Pattern Dump have their own settings for what they send.
