---
title: Design tokens
description: Design tokens as data: the custom properties of the base layer and the themes, their values per theme, the DTCG file that says when to use them, the workbench's Tokens view, the MCP tool tokens and the findings.
layout: doc
---

```ts
export default defineConfig({
  styles: {
    tokens: …,
  },
});
```

A design token is a custom property that your base layer or a theme declares for the whole page, such as `--color-border`. Pattern Dump reads every token from the compiled CSS, with its value in each theme, where it is declared and the components that read it. CSS stays the source of every value. What CSS can't say, when to use a token, goes in a DTCG file beside the styles, the format of the Design Tokens Community Group.

The workbench lists the tokens, the MCP tool `tokens` answers them, and `pd audit` names the tokens that have no description.

## What a token is

A token is a custom property declared in a rule whose selector is `:root` or `html`, in the base layer or in a theme, whatever its name. In a theme, its own selector counts too: `[data-theme="<name>"]`, where `<name>` is the theme's name.

With `themes.switch: "attribute"`, every theme's stylesheet is linked at once, so the `:root` declarations of a theme apply in every theme, and only its `[data-theme]` rule is its own. With `"stylesheet"`, only the chosen theme's stylesheet is linked, and all of it is that theme's. [Themes](/reference/themes/) has the switch modes.

A pattern package's tokens are listed too, each with the package named as its origin.

## Values per theme

Pattern Dump resolves each token's value in every theme the way a current browser does:

- `light-dark()` and a `prefers-color-scheme: dark` media query give the dark value;
- a declaration inside `@supports` wins over its fallback;
- a theme's declaration wins over the base layer's;
- `var()` is followed to the value it names.

A System theme has a light and a dark value, and a Light, Dark or brand theme one. Without themes there is a value per scheme.

A value it can't resolve is reported with the reason, never guessed:

A `var()` that leads back to itself
: `its value refers to itself (<a> → <b> → <a>)`

A `var()` to a name nothing declares on `:root`
: `<name> is not declared on :root`, or `<token> refers to <name>, which is not declared on :root` one step further on.

A `var()` it can't follow
: `var() it can't follow: <value>`

A token declared only inside another at-rule
: `it is declared only inside another at-rule`

A theme that doesn't declare it
: `the theme "<theme>" doesn't declare it`

## The DTCG file

The DTCG file describes the tokens: when to use each, its type, and whether it is deprecated. It is optional, and it never sets a value.

`styles.tokens`
: A path from the project's root, or `false`. Default: `design.tokens.json` in `styles.dir`, when it exists.
: The file that describes the project's tokens. `false` reads none.
: Any other value: `"styles.tokens" must be a path to the DTCG file, such as "src/styles/design.tokens.json", or false for none`.

`patternDump.styles.tokens`
: The same for a pattern package, in its `package.json`: a path inside the package. Default: `design.tokens.json` in the package's styles folder.

A token in the file is an object with a `$value`, or one with no group or token inside it. Its path joined with `-` is its custom property, so `color.border` describes `--color-border`. Where the name doesn't follow the path, `$extensions["design.pattern-dump"].property` names it:

```json
{
  "color": {
    "$type": "color",
    "border": {
      "$description": "Borders of controls: 3:1 against the surface."
    }
  },
  "spacing": {
    "medium": {
      "$description": "The default gap.",
      "$extensions": {
        "design.pattern-dump": {
          "property": "--space-m"
        }
      }
    }
  }
}
```

Pattern Dump reads four keys of a token:

`$description`
: When to use the token. An empty one counts as none.

`$type`
: Such as `color` or `dimension`. A group's `$type` is its tokens' unless they have their own.

`$deprecated`
: `true`, or the reason as text.

`$value`
: Optional, since the CSS has the values. When there is one, it is compared with the CSS value (see `TOKEN_VALUE_MISMATCH` below). An alias, such as `{color.text}`, and a composite value are not compared.

A package's token takes its description from the package's own file, else from the project's file, so a project can describe the tokens of a package it uses.

## In the workbench

Tokens, under Navigation in the Nav Rail above the component search, opens the Tokens view on the Stage: a table per group, the DTCG group or else the first word of the name. Each row has the token and where it is declared, and its value in every theme beside a swatch for a colour or a sample for a length or a font. Then come its description and the components that read it. Themes that give every token of a table the same value share one column, headed with both their names, such as "Light, System (light)". The workbench names a theme as the site does, so `high-contrast` reads "High contrast". The API and the MCP tool keep a value per theme. A filter and "Only undescribed" narrow the list. A value that can't be resolved reads "Can't resolve", with the reason under it.

![The Tokens view on the Stage: "47 tokens from the base layer and the themes, 0 without a description", the filter and Only undescribed, then the color table with --color-accent and --color-accent-ink, each with its swatch in two columns, "Dark, System (dark)" and "Light, System (light)", its description and the components that use it.](/assets/screenshots/workbench-tokens-view.webp "The Tokens view of this site's style guide, which describes every token in its DTCG file.")

The Inspector's Tokens tab lists the tokens the component on the Stage reads, each with its values and its description, or "No description". A value two themes share is listed once, under both names.

Both read the tokens again when the DTCG file, the base layer or a theme is saved.

## The MCP tool `tokens`

The MCP tool `tokens` answers with every token. Its arguments are optional filters:

`prefix`
: Only tokens whose name starts with it (`--color-`), or whose DTCG path does (`color.`).

`type`
: Only tokens of this DTCG `$type`, such as `color` or `dimension`.

`theme`
: Only this theme's values. A name no theme has: `there is no theme "<name>": the themes are <names>`, or `there is no theme "<name>": the project has no themes`.

`undescribed`
: `true` or `false`. With `true`, only the tokens without a description.

The answer has the themes, in the picker's order, each with its `name` and `scheme`, and the tokens, sorted by name. Each token has these keys:

`name`
: The custom property, such as `--color-border`.

`path`
: Its path in the DTCG file, such as `color.border`, or `null` when the file doesn't describe it.

`origin`
: The project, or the pattern package whose base layer or theme declares it.

`type`, `description`, `deprecated`
: From the DTCG file: `null`, `null` and `false` when it says nothing.

`values`
: Its value per theme and scheme, each `{ theme, scheme, value }`. A value that can't be resolved is `null`, with `problem` saying why.

`declared`
: Every declaration of it: the file and line it was written at, relative to the project's root, its rule's selector and the value as compiled.

`usedBy`
: The components whose stylesheets read it, sorted.

`pd dev` serves the same answer at `/api/tokens`, unfiltered, and `pd build` writes it into the built workbench for its Tokens view. [MCP server](/reference/mcp/) shows how a client connects.

## Findings

`pd audit` and the Audit tab list the project's own tokens beside the defects, as warnings that are never in the defect count. A package's tokens are its own audit's. In `pd audit`, the section opens with a count, `<n> tokens, described in <file>: <n> findings.`, or `<n> tokens, no DTCG file: <n> findings.`. Then each finding follows as `<code> <token>: <message>`.

`TOKEN_UNDESCRIBED`
: A token the DTCG file doesn't describe: `<token> has no description in <file>`.

`TOKEN_VALUE_MISMATCH`
: An entry whose `$value` differs from the CSS value in the default theme: `<path> in <file> gives <value>, but the CSS gives <css value> in the theme "<theme>": the CSS wins`. Case, quotes and spaces don't count, and a value the CSS writes elsewhere, such as the fallback outside `@supports`, agrees too.

`TOKEN_UNDECLARED`
: An entry that no token matches: `<path> in <file> describes <property>, which no base layer or theme declares on :root`.

Without a DTCG file, the tokens without a description are one note instead of a finding each: `<n> tokens have no description; describe them in <file>`, where `<file>` is the default path, or `a DTCG file (styles.tokens)` when there is none. Two more notes name a file that can't be used:

A file that can't be read
: `<file> can't be read: <reason>`, such as `it is not a JSON object of groups and tokens`.

`styles.tokens` naming a missing file
: `styles.tokens names <file>, which doesn't exist`
