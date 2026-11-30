import assert from "node:assert/strict";
import test from "node:test";
import { readFile } from "node:fs/promises";

const read = path => readFile(new URL("../" + path, import.meta.url), "utf8");
test("garden uses independent blooms and capped butterfly display", async () => {
  const component = await read("components/celestial-garden.tsx");
  const css = await read("app/celestial-garden.css");
  assert.match(component, /period: 13/);
  assert.match(component, /period: 17/);
  assert.match(component, /period: 19/);
  assert.match(component, /index === 2/);
  assert.match(css, /@media\(max-width:700px\)\{\.garden-desktop-only\{display:none\}/);
  assert.match(component, /onClick=\{fly\}/);
  assert.match(component, /length: 12/);
});
test("vertigo enters the existing live game path after three seconds", async () => {
  const component = await read("components/celestial-garden.tsx");
  const page = await read("app/page.tsx");
  assert.match(component, /BOTANICAL_VERTIGO_MS = 3000/);
  assert.match(component, /setTimeout\(onComplete, BOTANICAL_VERTIGO_MS\)/);
  assert.match(page, /setMode\("vertigo"\)/);
  assert.match(page, /finishVertigo = useCallback\(\(\) => setMode\("game"\)/);
  assert.match(page, /game.phase === "waiting"/);
});
test("placeholder assets are valid SVG files", async () => {
  for (const name of ["lily", "vine", "dandelion", "wing"]) assert.match(await read("public/garden/" + name + ".svg"), /<svg [\s\S]+<\/svg>/);
});
