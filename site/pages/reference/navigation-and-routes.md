---
title: Navigation and routes
description: File based routing in Pattern Dump: how a page's file names its address, the navigation, from the pages folder or declared, redirects and the 404 page.
layout: doc
---

```txt
pages/index.md            /
pages/about.md            /about/
pages/guides/index.md     /guides/
pages/guides/setup.md     /guides/setup/
pages/404.md              /404.html
```

Every `.md` file in `site.pagesDir` is a page, at the address its path names: file based routing, with no key in the frontmatter that changes it. The navigation is built from the same files. Navigations of your own, such as a footer's, are declared in the config.

## Routes

A page's route is its path without `.md`, with `index` dropped, between slashes. A file or folder whose name starts with `.` is skipped, and `404.md` at the top is the 404 page. There is no `slug`, `permalink` or `url` key; such a key is an ordinary layout key.

`site.pagesDir` is not a `pages` folder among the patterns, such as the starter's `src/patterns/pages/`: that one holds page-sized components shown in the workbench, while `site.pagesDir` holds the site's pages. A markdown file from outside the pages folder can be a page too, at the route [`site.pages`](/reference/configuration/#pages-from-other-folders) gives it.

A file or folder name is lowercase letters, digits and hyphens, and a page's file ends in `.md`:

A folder with another name
: `<path>/: a folder name is part of the URL, so it is lowercase letters, digits and hyphens only`. The folder is not read.

A file with another name
: `<path>: a page's file name is part of the URL, so it is lowercase letters, digits and hyphens only, then .md`.

A file that isn't markdown
: `<path> is not a page: only .md files belong in the pages folder (images and other files go in the project's assets)`.

No home page
: `there is no home page: the pages folder needs an index.md at its top, the page at /`, an empty folder too.

A folder of pages without its own page
: `the folder <path>/ holds pages but has no index.md: it needs one, as the folder's own page`.

Two files for one route
: `<a> and <b> are both the page at <route>`.

No pages folder
: `the pages folder <dir> does not exist`, also when the path is a file.

A symbolic link that leads out of the project
: `<path> is a link to <target>, outside the project: Pattern Dump reads only files inside the project, so it is left out; copy the file in, or remove the link`. A link that leads to nothing says `to nothing`, and one that leads to a folder it is in says `to <target>, a folder it is in itself`, in place of `to <target>, outside the project`. A link inside the project is read as the file or folder it leads to.

A page where the workbench is published
: `<path>: the page <route> is at <wbPath>, where the workbench is published on this host (site.workbenchUrl), so the workbench would overwrite it there` (or `under`), matched by whole segments.

A problem of the pages folder fails every page, each with the folder's problems and status 500.

### Serving

`pd dev` serves `/about` as `/about/`. An address that ends in a file extension, such as `.html`, is not a page and gets the 404 page, except `/404.html` itself and a mounted file ([Mounts](#mounts)). Every address without a page, a generated page or a redirect gets the 404 page with status 404, and so does a page deleted between reading the folder and the request (`there is no page at <route>`). `pd build` writes each page as `<route>/index.html`, and the 404 page as `/404.html`.

### The base path

The path in `site.url` is the path the site is published under. Pattern Dump puts it in front of every root-relative address on the way out, in `pd dev` and in `pd build`, in:

- the attributes `href`, `src`, `srcset`, `imagesrcset`, `poster`, `action`, `formaction`, `<object data>` and `xlink:href`;
- a refresh's `url=`;
- style attributes, `<style>`, CSS `url()` and `@import`. Text, comments, scripts, `data-*` attributes, other hosts, relative addresses and addresses into a workbench on the same host are left alone, and an address that has the base already is prefixed again.

A root-relative address outside the base path
: `<p> is outside <base>, the path the site is published under (site.url)`, with a hint when it was written with the base already.

In `pd dev`, under a base path, the host's root and the path without its last slash answer 302 to the path, and any other address outside it gets the 404 page.

## The navigation

The navigation is one level deep: the top-level pages and folders, and each folder's direct pages and subfolders, by their `index.md`, as `children`. Deeper pages exist at their routes but are not in it. A page joins it when its file is added, at the top level or one folder down, with no other change.

An entry is `{ route, title, description?, children? }`, with `description` only when the page's frontmatter has one. A page with no `title` is titled by its route. A layout gets it as `nav`, with `current: true` on every entry whose route is the page's.

`order`
: Ranks a page or folder among its siblings, lower first; default 0. Ties go by list position, then by name, with numbers compared as numbers. On a folder's `index.md`, a list orders the folder's children by name, with `...` where the unnamed ones go, else last; a child's own number wins over the list. The root `index.md` is both Home, ranked by its own number, and the list for the top level, where Home is named `index`.

`nav: false`
: Leaves the page out of the navigation, its folder's `children`, and `prev` and `next`, whose neighbours then link past it. The page still renders, is searchable, and is in the sitemap and `llms.txt`. On a folder's `index.md`, it leaves out the folder and its pages.

### `/api/pages`

`GET /api/pages` on the site's host gives `{ pages, nav }`. Each page has `route`, `title` (its `title`, else its route) and `layout`, and where they apply `layoutFrom` (the `index.md` whose `childLayout` or `childDefaults.layout` it took), `defaultsFrom` (each defaulted key with its `index.md`) and `redirectFrom`. The pages are in the order of the navigation's two levels, a page with `nav: false` where it would be, then the pages those levels don't reach, by path, then the generated tag and category pages. With a problem in the pages folder it answers 500 with `{ error }`. `/api/pages` is an aid for debugging, not an interface for scripts: its answer may change in any release.

The workbench shows the same for a layout: its Relationships tab lists, under Pages, each page that renders with it and where the page got its layout. A page is listed by its file, followed by `(its own layout)`, `(the default layout)` or `(childLayout of <index.md>)`. A generated page is listed by its route, such as `<route> (the page of the tag "<term>", from site.tagPages)`. A layout no page uses says `No page renders with it.`

## Declared navigations

```ts
export default defineConfig({
  site: {
    globals: {
      navigations: {
        footer: [
          {
            page: "about.md",
          },
          {
            href: "<url>",
            label: "<label>",
          },
        ],
      },
    },
  },
});
```

`site.globals.navigations` holds named lists. An entry is one of four:

`{ page, label? }`
: A page, by its path in the pages folder. The label defaults to the page's title, else its route.

`{ page, label?, children }`
: A page that is a parent too: the page's link, with its children below it. `children` is a list of entries, or `"folder"`, which lists the folder's pages in their navigation order, so a page added to the folder appears with no change to the config.
: `"folder"` works only on a folder's `index.md`, and is one level deep, as the navigation is: a subfolder is its `index.md`, a link with nothing below it. A page with `nav: false` is left out, and so is a draft in `pd build`.

`{ href, label }`
: A link: `http(s)://`, `mailto:` or a path from the root (`/…`, not `//host`). Never current, except an entry for the path of [Kiosk (component pages)](/reference/kiosk/), `site.kiosk.path`, which is current on the overview and on every component page. The component pages aren't in the pages folder, so this is how a navigation links them.

`{ label, children }`
: A group, nested to any depth.

```ts
export default defineConfig({
  site: {
    globals: {
      navigations: {
        footer: [
          {
            page: "guides/index.md",
            children: "folder",
          },
          {
            href: "/components/",
            label: "Components",
          },
        ],
      },
    },
  },
});
```

No other key is allowed. A layout gets each as `site.navigations.<name>`, resolved for the page: `{ label, route, current? }`, `{ label, route, children, ancestor? }`, `{ label, href }` and `{ label, children, ancestor? }`. An entry with children above the page's own has `ancestor: true`. An entry can have both a `route` and `children`, so a layout that treats "has children" as "is a group" loses the parent's link. A name the skin lists and the config doesn't set is `null`.

`partials/document` lists the names under `site.properties.navigations.properties`, each with a `description` or `title` at most; the shape of an entry is Pattern Dump's. A name in `required` must be set.

### Problems

Each message starts with the entry's path, such as `site.globals.navigations.<n>[i].children[j]: `.

An entry of no kind
: `… needs "page", "href" or "children": an entry is one of { page }, { page, children }, { href, label } or { label, children }`.

`page` and `href` together
: `… has "page" and "href": …`.

A link or group without a label
: `… needs a "label"`.

`"folder"` without a page
: `….children is "folder", which lists a folder's pages: it needs the folder's index.md as "page", such as { page: "guides/index.md", children: "folder" }`.

`"folder"` on a page that is not an `index.md`
: `….children is "folder", which lists a folder's pages: it works only on a folder's index.md, and "<p>" is not one`.

`children` that is neither
: `….children must be a list of entries, or "folder" on a folder's index.md (got <value>)`.

Another key
: `…: "<k>" is not a key of a navigation entry: did you mean "<x>"?`.

A page that doesn't exist
: `…: "<p>" is not a page in the pages folder: did you mean "<x>"?`. A draft or scheduled page is not in the pages folder for `pd build`, so naming one fails the build.

A name the skin doesn't list
: `… <n> is not a navigation partials/document lists (it lists "a", "b"): did you mean "<x>"?`, or `… is set, but partials/document lists no navigations, so no layout can show it`.

A shape in `partials/document`
: `… the shape of a navigation is Pattern Dump's, so list the name only (a description at most)`.

## Site values

`site.globals` is checked against `partials/document`'s schema, `properties.site`, at every depth and without conversion. A top-level key it declares and the config doesn't set is `null`.

`site.globals` without `partials/document`
: `site.globals is set, but there is no partials/document to declare what it holds`.

`partials/document` without `site`
: `… but partials/document declares no site, so no layout can use it`.

`site.globals` required but not set
: `site.globals is required by partials/document`.

These are problems of the whole site: shown on every page, marked `data-pd-site`, and listed once by `pd build`. In `pd dev`, a change to `site.globals` alone is taken live and every page reloads; any other change to the config asks for a restart, and a save that changes nothing `pd dev` reads does neither.

## Redirects

`redirectFrom` on a page names its old routes, one or a list (see [Frontmatter](/reference/frontmatter/#keys-for-the-build)). Each old route is a page that forwards, served by `pd dev` and written by `pd build`. It holds:

- `<title>Moved to <title></title>`;
- a canonical link to the new page, when `site.url` is set;
- `robots noindex`;
- `<meta http-equiv="refresh" content="0; url=<route>">`, under the base path when there is one;
- the line `This page has moved to <a>…</a>.` These pages are not in the sitemap, and in `pd dev` they are served only while the pages folder has no problems.

An old route that is a page
: `<file>:<line>: redirectFrom "<r>" is the page <file>: a route can't both be a page and forward to one`.

An old route that is a folder route's file
: `<file>:<line>: redirectFrom "<r>" is the file of the route <folder>: list "<folder>" instead`, for `/guide/index.html`, which is the file of `/guide/`.

An old route claimed twice
: `… is also claimed by <file>: one old route forwards to one page`, with ` (as "<r>")` after the file when the other page writes it differently.

An old route at the 404 page
: `<file>:<line>: redirectFrom "<r>" is the site's 404 page, which Pattern Dump writes`.

An old route Pattern Dump serves
: `redirectFrom "<r>" is under <prefix>, which Pattern Dump serves itself`, under `/preview/`, `/_pd/`, `/assets/`, `/api/`, `/source/` or `/_pagefind/`; at or under a workbench on the same host, the workbench's message.

`redirectFrom` on the 404 page
: `<path>:<line>: the 404 page can't have redirectFrom: it is served for every address that has no page`.

## Mounts

```ts
export default defineConfig({
  site: {
    mounts: [
      {
        from: "<folder>",
        to: "<route>",
        sitemap: false,
      },
    ],
  },
});
```

A mount publishes another tool's folder of finished files at a route of the site, such as an API reference or a demo that tool builds. `from` is the folder, relative to the project's root, and `to` the route, which starts and ends with `/` (`/` for the site's root). Each file of the folder is published at its path under that route, inside the site's base path, and an `index.html` answers for its folder's address. Each mount needs a route of its own, outside the workbench's path. [Configuration](/reference/configuration/) has the keys and their messages.

`pd dev` serves a mount on the site's host, reading each file from disk on every request, as it is, with no base path put in. A rebuild of the other tool shows on the next reload. A folder's address without its last `/` answers 302 to the address with it, so the folder's relative links resolve. While a mount's folder doesn't exist, its addresses get the 404 page, and `pd dev` warns once at the start. A mounted file in the place of one of the site's own is a warning, and `pd dev` serves the site's file. [Command line](/reference/cli/#mounts) has the warnings.

`pd build` copies each mount into the site's output byte for byte, and stops on a mount whose folder is missing or whose file would take the place of one the site writes. [Build output](/reference/build-output/#mounts) has what it refuses.

`site.mounts[i].sitemap`
: `true` or `false`, default `false`. With `true`, and when the site has a sitemap, every `.html` file of the mount is in `sitemap.xml`, an `index.html` by its folder's address, after the site's own pages and without a date. With `false`, no mounted file is in the sitemap.

## The 404 page

`pages/404.md`, at the top of the pages folder only, is rendered at `/404.html` with status 404. It is not in the pages, the files or the navigation. It gets `noindex`, no canonical link, link previews or JSON-LD, no table of contents of its own, no pages from queries, an empty `page.children`, `page.date` as `null`, and no search record.

Without `404.md`, a built-in page goes through the default layout, `page`. It has `title: Page not found` when that layout declares `title`, else a `# Page not found` heading, and the text `There is no page at this address. Start again from the [home page](/).` Without a default layout either, a plain page of Pattern Dump's is served, with the note `there is no 404.md and no layouts/page, so the 404 page is a plain one of Pattern Dump's`.

Since the 404 page is served at every address, every address in its `href`, `src`, `poster`, `action` and `srcset`, from the head, the layout and the body, must start at the root (`/…`), be a fragment (`#…`) or have a scheme. Else the page fails: `the 404 page (<path>): the URL "<u>" is relative, and the 404 page is served at every address, so it only works from the site's root: use "/<x>" instead`, or `write it from the site's root ("/…") instead`.

A problem on the 404 page is printed as `[site] null:` when the address has a file extension, as `/404.html` does, and with the address otherwise.
