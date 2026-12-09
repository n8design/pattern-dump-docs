---
title: Note
seo:
  description: A note is a short aside in the text, between hairlines above and below. Its heading says what kind of note it is; a warning shows in the warning colour.
status: stable
kiosk: true
---

A note is a short aside in the text, between hairlines above and below. Its heading says what kind of note it is, and a warning marks the line above it and its heading in the warning colour.

## When to use

- For something the reader should know beside the text: a caveat, a limit, a warning.

## When not to use

- For the main point of a section: that belongs in the text.

## Do

- Name the kind in the heading, such as "Note" or "Warning".
- Keep it to a few sentences.

## Don't

- Don't place notes one after another.

## Accessibility

- A note is an `aside` with the role `note`, so a screen reader announces it as one.

<!-- pd:workbench -->
## How it is built

A short aside, between hairlines above and below. Its heading says what kind of note it is. A warning (`kind:
"warning"`, the `~warning` variant) turns the line above into a rule in the warning colour, and its heading with
it; the default `kind` is `"note"`. A page places one with values of its own:

```md
<pd-components-note heading="Note">
Text, in **markdown**.
</pd-components-note>

<pd-components-note kind="warning" heading="Warning">
Text, in **markdown**.
</pd-components-note>
```
<!-- /pd:workbench -->
