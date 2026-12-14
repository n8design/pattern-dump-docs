---
title: Design system documentation, derived from the code
layout: home
seo:
  title: "Pattern Dump: design system documentation for HTML and CSS"
headline: [Build your design system., Reuse it everywhere., Iterate in one place.]
lede: A design system workbench: components with a contract, documentation derived from the code, and a build that refuses what breaks either. The same components also build sites like this one.
description: Pattern Dump is a design system workbench: components with a contract, a living style guide derived from the code, and a build that refuses what breaks either.
---

<pd-components-start-command region="start">
```sh
npx pattern-dump@latest init
```
</pd-components-start-command>

<pd-components-site-cards region="sites">
<pd-components-site-card title="The demo" image="/assets/screenshots/demo-home.webp" alt="The demo's cover: the title Pattern Dump on a dark plum panel, over waves running from purple to orange." line="A Pattern Dump tour in eleven slides, on Sunset waves." href="/in-practice/demo/" link-label="See how the demo is built" />
<pd-components-site-card title="This site" image="/assets/screenshots/site-page.webp" alt="A reference page: the five sections across the header, a heavy heading, a code block, and On this page down the right." line="These docs, and the style guide they're built from." href="/in-practice/this-site/" link-label="See how this site is built" />
</pd-components-site-cards>

```md title="pages/about.md"
<pd-components-note heading="Note" kind="danger">
The style guide comes first.
</pd-components-note>
```

```txt title="npx pd build"
[site] /about/:
  - about.md:5:36: <pd-components-note>.kind
    must be one of "note", "warning"
    (got "danger")
[pd] Error: pd build: the site has problems,
so nothing was written:
  - /about/: about.md:5:36:
    <pd-components-note>.kind must be one of
    "note", "warning" (got "danger")
```
