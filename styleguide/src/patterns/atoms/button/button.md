---
title: Button
description: A button starts an action on the page, such as sending a form.
seo:
  description: A button starts an action on the page, such as sending a form. It comes in two emphases, primary and secondary, and as a button with an icon only.
status: stable
kiosk: true
---

A button starts an action on the page, such as sending a form. It comes in two emphases, primary and secondary, and as a button with an icon only.

## When to use

- For an action on the page: sending, opening, closing, copying.

## When not to use

- To go to another page: that is a link.

## Do

- Give each view one primary button, for its main action.
- Name the action in the label, as a verb.

## Don't

- Don't put two primary buttons side by side.

## Accessibility

- An icon-only button keeps its label as its accessible name.
- `type` is `button` unless the button sends or resets a form.

<!-- pd:workbench -->
## How it is built

Triggers an action. `variant` picks the emphasis.

Two kinds of variant live next to the base component:

- **`button~secondary.json`** only overrides data: same markup, different `label` and `variant`.
- **`button~icon.hbs`** has its own markup: an icon-only button that keeps `label` as its accessible name.

```pattern atoms/button
```

```pattern atoms/button~secondary
```

```pattern atoms/button~icon
```

The base button's markup:

```src-template atoms/button
```
<!-- /pd:workbench -->
