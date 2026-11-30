import assert from "node:assert/strict";
import test from "node:test";
import { readFile } from "node:fs/promises";
const read=async path=>readFile(new URL("../"+path,import.meta.url),"utf8");
test("both realm timepieces use the actual scroll playback time",async()=>{
 const scroll=await read("components/heartbeat-scroll.tsx"),time=await read("components/celestial-timepieces.tsx");
 assert.match(scroll,/const animated = silver \|\| crimson/);
 assert.match(scroll,/video\.current\?\.currentTime/);
 assert.match(scroll,/crimson-transparent\.webm/);
 assert.match(time,/Math\.ceil\(\(DURATION-elapsed\)\/1000\)/);
 assert.match(time,/realm === "silver" \? 15 : 10/);
 assert.match(time,/data-drain/);
});
test("rewind uses existing exit confirmation, not direct forfeiture",async()=>{
 const page=await read("app/page.tsx"),time=await read("components/celestial-timepieces.tsx");
 assert.match(page,/function turnBackTime\(\)/);
 const handler=page.slice(page.indexOf("function turnBackTime()"),page.indexOf("const finishVertigo"));
 assert.match(handler,/setExitOpen\(true\)/);assert.doesNotMatch(handler,/exitMatch\(/);
 assert.match(time,/setTurn\(-360\*progress\)/);
 assert.match(time,/Turn back time to earlier pages/);
 assert.match(page,/crimson=\{theme === "blood"\}/);
});

test("room-code and waiting screens both offer a safe return path",async()=>{
 const page=await read("app/page.tsx");
 assert.match(page,/clearance-back-actions/);
 assert.match(page,/waiting-back-button/);
 assert.match(page,/game.phase === "waiting" \? <>/);
 assert.match(page,/exitMatch\("close", true\)/);
 assert.match(page,/if \(returnAfter\) returnToLobby\(\)/);
 assert.ok((page.match(/\{exitDialog\}/g)??[]).length===2);
});
