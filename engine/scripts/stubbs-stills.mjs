// usage: node scripts/chips-stills.mjs <outdir> <scale> <frame,frame,...> [noText]
import { bundle } from "@remotion/bundler"; import { renderStill, selectComposition, openBrowser } from "@remotion/renderer"; import path from "path";
const [out, scale, frames, noText] = process.argv.slice(2);
const serveUrl = await bundle({ entryPoint: path.resolve("src/entry-stubbs.tsx"), publicDir: path.resolve("public") });
const browser = await openBrowser("chrome", { browserExecutable: "/usr/bin/google-chrome", chromiumOptions: { gl: "angle-egl" } });
const inputProps = { ...(noText === "1" ? { noText: true } : {}), ...(process.env.DBG ? { dbg: true } : {}), ...(process.env.TEST ? { test: process.env.TEST, ang: process.env.ANG || 0, tt: process.env.TT || 0.5 } : {}), ...(process.env.NOBOKEH ? { nobokeh: true } : {}), ...(process.env.WIDE ? { wide: true } : {}) };
const composition = await selectComposition({ serveUrl, id: "StubbsShort", inputProps, puppeteerInstance: browser });
for (const f of frames.split(",").map(Number)) {
  const t0 = Date.now();
  await renderStill({ composition, serveUrl, frame: f, output: `${out}/f${String(f).padStart(4, "0")}.png`, scale: Number(scale), inputProps, puppeteerInstance: browser, timeoutInMilliseconds: 300000,
    chromiumOptions: { gl: "angle-egl" }, onBrowserLog: (l) => { if (/ERR|rror|DBG/.test(l.text)) console.log("LOG", l.text.slice(0, 300)); } });
  console.log("frame", f, ((Date.now() - t0) / 1000).toFixed(1) + "s");
}
await browser.close({ silent: true }); process.exit(0);
