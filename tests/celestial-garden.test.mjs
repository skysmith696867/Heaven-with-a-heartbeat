import assert from "node:assert/strict";
import test from "node:test";
import { readFile } from "node:fs/promises";

const read = path => readFile(new URL("../" + path, import.meta.url));
const source = async path => (await read(path)).toString("utf8");
test("approved lilies independently bloom and reverse; vines tighten and relax", async () => {
  const component = await source("components/celestial-garden.tsx");
  const css = await source("app/celestial-garden.css");
  for (const period of [13,17,19,15]) assert.match(component, new RegExp("period: " + period));
  assert.match(css, /approved-bright-green-lily-frames\.png/);
  assert.match(css, /35%,68%\{background-position:100% 0\}92%,100%\{background-position:0 0\}/);
  assert.match(css, /approved-vine-tile\.png/);
  for (const side of ["left","right","top","bottom"]) assert.match(css,new RegExp("\\.is-tightened \\.garden-vine-"+side));
});
test("butterflies use approved art and cap mobile at two; seed heads regenerate", async () => {
  const component = await source("components/celestial-garden.tsx");
  const css = await source("app/celestial-garden.css");
  assert.match(component, /index === 2/);
  assert.match(css, /@media\(max-width:700px\)\{\.garden-desktop-only\{display:none\}/);
  assert.match(component, /onClick=\{fly\}/);
  assert.match(css, /stained-glass-butterfly\.png/);
  assert.match(component, /SEED_COUNT = 24/);
  assert.match(component, /setTimeout\(\(\) => setScattered\(false\), SEED_RECOVERY_MS\)/);
  assert.match(css, /\.is-scattered \.garden-dandelion-head/);
});
test("vertigo enters the existing live game path after three seconds", async () => {
  const component = await source("components/celestial-garden.tsx");
  const page = await source("app/page.tsx");
  assert.match(component, /BOTANICAL_VERTIGO_MS = 3000/);
  assert.match(component, /setTimeout\(onComplete, BOTANICAL_VERTIGO_MS\)/);
  assert.match(page, /setMode\("vertigo"\)/);
  assert.match(page, /finishVertigo = useCallback\(\(\) => setMode\("game"\)/);
  assert.match(page, /game.phase === "waiting"/);
});
test("approved original art and derivative sprites have the expected formats", async () => {
  for (const name of ["approved-bright-green-lily.gif", "approved-sparse-vine-bloom.gif"]) assert.equal((await read("public/garden/" + name)).subarray(0,3).toString(),"GIF");
  for (const name of ["approved-bright-green-lily-frames.png", "approved-vine-tile.png", "stained-glass-butterfly.png", "dandelion-reference.png"]) assert.equal((await read("public/garden/" + name)).subarray(1,4).toString(),"PNG");
});
