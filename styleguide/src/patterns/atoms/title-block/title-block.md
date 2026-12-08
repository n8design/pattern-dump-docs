---
title: Title block
description: A title block names a figure made in HTML and the Pattern Dump version it shows, as the drawings' title blocks do.
status: stable
kiosk: true
---

A title block names a figure made in HTML and the Pattern Dump version it shows, as the drawings' title blocks do.

## When to use

- Under a figure made in HTML, so it carries a title and a version as the drawings do.

## When not to use

- On a drawing: the drawings have a title block of their own.

## Do

- Give it a short name, not a sentence: the caption says what to take from the figure.

## Don't

- Don't type the version: it comes from the installed Pattern Dump.

## Accessibility

- It is a `<dl>`, so each name is read with its value: Title, then the figure's name; Version, then the release.

<!-- pd:workbench -->
## How it is built

The title block of a figure in HTML, such as a table (`figures/`), set like the one in the drawings
(`diagrams/kit.svg`): one compact row in a box ruled in the text colour, the names in small mono above the values.
The title is in Archivo, as the page's headings; the version in mono.

```hbs
{{> atoms-title-block title="Data cascade"}}
```

- **Title:** the thing shown, a short name, not a sentence: the caption says what to take from it.
- **Version:** `PD` and the installed Pattern Dump's version, from the helper `installedPatternDumpVersion`
  (`src/helpers/pattern-dump-version.js`). It reads the same `package.json` as the home page and the drawings, so the
  version is never typed in and changes with every upgrade.

There is no Scale, as in the drawings.

It is a `<dl>`, a name and its value per cell, without the base layer's definition-list look (no hairline, no
indent).
<!-- /pd:workbench -->
