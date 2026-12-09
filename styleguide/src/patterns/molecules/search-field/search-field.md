---
title: Search field
description: A search field is a labelled input with a button that sends the search.
seo:
  description: A search field is a labelled input with a button that sends the search. A draft: in this style guide it shows the words it was sent, not results.
requireScript: [search-field]
status: draft
kiosk: true
---

A search field is a labelled input with a button that sends the search. It is a draft: in this style guide, it shows the words it was sent instead of opening a result page.

## When to use

- For a search form of its own, where the button names the action.

## When not to use

- For the site's search: that is the search component, which shows results from the site's search index.

## Do

- Label the input, even when a placeholder shows a hint.

## Don't

- Don't use the placeholder as the label.

## Accessibility

- The form has the role `search`, and the input has a label of its own.

<!-- pd:workbench -->
## How it is built

Composes two components:

- **`atoms-button`**, included with arguments: `{{> atoms-button label=buttonLabel type="submit" }}`.
- **`molecules-input`**, a *private* sub-component. It lives inside this folder, is marked
  `visibility: private`, and is hidden in the tree until internals are shown.

Both edges appear in the Inspector's **Relationships** tab.

**Behaviour** comes from `src/scripts/search-field.ts`, loaded by `requireScript: [search-field]` in
this file's frontmatter. Every preview that shows a search field loads it, the example page too.
Submit the form: the query appears in the status line instead of the preview navigating away.

```pattern molecules/search-field
```
<!-- /pd:workbench -->
