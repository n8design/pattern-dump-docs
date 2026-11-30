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
// The charts (scripts/chart.mjs) are written to assets/symbols directly and are not touched here: their note names the
// release that was measured, which must not follow the installed one.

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

const { version } = createRequire(join(root, "package.json"))("pattern-dump/package.json");
const installed = release(version ?? "");
if (!installed) throw new Error(`scripts/symbols.mjs: the installed pattern-dump version "${version}" is not x.y.z`);
// Behind by a minor or a major release; a patch release alone doesn't count.
const behind = ([major, minor]) => major < installed[0] || (major === installed[0] && minor < installed[1]);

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
