import assert from "node:assert/strict";
import test from "node:test";
import { readFile } from "node:fs/promises";

const read = path => readFile(new URL("../" + path, import.meta.url));
const source = async path => (await read(path)).toString("utf8");
test("approved lilies independently bloom and reverse; vines tighten and relax", async () => {
  const component = await source("components/celestial-garden.tsx");
  const css = await source("app/celestial-garden.css");
  assert.match(component,/LILY_LAST_FRAME = 24/);
  assert.match(component,/LILY_FRAME_MS = 90/);
  assert.match(component,/function Lily\(/);
  assert.match(component,/onClick=\{toggleLily\}/);
  assert.match(component,/targetFrame.current === LILY_LAST_FRAME \? 0 : LILY_LAST_FRAME/);
  assert.match(component,/currentFrame.current = target/);
  assert.match(component,/setFrame\(target\)/);
  assert.match(css, /approved-bright-green-lily-frames\.png/);
  assert.match(css,/var\(--lily-frame,0%\) 0\/2500% 100%/);
  assert.doesNotMatch(css,/@keyframes garden-bloom/);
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

test("butterflies have unique cross-vine perches and share the tightening geometry", async () => {
  const component = await source("components/celestial-garden.tsx");
  const css = await source("app/celestial-garden.css");
  const slots = [...component.matchAll(/\{side:"(left|right|top|bottom)",along:(\d+),mobileAlong:(\d+)\}/g)];
  assert.equal(slots.length,6);
  assert.equal(new Set(slots.map(slot=>slot[1]+":"+slot[2])).size,6);
  assert.equal(new Set(slots.slice(0,4).map(slot=>slot[1]+":"+slot[3])).size,4);
  for (let i=0;i<slots.length;i+=2) assert.notEqual(slots[i][1],slots[i+1][1]);
  for (const side of ["left","right","top","bottom"]) assert.match(css,new RegExp('data-vine="'+side+'"'));
  assert.match(css,/--vine-side-inset:50px/);
});
test("dandelion stem is a bright green S curve with independently phased breeze", async () => {
  const component = await source("components/celestial-garden.tsx");
  const css = await source("app/celestial-garden.css");
  assert.match(component,/garden-dandelion-stem" d="M50 112 C[^"]+ S[^"]+" stroke="#82dc50"/);
  assert.match(css,/@keyframes garden-breeze/);
  assert.match(css,/animation-delay:-2.3s/);
});