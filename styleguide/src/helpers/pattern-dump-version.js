// installedPatternDumpVersion: the installed Pattern Dump's version, read from its own package.json when the helpers
// load, so a template never has a version typed in. The same file the site's config reads for site.patternDumpVersion
// (the home page) and scripts/symbols.mjs stamps into the drawings, so every version on the site is one value. A
// helper and not a global because placed components (pd- tags) don't get `site`: atoms/title-block is in the figures/
// components, which a page places. Not named patternDumpVersion: partials/document declares a field of that name.
import { createRequire } from "node:module";

const { version } = createRequire(import.meta.url)("pattern-dump/package.json");

export default {
  installedPatternDumpVersion() {
    return version;
  },
};
