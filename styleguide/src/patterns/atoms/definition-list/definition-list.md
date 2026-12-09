---
title: Definition list
description: A definition list pairs terms with what is said about them, as a reference page lists the keys of a config.
seo:
  description: A definition list pairs terms with what is said about them, as a reference page lists the keys of a config, each with its type and what it does.
status: stable
kiosk: true
---

A definition list pairs terms with what is said about them, as a reference page lists the keys of a config.

## When to use

- For terms and what each one means or does, such as config keys or command options.

## When not to use

- For steps in order: that is a numbered list.
- For items of one kind with nothing to say about each: that is a bullet list.

## Do

- Write the term as code when it is code.
- Give each aspect of a term a statement of its own.

## Don't

- Don't put several aspects into one long statement.

## Accessibility

- It is a plain `<dl>`, so assistive technology reads each term with its statements.
- The hairline beside the statements is drawn by CSS only; the structure is in the markup.

<!-- pd:workbench -->
## How it is built

A plain `<dl>`, styled in the base layer (`base/definition-list.scss`) with no classes, so markdown and templates get
it as they write it.

- **`dt`**, the term, usually inline code: on its own line at the heading weight, 1.5rem above it from the entry
  before.
- **`dd`**, each statement about the term: 0.5rem below the term, 0.375rem between statements, indented 1.25rem with
  one hairline at the inline start running down all of a term's statements, as the aside's blocks have.
- **Loose and tight output look the same:** a `p` inside a `dd` (as markdown writes a loose list) has no margin of its
  own. `build.audit` here is written that way, `outDir` and `sourceDir` without.

```pattern atoms/definition-list
```
<!-- /pd:workbench -->
