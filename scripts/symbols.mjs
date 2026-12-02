// The diagrams' title blocks name the Pattern Dump version, and that version comes from one place: the installed
// pattern-dump package, the same value the home page shows (site/pattern-dump.config.ts, site.patternDumpVersion).
//
// The drawings are written in styleguide/diagrams/symbols/<name>.svg with `PD {{version}}` in the title block's
// Version cell. This script writes each one, stamped, to styleguide/assets/symbols/<name>.svg, where Pattern Dump
// reads symbols. Run before every pd dev and pd build (predev and prebuild of the site and the style guide), so a new
// pattern-dump release updates every title block on the next build. The stamped files are not committed (.gitignore).
//
// A source without exactly one `{{version}}` stops the script: every drawing keeps its version. A file whose stamped
// text is unchanged is not written again, so a running pd dev doesn't reload for nothing.
//
// The version shown is the installed one; `data-checked="x.y.z"` on a source's root <svg> is the release the drawing
// was last checked against, by a person. A drawing one minor release or more behind the installed version is listed
// as a warning, not an error: check it against the release, then raise its data-checked. A source without a valid
// data-checked stops the script. The attribute stays in the source; the stamped file leaves it out.
//
// Each drawing also says what it shows, and this script checks it (diagrams/kit.svg has the attributes; any problem
// stops the script):
// - data-diagram on the root: what kind of drawing it is, one of DIAGRAM_KINDS.
// - data-node="<id>" on each part's group: unique, and each holds a text that names it.
// - data-edge="<name>" on each connection's group, with data-from and data-to (node ids, several with spaces) and
//   data-kind="main" or "secondary". Every connector (.link, .head, .link-muted, .head-muted) sits in one; a main edge
//   isn't drawn in the muted colour.
// - The accent (a class whose rule uses --color-accent or --color-accent-ink) only inside data-kind="main", on an
//   edge or a node; a callout number (.on, digits only) anywhere (TASTE.md section 8).
// The charts (scripts/chart.mjs) are written to assets/symbols directly and are not touched here: their note names the
// release that was measured, which must not follow the installed one. Nor are they checked: they have no nodes or
// edges, and chart.mjs gives the accent to one bar itself.

import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const sourceDir = join(root, "styleguide/diagrams/symbols");
const outDir = join(root, "styleguide/assets/symbols");
const placeholder = "{{version}}";
const checkedAttribute = /\s+data-checked="([^"]*)"/;
const release = (text) => text.match(/^(\d+)\.(\d+)\.(\d+)$/)?.slice(1).map(Number);

// The installed version may be a prerelease (1.0.0-rc.0): it is compared by its x.y.z.
const { version } = createRequire(join(root, "package.json"))("pattern-dump/package.json");
const installed = release((version ?? "").replace(/-[0-9A-Za-z.-]+$/, ""));
if (!installed) throw new Error(`scripts/symbols.mjs: the installed pattern-dump version "${version}" is not x.y.z or x.y.z-<prerelease>`);
// Behind by a minor or a major release; a patch release alone doesn't count.
const behind = ([major, minor]) => major < installed[0] || (major === installed[0] && minor < installed[1]);

const DIAGRAM_KINDS = ["flowchart", "layers"];
const CONNECTORS = ["link", "head", "link-muted", "head-muted"];
const MUTED_CONNECTORS = ["link-muted", "head-muted"];

// The drawing as a tree of elements: enough XML for the kit's hand-written files (no CDATA, attributes in quotes).
const parse = (source) => {
  const body = source.replace(/<!--[\s\S]*?-->/g, "").replace(/<style>[\s\S]*?<\/style>/, "");
  const root = { name: "#root", attrs: {}, children: [], parent: null };
  let current = root;
  for (const [, close, name, rawAttrs, selfClose, text] of body.matchAll(/<(\/?)([\w:-]+)((?:\s+[\w:-]+="[^"]*")*)\s*(\/?)>|([^<]+)/g)) {
    if (text !== undefined) {
      current.children.push({ text });
      continue;
    }
    if (close) {
      current = current.parent ?? root;
      continue;
    }
    const attrs = Object.fromEntries([...rawAttrs.matchAll(/([\w:-]+)="([^"]*)"/g)].map(([, key, value]) => [key, value]));
    const element = { name, attrs, children: [], parent: current };
    current.children.push(element);
    if (!selfClose) current = element;
  }
  return root;
};
const walk = function* (element) {
  for (const child of element.children ?? []) {
    if (child.text !== undefined) continue;
    yield child;
    yield* walk(child);
  }
};
const textOf = (element) => (element.children ?? []).map((child) => (child.text !== undefined ? child.text : textOf(child))).join("");
const classes = (element) => (element.attrs.class ?? "").split(/\s+/).filter(Boolean);
const closest = (element, test) => {
  for (let at = element; at; at = at.parent) if (at.attrs && test(at)) return at;
  return null;
};

const checkDrawing = (file, source) => {
  const where = `styleguide/diagrams/symbols/${file}`;
  const found = [];
  const accent = new Set();
  const style = source.match(/<style>([\s\S]*?)<\/style>/)?.[1] ?? "";
  for (const [, name, rule] of style.matchAll(/\.([\w-]+)\s*\{([^}]*)\}/g)) {
    if (/var\(--color-accent(?:-ink)?\)/.test(rule)) accent.add(name);
  }
  const tree = parse(source);
  const svg = [...walk(tree)].find((element) => element.name === "svg");
  const kind = svg?.attrs["data-diagram"];
  if (!DIAGRAM_KINDS.includes(kind)) {
    found.push(`${where}: needs data-diagram on its <svg>, one of ${DIAGRAM_KINDS.join(", ")}${kind ? ` (found "${kind}")` : ""}`);
  }
  const elements = [...walk(tree)];
  const nodes = new Map();
  for (const element of elements.filter((e) => "data-node" in e.attrs)) {
    const id = element.attrs["data-node"];
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(id)) found.push(`${where}: data-node="${id}" is not a kebab-case id`);
    if (nodes.has(id)) found.push(`${where}: data-node="${id}" is used twice`);
    nodes.set(id, element);
    if (!elements.some((e) => e.name === "text" && closest(e, (a) => a === element) && textOf(e).trim())) {
      found.push(`${where}: data-node="${id}" has no text that names it`);
    }
  }
  for (const element of elements.filter((e) => "data-kind" in e.attrs)) {
    const value = element.attrs["data-kind"];
    if (value !== "main" && value !== "secondary") found.push(`${where}: data-kind is "main" or "secondary" (found "${value}")`);
  }
  for (const edge of elements.filter((e) => "data-edge" in e.attrs)) {
    const name = edge.attrs["data-edge"] || "(unnamed)";
    for (const end of ["data-from", "data-to"]) {
      const ids = (edge.attrs[end] ?? "").split(/\s+/).filter(Boolean);
      if (!ids.length) found.push(`${where}: data-edge="${name}" needs ${end}`);
      for (const id of ids) if (!nodes.has(id)) found.push(`${where}: data-edge="${name}" ${end}="${id}" names no data-node`);
    }
    if (!("data-kind" in edge.attrs)) found.push(`${where}: data-edge="${name}" needs data-kind="main" or "secondary"`);
    if (edge.attrs["data-kind"] === "main" && [...walk(edge)].some((e) => classes(e).some((c) => MUTED_CONNECTORS.includes(c)))) {
      found.push(`${where}: data-edge="${name}" is main but drawn with .link-muted or .head-muted`);
    }
  }
  const describe = (element) => `<${element.name} class="${element.attrs.class}">${textOf(element).trim() ? ` "${textOf(element).trim()}"` : ""}`;
  for (const element of elements) {
    const own = classes(element);
    if (own.some((c) => CONNECTORS.includes(c)) && !closest(element, (a) => "data-edge" in a.attrs)) {
      found.push(`${where}: ${describe(element)} is a connector outside any data-edge`);
    }
    if (!own.some((c) => accent.has(c))) continue;
    const callout = own.includes("on") && /^\d+$/.test(textOf(element).trim());
    if (callout || closest(element, (a) => a.attrs["data-kind"] === "main")) continue;
    found.push(`${where}: ${describe(element)} uses the accent outside data-kind="main" (only callout numbers may)`);
  }
  return found;
};

mkdirSync(outDir, { recursive: true });
const problems = [];
const stale = [];
let written = 0;
const sources = readdirSync(sourceDir).filter((file) => file.endsWith(".svg")).sort();
for (const file of sources) {
  const source = readFileSync(join(sourceDir, file), "utf8");
  const count = source.split(placeholder).length - 1;
  if (count !== 1) {
    problems.push(`styleguide/diagrams/symbols/${file}: needs ${placeholder} once, in its title block's Version cell (found ${count})`);
    continue;
  }
  const checked = source.match(checkedAttribute)?.[1];
  const checkedRelease = checked && release(checked);
  if (!checkedRelease) {
    problems.push(`styleguide/diagrams/symbols/${file}: needs data-checked="x.y.z" on its <svg>, the release it was last checked against${checked ? ` (found "${checked}")` : ""}`);
    continue;
  }
  const drawingProblems = checkDrawing(file, source);
  if (drawingProblems.length) {
    problems.push(...drawingProblems);
    continue;
  }
  if (behind(checkedRelease)) stale.push(`  ${file}: checked against ${checked}`);
  const stamped = source.replace(placeholder, version).replace(checkedAttribute, "");
  const target = join(outDir, file);
  if (existsSync(target) && readFileSync(target, "utf8") === stamped) continue;
  writeFileSync(target, stamped);
  written++;
}
if (problems.length) {
  console.error(problems.join("\n"));
  process.exit(1);
}
if (stale.length) {
  console.warn(`warning: ${stale.length} diagram(s) last checked against an older release than the installed ${version}; check them, then raise data-checked:\n${stale.join("\n")}`);
}
console.log(`styleguide/assets/symbols: ${sources.length} diagrams at PD ${version}${written ? `, ${written} written` : ", none changed"}`);
