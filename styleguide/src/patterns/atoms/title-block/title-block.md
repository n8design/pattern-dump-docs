---
title: Title block
description: A figure's name and Pattern Dump's version, set like a drawing's title block.
status: stable
---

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

There is no Scale, unlike the drawings: a table has no scale.

It is a `<dl>`, a name and its value per cell, without the base layer's definition-list look (no hairline, no
indent).
