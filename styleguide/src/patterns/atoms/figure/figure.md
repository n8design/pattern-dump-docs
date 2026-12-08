---
title: Figure
description: A figure is an image, a drawing or a table with a caption that says what to take from it.
status: stable
kiosk: true
---

A figure is an image, a drawing or a table with a caption that says what to take from it. The page numbers its figures in order, and on a narrow screen a drawing too small to read gets an Enlarge button.

## When to use

- For an image, a drawing or a table that makes a point the text refers to.

## When not to use

- For decoration: an image without a caption stays an image and isn't numbered.

## Do

- Say in the caption what the reader should take from the figure.
- Write alt text that says what it shows.

## Don't

- Don't write the number into the caption: the page writes it.

## Accessibility

- Enlarge opens the drawing in a full-screen dialog that Close, Esc and the back gesture close, and focus returns to the button.

<!-- pd:workbench -->
## How it is built

Pattern Dump writes the figure itself, from the markdown: an image with a title, on a line of its own, is a
`<figure class="doc-figure">` with the title as its `<figcaption>`. A symbol image (`![Alt](#stem "Caption")`) and an
image from the assets (`![Alt](/assets/… "Caption")`) both become one. Without a title, an image stays an image, and
isn't numbered.

```md
![What the image shows](/assets/screenshots/workbench-component-preview.webp "What it shows and why it is there")
```

The styles are this entry's (`atoms/figure.scss`), so a page that has a figure links them:

- **Numbered in the article:** the caption starts with "Fig. 1:", "Fig. 2:", in the page's order, counted afresh in
  each article. The number is generated, never written in the caption.
- **The caption** is in Georgia, upright, muted, a little smaller than the text, 0.875rem below the image: the look
  of a figure in a paper or a textbook. "Fig. n:" is at the semibold weight, in the text colour.
- **A live example** (a `pattern` fence, `figure.doc-example`) is a figure too: numbered with the images, its caption
  set the same way. Its frame and variants are in the base layer (`base/doc-example.scss`).

**A table as a figure** (`figures/`): included as a block, `{{#> atoms-figure caption=caption}}…{{/atoms-figure}}`,
the figure holds the block in place of the image, with the same caption and number. The table's look is in the base
layer (`base/doc-table.scss`).

**Enlarge, for drawings on a narrow screen** (`src/scripts/figure-enlarge.ts`, loaded on every site page by
`pages/frame`): a symbol image is drawn at the column's width, so on a phone its text shrinks. Per figure, the script
works out the drawing's effective text size, its smallest text times its scale (rendered width over viewBox width).
Below 12 px, at the default text size and scaled with the reader's, the figure gets an "Enlarge" button on a row of
its own between the drawing and the caption; at or above it, nothing changes. It checks again on every resize and
rotation. At 1280 px the kit's drawings are at their natural width, so desktop shows no button.

- The button's name is "Enlarge" and the drawing's title (the value under "Title" in its title block, or a chart's
  title). Tapping the drawing opens it too, for a pointer only: the drawing stays an image, not a second control.
- It opens a full-screen `<dialog>` (`showModal()`): a bar with the title, "Rotate or pinch to zoom" and Close (the
  menu's X, 2.75rem), and the drawing at its natural size in an area that scrolls both ways. The same symbol is used
  again with `<use>`; nothing is copied. Pinch-zoom is left to the browser. Close, Esc and the back gesture close it,
  and the focus goes back to the button. Sideways on a phone, the bar is one line.
- The row is reserved before the script runs (a container query in `atoms/figure.scss`, the same rule for the kit's
  drawings), so the caption doesn't move. Without scripting there is no row and no button.

The template here only shows the figure in the workbench. In x-ray, every `figure.doc-figure` on a page is labelled
`atoms/figure`.

```pattern atoms/figure
```
<!-- /pd:workbench -->
