// node shot.mjs in.svg out.png width height scale. Needs playwright-core and a Chromium (CHROMIUM=/path).
import fs from "node:fs";
import { createRequire } from "node:module";
const { chromium } = createRequire(process.env.PLAYWRIGHT_FROM ?? import.meta.url)("playwright-core");
const [, , svg, out, w, h, scale = "1"] = process.argv;
const b = await chromium.launch({ executablePath: process.env.CHROMIUM, args: ["--no-sandbox"] });
const p = await b.newPage({ viewport: { width: +w, height: +h }, deviceScaleFactor: +scale });
await p.setContent(`<style>*{margin:0}svg{display:block;width:100vw;height:auto}</style>${fs.readFileSync(svg, "utf8")}`);
await p.screenshot({ omitBackground: true, path: out });
await b.close();
