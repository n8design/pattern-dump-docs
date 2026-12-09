---
title: Grid
seo:
  description: The grid shows a listing as cards side by side, each with the page's image, title and date. Every page in the listing needs an image of its own.
status: stable
kiosk: true
---

The grid shows a listing as cards side by side, each with the page's image, title and date.

## When to use

- For a section whose pages each have an image worth showing.

## When not to use

- When some pages have no image: the listing stops and names them. The list view needs none.

## Do

- Give every page of the listing an image of the same proportions.

## Don't

- Don't use it for a listing whose pages are read by date: the list view shows dates and teasers.

## Accessibility

- The list keeps `role="list"`, so a screen reader still announces it as a list, without bullets.
- Each card's image is decorative (`alt=""`): the title, a heading that links to the page, names it.
- The cards fill the rows in reading order, so what you see and what a screen reader reads go in the same order.

<!-- pd:workbench -->
## How it is built

A listing as a grid of grid cards (`components/grid-card`): image, title and date. For a section's overview:
`view: grid` on the folder's `index.md`. Every page needs an `image:`, since the card requires one; a page without
stops the listing, and the message names it.
<!-- /pd:workbench -->
