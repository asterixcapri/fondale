// Run from the repository with Playwright's Chromium installed.
import { chromium } from "playwright";
import { readFileSync, writeFileSync } from "node:fs";
import { renderMotion } from "./scenery.mjs";
import { renderObjects } from "./objects.mjs";

const root = new URL("../../", import.meta.url);
const inputs = {
  adrift: "art/motion/adrift.png",
  dusk: "art/motion/dusk.jpg",
  deck: "src/scenes/drifting-boat/background.png",
  gozzo: "src/scenes/harbour/gozzo.png",
  winch: "src/scenes/harbour/winch-missing-handle.png",
  arm: "src/objects/winch-handle/installed.png",
  nets: "src/scenes/harbour/nets-covering.png",
  moved: "src/scenes/harbour/nets-moved.png",
  locked: "src/scenes/cloister/well-lubricated.png",
  freed: "src/scenes/cloister/well-freed.png",
  "oil-flask": "art/objects/oil-flask/master.png",
  "sealed-letter": "art/objects/sealed-letter/master.png",
  "oilskin-bundle": "art/motion/bundle-study.png",
};
const sources = Object.fromEntries(Object.entries(inputs).map(([id,path]) => {
  const type = path.endsWith(".jpg") ? "jpeg" : "png";
  return [id, "data:image/" + type + ";base64," + readFileSync(new URL(path, root)).toString("base64")];
}));
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
try {
  const page = await browser.newPage();
  for (const render of [renderMotion, renderObjects]) {
    const sheets = await page.evaluate(render, sources);
    for (const [path, url] of Object.entries(sheets)) {
      if (!url.startsWith("data:image/webp;base64,")) throw Error(path);
      writeFileSync(new URL("src/" + path + ".webp", root), Buffer.from(url.split(",")[1], "base64"));
    }
  }
} finally {
  await browser.close();
}
