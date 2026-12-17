---
title: Design system MCP server
description: The design system MCP server in pd dev and pd mcp: where it answers, how a client connects, its eight read-only tools and what it refuses.
layout: doc
---

An agent that changes your design system needs to know what the change touches. Pattern Dump's MCP server tells it, from inside `pd dev`: which components exist, what one accepts, where it is used, which stylesheets style it, everything a change reaches, and the design tokens. MCP is the Model Context Protocol, the way a client such as Claude Code asks a tool for answers.

The server answers from the project graph, the same one the workbench and the command line read, and it follows every save. It reads the site as `pd dev` shows it, with drafts and scheduled pages. It only reads: no tool changes a file or runs a check. It speaks MCP revision 2025-11-25.

A client reaches it in one of two ways: over HTTP from a `pd dev` that is already running, or over stdio, with `pd mcp` started by the client itself.

## Over HTTP, from pd dev

`pd dev` starts the server with the workbench and prints where it answers:

```text
[mcp] MCP:       http://mcp.localhost:4000/ (or http://localhost:4000/mcp)
```

`http://mcp.localhost:<port>/`
: The server's own host name, at `pd dev`'s port. It answers at `/` and at `/mcp`. `mcp.host` in the config changes the name ([Configuration](/reference/configuration/#mcp-server)).

`http://localhost:<port>/mcp`, `http://127.0.0.1:<port>/mcp`
: For a client that doesn't resolve `*.localhost` names.

On `pd.localhost` and on the site's host, `/mcp` is an address of the workbench or the site, not the server's. On the server's own host, any path but `/` and `/mcp` gets `404` and `Not Found: this host is the MCP server's, at / (POST)`.

A client that connects over HTTP names the address in its config. For Claude Code and VS Code, in a `.mcp.json` in the project folder:

```json
{
  "mcpServers": {
    "pattern-dump": {
      "type": "http",
      "url": "http://mcp.localhost:4000/"
    }
  }
}
```

The port is `pd dev`'s, `4000` unless `--port` or `PD_PORT` sets another. The client finds the server only while `pd dev` runs.

## Over stdio, with pd mcp

`pd mcp` serves the same tools to a client that starts a process: a `.mcp.json` with a command, or the Claude desktop app. It runs your project's `pd dev` in the same process, on free ports on `127.0.0.1` with its watcher, so its answers are `pd dev`'s and follow every save. It ends when the client closes its input.

For Claude Code and VS Code, in a `.mcp.json` in the project folder:

```json
{
  "mcpServers": {
    "pattern-dump": {
      "type": "stdio",
      "command": "npx",
      "args": ["--no-install", "pd", "mcp"]
    }
  }
}
```

`--no-install` makes `npx` run the `pd` your project installed, or stop with an error where there is none. Without it, `npx` in a folder without Pattern Dump would download `pd` from npm, an unrelated package of the same name.

VS Code reads this file at the workspace root, with the same `mcpServers` block, as its [MCP configuration reference](https://code.visualstudio.com/docs/agents/reference/mcp-configuration) describes. Claude Code reads it in the project folder and asks once before it starts a server from it.

`pd mcp` takes `--root` and `--config`, as `pd dev` does, and nothing else ([Command line](/reference/cli/#pd-mcp)). Its standard output carries the protocol only. `pd dev`'s own lines, warnings and errors go to standard error, where a client logs them.

## Other MCP clients

`pd mcp` speaks standard MCP over stdio, and `pd dev` over HTTP, so the server isn't tied to Claude Code: a client that speaks MCP either way can start or reach it. Where the configuration goes, and in what shape, is in your client's MCP docs.

## What to ask it

The server answers questions that reading the files alone doesn't settle, since each answer follows the project graph across every component, stylesheet and page. For example:

- Which pages show `atoms/button`, including through the components that include it? (`usage`)
- I changed `src/styles/base/_tokens.scss`: which components and pages should I check? (`affected`)
- Which design tokens have no description? (`tokens`)

## The protocol

The server takes one JSON-RPC message per `POST` and keeps no session. A request is answered with its result. A notification gets `202` and no body.

`initialize` answers with the revision, `2025-11-25`. A client that names another in its `MCP-Protocol-Version` header gets `400`. A tool's answer comes twice in the result: as `structuredContent`, and as the same JSON in a text block, for clients that read only text.

A request the server doesn't take gets one of these:

A `GET`, or any method but `POST`
: `405`, `Method Not Allowed: the MCP server takes one JSON-RPC message per POST`.

Another protocol revision
: `400`, `Bad Request: this server speaks MCP 2025-11-25, not <version>`, where `<version>` is the one the client named.

A body larger than 1 MiB
: The server closes the connection without an answer.

A body that isn't JSON
: `400` with a JSON-RPC "parse error" (`-32700`): `the body is not JSON`. Over stdio, a line that isn't JSON gets the same error with `the line is not JSON`.

A batch, a JSON array of messages
: A JSON-RPC "invalid request" error (`-32600`): `batches are not supported: send one message at a time`.

A message that isn't JSON-RPC 2.0
: The same error, with `not a JSON-RPC 2.0 message`. A method that isn't a string gets `a message's method is a string`, and an id that isn't a string or a number `a request's id is a string or a number`.

A method the server doesn't have
: A JSON-RPC "method not found" error (`-32601`): `the server has no method "<method>"`. The server has `initialize`, `ping`, `tools/list` and `tools/call`.

A `tools/call` without a tool's name
: A JSON-RPC "invalid params" error (`-32602`): `tools/call needs the tool's name`. Arguments that aren't an object get the same error, with `a tool's arguments are an object`.

A tool that doesn't exist
: The same error, with `there is no tool "<name>": the tools are components, contract, usage, blast_radius, ownership, affected, checks, tokens`.

An argument the tool doesn't take
: The same error, with `unknown argument: <name>`, or `unknown arguments:` and the names, separated by commas, for more than one.

A missing or empty id, for a tool that requires one
: The same error, with `"id" must be a non-empty string`. An `id` that isn't a string gets the same message. A `role`, `origin`, `prefix`, `type` or `theme` that is empty or not a string gets the same message with its own name.

A `role` that isn't one of the four
: The same error, with `"role" must be one of component, layout, partial, view`.

`ids` or `files` that aren't a list of strings
: The same error, with `"ids" must be a list of strings` or `"files" must be a list of strings`.

`affected` with neither `ids` nor `files`, or both empty
: The same error, with `give "ids", "files", or both`.

`tokens` with an `undescribed` that isn't `true` or `false`
: The same error, with `"undescribed" must be true or false`.

`tokens` with a `theme` the project doesn't have
: The same error, with `there is no theme "<name>": the themes are <names>`, or `there is no theme "<name>": the project has no themes`.

An id the project doesn't have, for a tool that takes one `id`
: The tool's own error answer (`isError`), not a protocol error: `there is no component "<id>" in this project`. When there are ids near it, it goes on with `: did you mean`, up to five of them and a question mark, such as `: did you mean "atoms/button", "atoms/button~icon"?`: the closest by spelling first, then those whose name contains the id's last segment. `affected` answers an id it doesn't know in its `unknown` list instead.

Any other failure while a tool answers
: A JSON-RPC "internal error" (`-32603`), with the failure's message.

## What it refuses

`pd dev` listens on `127.0.0.1` only, so only your own machine reaches the server. It then checks each request's `Host` header first and its `Origin` second, as the MCP specification asks of a server on HTTP.

A host name that isn't `pd dev`'s own
: `403`, `Forbidden: this server answers only to its own host names`.

A page of another site
: `403`, `Forbidden: the MCP server answers no page of another site (Origin)`. A request with no `Origin`, as a client sends it, is answered, and so is one from a page `pd dev` served.

## The tools

The server has eight tools, each marked read-only. Every answer is JSON with `"version": 1`. Five tools answer with the JSON the command line prints with `--json`. `pd describe --json` holds the answers of `contract`, `usage`, `ownership` and `blast_radius` for one component, as `contract`, `usage`, `ownership` and `blastRadius` in one object. `pd affected --json` prints `affected`'s answer. `components`, `checks` and `tokens` have no command of their own; `pd dev` serves `tokens`'s answer at `/api/tokens`.

`components`
: Every component: its id, its role (a component, layout, partial or view), where it comes from (the project or a pattern package), its variants, and whether the workbench hides it.
: Optional arguments: `role`, one of the four roles in lower case, such as `"layout"`, and `origin`, `"project"` or a package's npm name.

`contract`
: What a component accepts: its JSON Schema as written, its variants and its documentation. Argument: `id`, a component's or a variant's (`atoms/button~icon`).

`usage`
: Where a component appears: the components that include it directly, and every page that places it or renders with it, directly or through a component that includes it. Argument: `id`.

`blast_radius`
: What breaks if a component changes: the components, stylesheets and pages it reaches, each with the path of edges that connects it. Argument: `id`.

`ownership`
: Which stylesheets style a component. The answer lists its own stylesheets, the classes they define and the modules they load. It also lists the classes of other components its stylesheets style, the stylesheets of others that style its classes, and the classes its template borrows: every class it writes that another component owns, whether it includes that component or not. Argument: `id`.

`affected`
: Everything a change reaches, as one flat list of components and pages to check before handing over. Arguments: `ids`, changed component ids, and `files`, changed files relative to the project's root; either or both.

`checks`
: The latest audit results: for one component its findings, or the project's summary without one. Optional argument: `id`.
: It reads the running `pd dev`'s audit, else the last one saved, and never runs one. Its `from` says which: `"workbench"` for the running `pd dev`'s, `"last-audit"` for the last one saved. With none, `from` is `null` and its answer is `No audit results yet: run pd audit, or open the workbench's Audit tab, then ask again.`
: `replacedHelpers` lists each built-in helper a helper module of the project replaces, such as `{ "name": "getId", "file": "src/helpers/ids.cjs", "builtIn": "pd-getId" }`: the helper, the module and the name that still calls Pattern Dump's. It is read from the helpers the running `pd dev` has loaded, not from the audit. So it is in every answer, with an audit or without one, and left out when nothing is replaced. [Helpers](/reference/helpers/#a-helper-named-like-a-built-in) says what the replacement means.

`tokens`
: The design tokens: the custom properties the base layer and the themes declare on `:root`, each with its value in every theme, its description from the DTCG file, where it is declared and the components that read it.
: Optional arguments: `prefix`, `type`, `theme` and `undescribed`. [Design tokens](/reference/design-tokens/#the-mcp-tool-tokens) has the filters and the answer.

`usage` for this site's `atoms/button`. The search field and the search include it, and the search page places the search:

```json
{
  "version": 1,
  "id": "atoms/button",
  "components": [
    "molecules/search-field",
    "organisms/search"
  ],
  "pages": [
    {
      "route": "/search/",
      "how": "tag",
      "through": "organisms/search"
    }
  ]
}
```

## What no tool does

- No tool renders a preview or returns a workbench URL. An answer names a component by its id and a page by its route.
- No tool validates data or markup before it is written. `contract` returns the schema a component accepts, and `checks` reads the findings of an audit that has already run.

[Relationships](/concepts/relationships/) explains the graph the tools read, and [Claude Code on this site](/in-practice/claude-code/) shows a client asking this site's project three questions.
