import { appendFile, copyFile, readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { SECURITY_HEADERS } from "./site-host-wrapper.mjs";

// Turns a fresh build into the Worker that can serve aibroadsheet.com itself. Applied only to
// build output. It never touches the domain or DNS: those are switched by hand, once, after the
// owner says yes (docs/cloudflare-move.md). Usage: node scripts/prepare-site-host.mjs [.output]
const root = pathToFileURL(`${resolve(process.argv[2] ?? ".output")}/`);
const configUrl = new URL("server/wrangler.json", root);
const config = JSON.parse(await readFile(configUrl, "utf8"));
if (config.main !== "index.mjs")
  throw new Error("Expected a fresh build: another prepare script has already changed this output.");
await copyFile(
  new URL("./site-host-wrapper.mjs", import.meta.url),
  new URL("server/site-host-wrapper.mjs", root),
);
await writeFile(
  new URL("server/site-host.mjs", root),
  `import worker from "./index.mjs";
import { withSiteHost } from "./site-host-wrapper.mjs";
export default withSiteHost(worker);
`,
);
config.main = "site-host.mjs";
config.name = "aibroadsheet-site";
// No public address until the domain is attached, so search engines never see a duplicate paper.
config.workers_dev = false;
delete config.routes;
delete config.route;
await writeFile(configUrl, JSON.stringify(config, null, 2));
// Static files are served without running the Worker, so they need the headers here.
const lines = Object.entries(SECURITY_HEADERS).map(([name, value]) => `  ${name}: ${value}`);
await appendFile(new URL("public/_headers", root), `\n/*\n${lines.join("\n")}\n`);
console.log("Prepared aibroadsheet-site. No domain, DNS or workers.dev address configured.");
