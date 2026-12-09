---
title: Breadcrumbs
seo:
  description: Breadcrumbs show where a page sits: Home, each folder above it, then the page itself, each a link but the last, which is the page you are on.
status: stable
kiosk: true
---

Breadcrumbs show where a page sits: Home, each folder above it, then the page itself.

## When to use

- On pages a level or more below Home.

## When not to use

- On the home page, whose trail is empty.

## Do

- Use the folders' titles, so the trail reads like the navigation.

## Don't

- Don't link the current page: it is the trail's last item, as text.

## Accessibility

- The current page is marked with `aria-current="page"`.
- The separators are drawn by CSS, so screen readers don't read them.

<!-- pd:workbench -->
## How it is built

Where the page sits: Home, each folder above it, then the page itself (`aria-current="page"`). The separators are
drawn by CSS, so screen readers don't read them. A layout that declares `page.breadcrumbs` includes it,
`{{#if page.breadcrumbs.length}}{{> molecules-breadcrumbs }}{{/if}}`: the home page has an empty trail and none. The first item says Home whatever the home page's title is, which is written for the browser tab and search results.
<!-- /pd:workbench -->
