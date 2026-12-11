---
title: Data cascade
description: The data a component renders with, layer over layer, for a variant and for an include.
visibility: private
---

Private: drawn for one page of these docs, not a part to reuse.

On [Components](/concepts/components/#data-cascade). Two tables, one above the other at every width: the
columns are the same keys, but the layers aren't (three in the first, two in the second), so their rows don't
correspond. The caption and the text call them the first and the second table. Each layer is a
row group (`tbody`) named by its source (`th scope="rowgroup"`), and what the component renders with is the
`tfoot`, under a double rule, as the sum under a column of figures. No accent: no one value is what the figure is
about.
