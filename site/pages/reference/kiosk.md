---
title: Kiosk (component pages)
description: Kiosk writes a documentation page for each chosen component of a Pattern Dump site: site.kiosk, what a page shows, its layouts and markup, and every problem.
layout: doc
---

```ts
export default defineConfig({
  site: {
    kiosk: {
      path: …,
      sections: …,
      components: …,
      slugs: …,
    },
  },
});
```

Kiosk (component pages) is the part of Pattern Dump that turns a style guide into documentation for readers. With `site.kiosk`, `pd build` writes a page for every component you choose, and an overview of them, as pages of the site. Pattern Dump writes each page from the style guide itself: the live examples, the hand-written part of the component's `.md` and its anatomy from the template. It adds the component's styles and custom properties, what it accepts, and what it is built from and used in. The skin's layouts place the page, so it looks like the rest of the site.

The pages are what `pd build` publishes, not a view to work in: `pd dev` serves none of them. The workbench stays the place to build and check a component.

The live example is this site's own: [its component pages](/components/), written from its style guide. [This style guide](/in-practice/this-style-guide/#its-component-pages) has the keys it sets.

## Turn it on

```ts
export default defineConfig({
  site: {
    kiosk: {
      path: "/components/",
    },
  },
});
```

A component gets a page when its `.md` says so:

```md
---
title: Button
kiosk: true
---
```

`kiosk: true` in a folder's `index.md` gives a page to every component beneath the folder, and a component's own `kiosk: false` opts it out. The nearest flag wins. A private component never gets a page. The starter that `pd init --with-site` writes has the two layouts the pages need, and `site.kiosk` commented out in its config.

## The keys

`site.kiosk`
: An object, with `path` required in it. No default: without it there are no component pages.

`site.kiosk.path`
: A string: the overview's route, which every component page sits under. It starts and ends with `/`, such as `"/components/"`, and is not `"/"`.
: A page's route is the path, then the component's slug. The slug is `slug:` in the component's `.md`, else its entry in `site.kiosk.slugs`, else its name: the id's last segment, without an ordering prefix, in lower case.

`site.kiosk.sections`
: A list of `{ title, folders, components }`, with `title` required and at least one of `folders` and `components`. No default.
: The groups the overview and the navigation show, in this order. `folders` lists id prefixes (`"atoms/inputs"` holds everything under that folder), `components` lists component ids, and a section may have both, so it can group by purpose across folders. Readers see the title, never a folder name.

`site.kiosk.components`
: A list of component ids. No default.
: Components to give a page besides the ones their `.md` flags, for a design system whose files you can't change, such as a pattern package. A component's own `kiosk: false` still wins.

`site.kiosk.slugs`
: An object that maps a component id to its slug, such as `{ "atoms/button": "button" }`. No default.
: For a component whose `.md` can't carry `slug:`. A slug is one URL segment of lower-case letters, digits and dashes.

## The `.md` keys

Three keys of a component's `.md` belong to Kiosk. [Component files](/reference/component-files/#the-md-file) has the others.

`kiosk`
: `true` or `false`.
: In a component's `.md`, gives it a page or keeps it off. In a folder's `index.md`, the same for every component beneath the folder, unless a nearer `index.md` or the component's own `.md` says otherwise.

`kiosk-section`
: Free text: a section's title.
: The section the page is listed in when `site.kiosk.sections` doesn't place it. It may name a section the config doesn't list.

`slug`
: Lower-case letters, digits and dashes.
: The page's URL segment, in place of the component's name.

## Sections

Every section lists its pages A to Z by title. The order of the sections:

1. The sections of `site.kiosk.sections`, in the config's order.
2. The sections only a `.md` names with `kiosk-section:`, A to Z.
3. "Components", for every page in no section.

A section of the config wins over the `.md`'s `kiosk-section:`, and a component's own `kiosk: false` wins over both. A component that two sections of the config hold stops the build.

Without `site.kiosk.sections`, and with no `kiosk-section:` in any `.md`, every page is in "Components". When that is the only section, the pages show no section level: the overview lists the pages under its `h1` without an `h2`, and a page's breadcrumb has the one step "Components". With sections in the config, `pd build` names the pages that are in none of them in one warning (see [Problems](#problems)).

## What a page shows

Every component page has one structure, so a skin arranges it and never rewrites it. The component's title is the only `h1`, each section an `h2`, each variant an `h3`, and every heading has an anchor. In source order:

1. The intro: a breadcrumb, the title with its status as text, the examples' theme control and the default example. Then a notice when the component is deprecated or removed, with the replacement its `deprecated-use` names, a notice when its documentation is missing, and the lead paragraph.
2. "On this page": every `h2`, with the `h3`s beneath it.
3. The hand-written sections of the `.md`, then Variants, Anatomy, Adjust with, Data, and Built from and used in.
4. A link to the component in the style guide, when the site links a workbench (`site.workbenchUrl`).

Variants
: Each variant with its title, its own status when its `.md` sets one, its own text, and its example. A variant without a `.md` of its own shows "No text of its own yet.", and the overview counts it as not documented.

Anatomy
: The template's elements and their classes, down to each component it includes, shown by that component's root class and linked to its page. Beside it, the component's stylesheets and the custom properties it reads.

Adjust with
: The custom properties a user sets to adjust the component, each with the default its `var()` gives. These are the properties no stylesheet or theme declares (a template's `style` attribute may set them), and the ones `styles.allowProperties` lists.

Data
: What the component accepts: its schema as a table. Without a schema, the sample data of its data files.

Built from and used in
: The components it includes and the components that include it, each linked to its page. A component with no page links to the style guide when the site has one, else it is named without a link.

The overview's `h1` is "Components". Under it, a line counts the pages, how many have documentation and a schema, and how many variants have a text of their own. Each page is listed with its status and its description: `description:` from its `.md`, else the first sentence of its lead as plain text.

### Examples

An example is the component's preview in an `iframe`, from the same `/preview/` address the workbench uses, so it links the base layer of the design system the component comes from and none of the skin's. A component whose [preview layout](/reference/component-files/#preview-layout) is `full`, such as a template or a page, is drawn at a desktop width of 80em and scaled to its column, with an "Open full width" link. Without script, it is drawn at the column's width. An example that renders only closed dialogs says so under its frame: "This example is a closed dialog, so it shows nothing until it is opened."

The frame runs the design system's own templates, stylesheets and scripts on the site's origin, without a sandbox, as the workbench's previews do: Pattern Dump trusts them like code, as its [security policy](https://github.com/pattern-dump/pattern-dump/blob/main/SECURITY.md#what-counts) says. The workbench needs frames without a sandbox to track focus, run the accessibility checks and show a full page.

With two or more themes, a theme control changes every example on the page, never the page itself. Examples that the component's `.md` places with a `pattern` block don't follow the control yet: they follow the page's theme ([#160](https://github.com/pattern-dump/pattern-dump/issues/160)). It offers the themes of the source the component comes from (the design system's, never a skin package's). The control is a radio group, one radio per theme with its name and its swatch, the colours the workbench's theme picker shows, so a theme is never told by colour alone. The next component page opens in the theme last chosen, for the rest of the visit in that tab. Without script, the examples show the default theme and the control isn't shown.

## Writing the documentation

A component page shows the hand-written part of the component's `.md`: a lead paragraph that says what the component is, and up to five sections under fixed headings that say how to use it. Everything else on the page comes from the code, so the `.md` doesn't repeat it.

```md
---
title: Facepile
status: stable
---

A row of people, each shown by their avatar with presence.

## When to use

- To show who belongs to something, in less space than a list of names.

## When not to use

- When the reader has to pick one person: use a list of personas.

## Do

- Keep one size within a facepile.

## Don't

- Mix sizes in one row.

## Accessibility

- Each avatar carries the person's name as its text alternative.
```

The lead is the text before the first `##` heading. The headings are matched without case, each is optional, and `Dont` and `Do's` count as `Don't` and `Do`. A section under any other `##` heading is shown after them. A variant's own `.md` holds one or two sentences about it, shown with its example.

A page whose `.md` lacks the lead, "When to use", or both "Do" and "Don't" shows a notice of what is missing. Missing documentation never stops the build.

Leave out what the code already holds, such as the classes, the structure, the data and the variants, and values the CSS decides, such as colours and sizes. Written down, they drift from the code, and the page shows them from the code anyway.

## The layouts

The skin has two layouts for Kiosk. Each declares `title` in its schema, and Pattern Dump writes the page's markup into its `body`.

`layouts/component`
: Each component's page, at `<path><slug>/`. It gets `title`, `description` when it declares it, the page in `body`, and `page.components` and `page.themes`.

`layouts/components`
: The overview, at `<path>`. It gets `title` ("Components") and the overview in `body`.

`page.components`
: The component navigation, which the layout writes: a list of sections, each `{ title, route, components }`, and each page in it `{ title, route, status, current }`. A section's `route` is its place in the overview, or the overview itself when "Components" is the only section.
: Put `data-status="{{status}}"` on each link, and the status in words for a deprecated or removed page: a strikethrough alone isn't read out.

`page.themes`
: The examples' themes as data, each `{ name, swatch, default }`, for a skin that shows them in a pattern of its own. The control that switches the examples stays the one in the page's body.

A checkbox with `data-remember="<name>"` keeps its state in the browser across visits, as the workbench's "Show private" does. The starter's component layout has two, "Show deprecated" and "Show removed", and its stylesheet applies them with `:has()`, so they filter without script. A declared navigation can link the overview with an `href` entry for `site.kiosk.path`: that entry is current on the overview and on every component page.

[Layouts](/reference/layouts/#page-data) has the page keys every layout can declare.

## The markup

Pattern Dump writes a component page's body and the overview in one fixed markup. Its classes are part of the API: a skin styles them with its own CSS and never needs to change a template for it. Every class starts with `component-`, and the site's class check knows them all.

The page
: `article.component-page`, holding the intro, "On this page" and `div.component-body`.

The intro
: `header.component-intro`: the breadcrumb `nav.component-crumbs`, then `div.component-title` with the `h1` and `p.component-status`.

The theme control
: `fieldset.component-theme`, with the id `component-theme` and a `legend`. Each theme is a `label.component-theme-option` with a radio, `span.component-theme-swatch` and `span.component-theme-name`. The swatch is one `svg` per colour, sized, filled and outlined in grey by its attributes, so it shows without CSS; a rule of the skin's wins over each.

An example
: `figure.component-example` with the `iframe`. A full-width one adds `.component-example-wide` and wraps the frame in `div.component-example-stage`. A closed dialog's note is `span.component-example-closed` in the `figcaption`.

The notices
: `p.component-notice` with `.component-notice-deprecated`, `.component-notice-removed` or `.component-notice-missing`.

The lead
: `div.component-lead`.

On this page
: `nav.component-toc`, its title `p.component-toc-title`, then nested `ol` lists.

The sections
: A `section` per `h2`. Side-by-side pairs, such as Do and Don't, are in `div.component-pair`.

Variants
: `div.component-variants`, each variant a `section.component-variant`, and `p.component-fallback` where it has no text of its own.

Anatomy
: `div.component-anatomy` and `div.component-styles`. In the tree: `code.component-anatomy-tag`, `code.component-anatomy-class`, `span.component-anatomy-note`, `span.component-anatomy-block` and `li.component-anatomy-include`.

Adjust with
: `dl.component-api`.

Data
: `div.component-data-wrap` around `table.component-data`. Each cell's label is `span.component-cell-label`, an empty value `span.component-none`.

The style guide link
: `p.component-styleguide-link`. A part linked into the style guide carries `span.component-where`.

The overview
: `article.component-overview` with `p.component-coverage` and `ul.component-list`, each entry with `span.component-status` and `span.component-description`.

Text only for screen readers is in `span.component-visually-hidden`: the skin hides it visually, as the starter's stylesheets do. The navigation is the layout's own markup, from `page.components`.

## Problems

Each of these stops `pd build`. In the messages, `<id>` is a component id, `<n>` a section's place in `site.kiosk.sections`, counted from 0.

The skin has no layout for the pages
: `site.kiosk asks for component pages, but the skin has no layout "component" (each component's page): add layouts/component, or mark a page or template pattern with "x-pd-layout": "component"`, and the same for `"components"` (the overview of the component pages).

The layout declares no title
: `<layout>: a component page's title is the component's, so the layout declares "title"`.

Two components have one slug
: `atoms/card and molecules/card would both have the component page /components/card/: give one of them a slug (slug: in its .md, or site.kiosk.slugs for a pattern package's component)`.

A slug that is not one segment
: `<id>: slug "<slug>" must be one URL segment of lower-case letters, digits and dashes, such as "button"`.

A page's route is the site's already
: `the component page of atoms/a would be at /components/a/, which is the page /components/a/ (components/a.md): move that, or give the component pages another path (site.kiosk.path)`.

A listed id is no component
: `site.kiosk.components lists "atoms/buton", which is no component: did you mean "atoms/button"?`. A section's `components` are checked the same way, named as `site.kiosk.sections[<n>].components`.

A listed component is private
: `site.kiosk.components lists "<id>", which is private: a private component gets no page`.

A slug for a component without a page
: `site.kiosk.slugs names "<id>", which has no page (it isn't curated)`.

A component in two sections
: `atoms/tooltip is in more than one section, "Forms" and "Overlays": list it in one (site.kiosk.sections)`.

These never stop the build. `pd build` says each once, naming the pages:

Pages in no section
: `warning: 2 component pages are in no section of site.kiosk.sections, so they are listed last, under "Components": atoms/badge, atoms/zebra`.

Pages without documentation
: `warning: <count> component pages have no documentation yet (what it is, when to use it, do's and don'ts): <routes>`.

Headings outside the documentation model
: `<count> component pages have headings outside the documentation model (When to use, When not to use, Do, Don't, Accessibility), shown after it: <routes>`.

The config's own checks name the key: `"site.kiosk.path" must be a route below the site's root that starts and ends with "/", such as "/components/"`, `"site.kiosk.sections[<n>]" must list folders, components or both, such as { title: "Forms", folders: ["atoms/inputs"], components: ["molecules/field"] }`, and `"site.kiosk.slugs.<id>" must be one URL segment of lower-case letters, digits and dashes, such as "button"`.
