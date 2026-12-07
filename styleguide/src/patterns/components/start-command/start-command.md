---
title: Start command
requireScript: [copy-button]
---

The command that starts a project, for the home page's `start` region. A fence can't name a region, so this tag
carries it: `<pd-components-start-command region="start">` holds one fenced code block, and the block is Pattern
Dump's own, with its label, its Copy button and "Copied", as every code block on the site (`base/code-block.scss`).
The component adds no markup and no styles of its own.

````md
<pd-components-start-command region="start">
```sh
npx pattern-dump@latest init
```
</pd-components-start-command>
````
