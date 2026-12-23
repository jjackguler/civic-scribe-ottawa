// Clicks through the new front-page pieces in jsdom, with the router and the server calls stubbed.
import { build } from "esbuild";
import { createRequire } from "node:module";
import { writeFileSync, mkdirSync } from "node:fs";
const { JSDOM } = createRequire("/tmp/jd/")("jsdom");
mkdirSync("/tmp/lk", { recursive: true });
writeFileSync("/tmp/lk/router.tsx", `import React from "react";
export const Link = React.forwardRef(({ to, params, search, hash, children, ...p }: any, r: any) => <a ref={r} href={to.replace(/\\$(\\w+)/g, (_: any, k: string) => params?.[k])} {...p}>{children}</a>);
export const useRouterState = ({ select }: any) => select({ location: { pathname: "/", href: "/", publicHref: "/" } });
export const createFileRoute = () => (x: any) => x; export const useRouter = () => ({});`);
writeFileSync("/tmp/lk/start.ts", `const f: any = (h: any) => async (a: any) => (globalThis as any).__server?.(h, a) ?? null; export const createServerFn = () => ({ handler: f, inputValidator: () => ({ handler: f }) });`);
const r = await build({
  entryPoints: ["scripts/look-check/entry.tsx"], bundle: true, write: false, format: "iife", platform: "browser", jsx: "automatic", define: { "import.meta.env.DEV": "false", "import.meta.glob": "__glob", "process.env.NODE_ENV": '"development"' },
  external: ["node:async_hooks"], loader: { ".json": "json", ".css": "empty", ".woff2": "empty" }, logLevel: "error",
  alias: { "@": process.cwd() + "/src", "@tanstack/react-router": "/tmp/lk/router.tsx", "@tanstack/react-start": "/tmp/lk/start.ts" },
  nodePaths: [process.cwd() + "/node_modules"],
});
const dom = new JSDOM(`<!doctype html><html><body><div id="root"></div></body></html>`, { url: "https://example.test/", runScripts: "outside-only", pretendToBeVisual: true });
const w = dom.window; const errors = [];
w.__glob = () => ({}); w.IntersectionObserver = class { constructor(f) { this.f = f; } observe() { this.f([{ isIntersecting: true }]); } disconnect() {} unobserve() {} };
w.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
w.console.error = (...a) => errors.push(a.map(String).join(" ").slice(0, 300)); w.addEventListener("error", e => errors.push("error: " + e.message));
w.eval(r.outputFiles[0].text);
const wait = ms => new Promise(f => setTimeout(f, ms)), $ = s => w.document.querySelector(s), $$ = s => [...w.document.querySelectorAll(s)];
const seen = {}; const save = () => writeFileSync("out/clicks.json", JSON.stringify(seen)); const ok = (n, v) => { seen[n] = !!v; save(); console.log(v ? "ok  " : "FAIL", n); };
const click = el => el.dispatchEvent(new w.MouseEvent("click", { bubbles: true, cancelable: true }));
const btn = t => $$("button").find(b => b.textContent.trim() === t);
await wait(300);
ok("three cards, top one live", $$(".lk-sc").length === 3 && $$(".lk-sc:not([inert])").length === 1);
ok("eight left", $(".lk-left").textContent.includes("8 stories left"));
const firstTitle = $(".lk-sc:not([inert]) h3").textContent;
click(btn("Keep")); await wait(60);
ok("seven left", $(".lk-left").textContent.includes("7 stories left")); ok("kept goes to Saved", JSON.parse(w.localStorage.getItem("ab-saved-v1"))?.[0]?.title === firstTitle);
click(btn("Go back one")); await wait(60);
ok("undo", $(".lk-left").textContent.includes("8 stories left") && JSON.parse(w.localStorage.getItem("ab-saved-v1")).length === 0);
// a real swipe
const swipe = async dx => { const c = $(".lk-sc:not([inert])"); const ev = (t, x) => { const e = new w.MouseEvent(t, { bubbles: true, clientX: x, button: 0 }); Object.defineProperty(e, "pointerId", { value: 1 }); c.dispatchEvent(e); }; ev("pointerdown", 100); ev("pointermove", 100 + dx / 2); ev("pointermove", 100 + dx); ev("pointerup", 100 + dx); await wait(60); };
await swipe(40); ok("a short drag keeps the card", $(".lk-left").textContent.includes("8 stories left"));
await swipe(-160); ok("swipe left skips", $(".lk-left").textContent.includes("7 stories left") && JSON.parse(w.localStorage.getItem("ab-saved-v1")).length === 0);
await swipe(160); ok("swipe right keeps", $(".lk-left").textContent.includes("6 stories left") && JSON.parse(w.localStorage.getItem("ab-saved-v1")).length === 1);
for (let i = 0; i < 6; i++) { click(btn("Skip")); await wait(40); }
ok("the end", $(".lk-end")?.textContent.includes("You're up to date.") && $$(".lk-end li").length === 1);
click(btn("Deal them again")); await wait(60); ok("dealt again", $$(".lk-sc").length === 3 && $(".lk-left").textContent.includes("8"));
ok("four open questions", $$(".lk-qs li").length === 4); click($(".lk-bar")); await wait(30); ok("bar lifts", $(".lk-bar").classList.contains("is-up"));
click($$(".lk-qs .lk-fol")[0]); await wait(40); ok("follow shows on top", $(".lk-mine-q a")?.textContent === $(".lk-qs h3").textContent);
ok("number", /\d/.test($(".lk-huge").textContent)); const n0 = $(".lk-num-h").textContent; click(btn("Another number")); await wait(900); ok("another number", $(".lk-num-h").textContent !== n0);
click($$(".lk-pen")[0]); await wait(40); ok("clipping on the front", $(".lk-clips mark")?.textContent === $$(".lk-pen span")[0].textContent);
click(btn("News to me")); await wait(40); ok("learned", $(".lk-mine").textContent.includes("1 new thing"));
for (let i = 0; i < 3; i++) { click($(".lk-opt")); await wait(60); click($(".lk-why button")); await wait(60); }
ok("daily stamp", $$(".lk-week .is-done").length === 1 && $(".lk-big").textContent.includes("of 3"));
ok("no page errors", errors.length === 0); console.log("errors", JSON.stringify([...new Set(errors)], null, 1));
process.exit(0);
