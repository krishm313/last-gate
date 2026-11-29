// Render the 3D creatures (src/lookdev/creaturegen.ts) to strips: start the dev server (bash tools/shots/ensure.sh), then
//   node tools/creatures.mjs <outDir> hound,chicken,falcon,kite && python3 scripts/pack_creatures.py <outDir>
import { createRequire } from "node:module"; import { execSync } from "node:child_process"; import fs from "node:fs";
const require = createRequire(execSync("npm root -g").toString().trim() + "/"); const { chromium } = require("playwright");
const [out, list, size = "256"] = process.argv.slice(2);
const browser = await chromium.launch(); const page = await (await browser.newContext({ viewport: { width: +size, height: +size } })).newPage();
const errors = []; page.on("pageerror", (e) => errors.push(e.message)); page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
const meta = {};
for (const c of list.split(",")) {
  await page.goto(`http://localhost:5180/creaturegen.html?c=${c}&size=${size}`);
  await page.waitForFunction(() => window.__done, null, { timeout: 120000 });
  const { strips, m } = await page.evaluate(() => ({ strips: window.__strips, m: window.__meta }));
  for (const [a, url] of Object.entries(strips)) fs.writeFileSync(`${out}/${c}_${a}.png`, Buffer.from(url.split(",")[1], "base64"));
  meta[c] = m;
}
fs.writeFileSync(`${out}/meta.json`, JSON.stringify(meta, null, 1));
console.log({ errors }); await browser.close();
