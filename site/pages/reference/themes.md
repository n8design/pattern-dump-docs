---
title: Themes
description: Theme files in Pattern Dump, the CSS theme switcher of the workbench, its swatches, and how live examples on site pages follow the page's theme.
layout: doc
---

A theme is a `<name>.theme.scss` file directly in a themes folder. Its name is the file name without `.theme.scss`. Sub-folders of a themes folder are not read.

## Theme files

Pattern Dump compiles theme files with Sass and autoprefixer. `@use` loads an installed package by its bare name, found in `node_modules` from the theme file's folder upward, or by a `pkg:` URL.

`pd dev` serves a theme's CSS at `/_pd/themes/<name>.css`. Asset references in it are rewritten as in component CSS. An edit of a theme's `.scss` in `pd dev` recompiles it and refreshes the open preview.

A theme fails to compile at startup
: `[sass] Theme compile error (<name>):`, followed by the error. Such a theme is served empty.

A theme fails to compile after an edit in `pd dev`
: `SCSS error: <error>` in the workbench, as a build error, and no `Theme compile error` warning. The theme keeps its last compiled CSS.

A theme is recompiled after an edit
: `[sass] Theme updated: <name>`.

A theme file is added while `pd dev` runs
: `[sass] Theme added: <name>`. The new theme is compiled, its swatches are read, and it takes its place in the picker's order.

## Configuration

The [configuration reference](/reference/configuration/#themes) lists these keys with the rest of the config.

`themes`
: An object, with `themes.default` required and `themes.dir`, `themes.switch`, `themes.order` and `themes.swatch` optional.
: Without `themes.default`: `missing required "themes.default"`. When another key in `themes` looks like a typo of it, the message adds `(found "themes.<key>": did you mean "themes.default"?)`.

`themes.dir`
: A string.
: The project's themes folder. Theme folders are the project's `themes.dir` first, then each package's `themes.dir`, in package order. A theme name found first hides a later one: the project's beats a package's, an earlier package's beats a later one's.
: Any other value: `"themes.dir" must be a string`.

`themes.default`
: A string.
: The theme every preview starts with. With no `themes` object, the default is the `default` of the first package, in package order, that has `themes`.
: Any other value: `"themes.default" must be a string`. A default that matches no theme warns: `[sass] themes.default "<name>" matches no theme; available: <a, b>`. With no theme folder at all: `[sass] themes.default "<name>" matches no theme; no theme folder is configured or provided by a package`.

`themes.switch`
: `"attribute"` or `"stylesheet"`.
: The project's own `themes.switch` wins over a pattern package's. Without it, the switch is `"stylesheet"` when any package with themes says so, else `"attribute"`. It applies to every theme, the packages' included.
: When a package asks for another switch than the project's, `pd dev` writes a note at start, one per package: `[sass] themes.switch is "<switch>", and the pattern package <package> asks for "<value>": the project's setting is used`. `<switch>` is the project's value, `<value>` the package's. Until 0.10.0 a package's `"stylesheet"` won over the project's setting.
: Any other value: `"themes.switch" must be "attribute" or "stylesheet"`.

`themes.order`
: A list of theme names. No default.
: The themes it names come first in the theme picker, in its order. The rest follow sorted by name, with numbers by their value, so `teal2` comes before `teal10`. Without it, every theme is sorted by name.
: A name no theme has is left out of the order, and the rest of the order still holds. `pd dev` warns at start: `[sass] themes.order names "<name>", and no theme has that name: it is left out of the order`.
: Any other value: `"themes.order" must be a list of strings`.

`themes.swatch.slots`
: A list of strings, default `["--bodyBackground", "--themePrimary", "--accent"]`, required in a `themes.swatch` object.
: The custom properties the theme picker shows as swatches. Applies to the themes in the project's own `themes.dir`. At startup a package's themes use the default slots, whatever the config says. A theme that fails to compile at startup gets the project's slots, with no values.

## Switch modes

`"attribute"`
: Every theme stylesheet is linked into each preview. The theme picker sets `data-theme="<name>"` on the preview's `<body>`, or removes it.

`"stylesheet"`
: Only the active theme is linked, as `<link data-pd-theme="<name>">`, when there is one. With no active theme, no theme is linked and the picker has no link to change.
: The theme picker loads the new theme's stylesheet beside the current one, and removes the current one once the new one has loaded. The preview is never without a theme, and a switch never reloads it, so its scroll, an open dialog and typed input stay. A newer pick overtakes a switch still loading.
: A stylesheet that fails to load keeps the current theme. For the preview on the Stage, the Dock's Console tab shows an error: `The theme "<name>" could not be loaded: its stylesheet answered with an error, so the preview keeps its theme`.

In both modes every preview's `<body>` carries `data-theme="<theme>"` when there is a default theme or a known `?theme=`. That theme is the default, or the theme a preview URL's `?theme=<name>` names when it is a known theme. `?theme=` with an unknown name gives the default. With neither, the `<body>` has no `data-theme`.

After a pick, `data-theme` on the preview's `<body>` names the theme in effect, in both modes: at once with `"attribute"`, and with `"stylesheet"` once the new stylesheet has loaded. Until 0.10.0 it stayed on the default with `"stylesheet"`.

In a preview, themes are linked after the base layer and `assets.css`, before the component CSS.

## Swatches

A swatch value comes from compiled rules whose selector is exactly `[data-theme=<name>]`, quoted or not. `:root` and every other selector are not read. A theme that sets its values on `:root` alone shows no swatches unless it has a `.theme.json`.

When `<name>.theme.json` exists beside the `.theme.scss`, it is the only swatch source, with the slots as its keys without `--` (`bodyBackground` for `--bodyBackground`). A slot missing from it shows no colour. A `.theme.json` that isn't valid JSON warns `[sass] extractThemeTokens: failed to parse <path>:`, followed by the parse error, and the CSS is read instead.

After an edit of a theme's `.scss` in `pd dev`, its swatches are read again with the project's slots, also for a linked package's theme. An edit of a `.theme.json` alone doesn't refresh the swatches.

## The theme picker

The picker applies a theme to the preview on the Stage and to every preview in a folder's gallery. With no theme at all it reads "(no theme)". It names each theme from its file name, as the site does: `light` reads "Light", and `high-contrast` reads "High contrast". `data-theme` and `?theme=` keep the file name.

Each theme is a chip in the picker. A theme with swatch values shows them, whatever scheme it declares. A theme without them shows the scheme it declares with `color-scheme` on `[data-theme="<name>"]`: `light` or `dark` as "ABC" in that scheme's colours, and `light dark` as both grounds side by side. A theme with neither shows a hatched swatch.

A theme that uses `light-dark()` or a `prefers-color-scheme` query, but declares `color-scheme` nowhere in its stylesheet, warns when it compiles: `[sass] The theme "<name>" uses light-dark(), which needs a color-scheme, but declares no color-scheme on [data-theme="<name>"]: the picker shows it as a brand theme until it declares one (light, dark, or light dark to follow the viewer)`, where `<name>` is the theme's name. With a `prefers-color-scheme` query, the message says "follows prefers-color-scheme" in place of "uses light-dark(), which needs a color-scheme".

The picker lists the themes in the same order on every machine: those `themes.order` names first, then the rest sorted by name, whatever order the file system lists them in. Until 0.10.0 they followed the file system's listing, which is sorted on macOS and not on Linux. A theme added or removed while `pd dev` runs takes its place in that order.

The choice is stored in the browser's `localStorage`. Until one is picked, the project's default applies, and a later change of the default carries through.

A component opened on the Stage while another theme than the default is picked is fetched with that theme, so its preview shows it from its first paint.

`?theme=<name>` on a workbench address selects that theme once, when it names a known theme. That theme is then stored, and the parameter is removed from the address. A `?theme=` with an unknown name stays in the address and changes nothing.

## Static build

`pd build` writes every theme's CSS into the workbench it builds. With `build.workbench: false` no theme CSS is written.

## Code blocks

Code is highlighted with two fixed syntax themes, `pd-monokai-light` in light mode and `pd-mcm-dark` in dark mode, which are not configurable. Their colours decide each token's kind. A token carries the class `pd-code-<kind>`, where `<kind>` is `comment`, `string`, `keyword`, `storage`, `constant`, `value`, `tag`, `attribute`, `function`, `support`, `property`, `parameter` or `expression`, and plain text carries no class. The block is `<pre class="shiki">`, with no inline style.

`/_pd/code.css` colours the tokens: it sets each kind's custom property, `--pd-code-<kind>`, on `:root` to `light-dark()` of Pattern Dump's light and dark colours, and colours `.shiki` with `--pd-code-text` and each `.pd-code-<kind>` with its property. All of it is in the cascade layer `pd-code`, so any rule of a site's wins: a site that wants its own colours sets the properties from its tokens. Pattern Dump links `/_pd/code.css` into a site page with a code block, as its first stylesheet, before the skin's head, and `pd build` writes it into the site's `_pd/`, with or without the workbench. The workbench links it too, and its code-block ground keeps the syntax themes' own background colours.

What each kind colours:

`text`
: Everything else: the block's own colour, on `.shiki`, since its tokens carry no class.

`comment`, `string`
: Comments and strings.

`keyword`
: Keywords, such as `import`, `return`, `if` and a Handlebars `#each`.

`storage`
: Declarations, such as `const`, `function` and `interface`.

`constant`
: Numbers, `true` and `null`.

`value`
: CSS keyword values, such as `auto`, `none` and `system-ui`.

`tag`, `attribute`
: HTML tag names and attribute names.

`function`
: Function, class and type names.

`support`
: CSS property names and built-in types.

`property`
: JSON keys.

`parameter`
: A function's parameters.

`expression`
: A Handlebars `{{expression}}`.

A site sets the kinds from its own tokens, and a kind it leaves alone keeps Pattern Dump's colour:

```scss
:root {
  --pd-code-keyword: var(--color-code-keyword);
  --pd-code-string: var(--color-code-string);
  --pd-code-comment: var(--color-code-comment);
}
```

The file colours tokens only: the block's background, padding and font are the skin's (`pre.shiki`, `.shiki-container`).

Light and dark follow the page's `color-scheme`. The defaults are `light-dark()` pairs, so they take the dark colours where the page, or the block, has `color-scheme: dark`. A light and dark toggle must set `color-scheme` as well as its own attribute, such as `[data-theme="dark"] { color-scheme: dark; }`: a toggle that only switches the skin's colours leaves the code in the colours of the page's `color-scheme`. A site whose code blocks are dark in both modes gives them `color-scheme: dark`, or sets the properties from its dark tokens.

Pattern Dump's default colours reach 4.5:1 contrast against its own block grounds, in the workbench and on site pages that keep the defaults. On a site that sets its own values, those decide.

Until 0.8.0, tokens had generated classes such as `__shiki_17h8wv`, and `/_pd/shiki.css` carried the token colours. It now holds only the workbench's code-block frame: a site that linked it for the colours links `/_pd/code.css` instead.

## Themes on site pages

Pattern Dump never sets a theme on a site page, which is the skin's job, but it writes a theme-sync script into a page with a live example (`class="doc-example"`) when the project has themes, and none into a page without one or a project without themes.

The page's theme is `data-theme` on `<html>`, else on `<body>`. Only a value that names a known theme reaches the examples. Any other value, or none, puts each example back on the theme it was built with.

With `"attribute"`, the script sets `data-theme` on the example's `<body>`. With `"stylesheet"`, it points `link[data-pd-theme]` at `<name>.css`, keeping the base path and any `?v=` stamp. Examples are themed when they load, and again whenever `data-theme` on `<html>` or `<body>` changes.

Without JavaScript an example keeps its built theme, the default. The default follows the viewer's light or dark setting when that theme does, for example with `color-scheme: light dark`.

## Starter themes

The starter's `light` and `dark` themes declare `color-scheme: light` and `color-scheme: dark`. `pd init` with a site (`--with-site`) and the system-theme answer (yes by default) adds `themes/system.theme.scss`, with `color-scheme: light dark` and its values in `light-dark()`, and sets `themes.default: "system"`. Without a site, or with a no to the system theme, the default is `"light"`.

The guide's [styling step](/guide/style-a-component/) gives the starter's themes the values of a component of your own.
