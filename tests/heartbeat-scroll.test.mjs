import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
const read = path => readFile(new URL("../"+path,import.meta.url),"utf8");
test("silver and Blood Moon share the original animated scroll structure",async()=>{
 const page=await read("app/page.tsx"),scroll=await read("components/heartbeat-scroll.tsx"),css=await read("app/heartbeat-scroll.css");
 assert.match(page,/silver=\{theme === "blue"\}/);
 assert.match(scroll,/HEARTBEAT_DURATION_MS = 16000/);
 assert.match(scroll,/silver-transparent\.webm/);
 assert.match(scroll,/transparent-fallback\.webp/);
 assert.doesNotMatch(scroll,/\.mp4/);
 assert.match(css,/heartbeat-video:not\(\.has-alpha\)\{visibility:hidden\}/);
 assert.match(scroll,/autoPlay muted playsInline/);
 assert.match(scroll,/onEnded=\{finished\}/);
 assert.match(scroll,/getImageData\(0, 0, 1, 1\)/);
 assert.match(css,/aspect-ratio:304\/491/);
 assert.match(css,/object-fit:contain/);
 assert.doesNotMatch(css,/overflow-y:auto/);
 assert.match(scroll,/const art = crimson \? "crimson" : "silver"/);
 assert.match(scroll,/\$\{art\}-scroll-top\.png/);
 assert.match(scroll,/\$\{art\}-scroll-bottom\.png/);
 assert.match(scroll,/\$\{art\}-rolled\.png/);
 assert.match(page,/crimson=\{theme === "blood"\}/);
 assert.match(css,/crimson-scroll-middle\.png/);
 assert.match(css,/aspect-ratio:306\/92/);
 assert.doesNotMatch(scroll,/timepiece-legacy-scroll/);
 assert.match(css,/silver-scroll-middle\.png[^\n]+repeat-y/);
});
test("invitation content remains live and all original controls remain present",async()=>{
 const page=await read("app/page.tsx"),scroll=await read("components/heartbeat-scroll.tsx");
 for(const label of ["create our table","i have a secret code","enter their orbit","go back","our past lives","read the chronicles","the cards are only"]) assert.ok(page.includes(label),label);
 for(const id of ["name","code"])assert.ok(page.includes('id="'+id+'"'));
 assert.match(scroll,/\{toggleControl\}<div className="scroll-content">\{children\}/);
 assert.match(page,/<ConstellationMap \/>/);
 assert.match(page,/<CelestialGarden /);
});

test("compact silver invitation uses document sky and responsive frame widths",async()=>{
 const css=await read("app/heartbeat-scroll.css");
 assert.match(css,/is-unfurled\{width:min\(500px/);
 assert.match(css,/is-unfurled\{width:78vw/);
 assert.match(css,/background-attachment:scroll/);
 assert.match(css,/is-unfurled\) \.constellation-map\{background:none\}/);
 assert.match(css,/min-height:44px/);
});