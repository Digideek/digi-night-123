/* node scripts/gl-sweep-test.js : the graphics card never fills up with old frames (Dec 5, Isaac: "every other... he
 * disappears" while walking, late in a Night Siege). With a fake graphics card that runs out of room: textures whose
 * canvas is gone are freed, idle ones are freed once a lot are loaded, and when an upload fails for room, room is
 * made and it loads anyway, so the frame still shows. */
const path = require("path"), root = path.join(__dirname, "..");
global.window = global;
const G = require(path.join(root, "js/gl/renderer.js"));
let failed = 0;
function ok(c, m) { if (!c) { failed++; console.log("  FAIL " + m); } else console.log("  ok " + m); }
/* a fake card with room for CAP textures */
let CAP = 1000, live = 0, oom = false;
const gl = {
  TEXTURE_2D: 1, RGBA: 2, UNSIGNED_BYTE: 3, CLAMP_TO_EDGE: 4, REPEAT: 5, NEAREST: 6, LINEAR: 7, TEXTURE_WRAP_S: 8, TEXTURE_WRAP_T: 9, TEXTURE_MIN_FILTER: 10, TEXTURE_MAG_FILTER: 11, OUT_OF_MEMORY: 1285, NO_ERROR: 0,
  createTexture() { return { up: false }; },
  deleteTexture(t) { if (t && t.up) { live--; t.up = false; } },
  bindTexture() {}, texParameteri() {},
  texImage2D(a, b, c, d, e, src) { const t = this._bound; if (live >= CAP) { oom = true; return; } live++; },
  getError() { const e = oom ? 1285 : 0; oom = false; return e; }
};
/* texImage2D needs to know which texture: track the bound one */
gl.bindTexture = function (k, t) { this._bound = t; };
gl.texImage2D = function (a, b, c, d, e, src) { const t = this._bound; if (t.up) return; if (live >= CAP) { oom = true; return; } live++; t.up = true; };
const R = Object.create(G.Renderer.prototype);
Object.assign(R, { gl, stats: { live: 0, textures: 0 }, _texMap: new WeakMap(), _texId: 0, _recs: [], _frameN: 0, flush() {} });
R._none = { tex: {}, keep: true, none: true }; R._white = { tex: {}, keep: true };
const cv = (n) => ({ width: 192, height: 192, n });
/* 1: a long night: canvases come and go (hit flashes, tints), each drawn a while then dropped */
let keepAlive = [], fails = 0, drawn = 0;
for (let f = 0; f < 6000; f++) {
  R._frameN++; if (R._frameN % 120 === 0) R.sweepTextures(false);
  if (f % 3 === 0) { keepAlive.push(cv(f)); if (keepAlive.length > 40) keepAlive.shift(); }   /* old ones fall out of use */
  for (const c of keepAlive.slice(-8)) { const r = R.upload(c, { nearest: true }); drawn++; if (r === R._none) fails++; }
}
const blank = R._recs.filter(r => r.tex && !r.tex.up && !r.keep).length;
ok(fails === 0 && blank === 0, "a long night of frames coming and going: every frame drew, none loaded blank (" + drawn + " draws, card holds " + CAP + ")");
ok(live <= CAP && (R.stats.freed || 0) > 0, "old textures were let go (" + R.stats.freed + " freed, " + live + " on the card now)");
/* 2: the card is full of textures still held but idle: a new frame still loads */
CAP = 50; live = 0; R._recs = []; R._texMap = new WeakMap(); R.stats.live = 0;
const held = []; for (let i = 0; i < 50; i++) { held.push(cv("h" + i)); R.upload(held[i], {}); }
R._frameN += 100;
const r2 = R.upload(cv("new"), {});
ok(r2 !== R._none && r2.tex, "the card is full, a new frame comes: room is made and it shows");
/* 3: something drawn every frame is never let go */
const mine = cv("mine"); let lost = 0;
for (let f = 0; f < 3000; f++) { R._frameN++; const r = R.upload(mine, {}); if (r === R._none) lost++; if (f % 60 === 0) R.sweepTextures(f % 120 === 0); }
ok(lost === 0 && R._texMap.get(mine) && R._texMap.get(mine).tex, "a frame drawn every moment stays loaded");
console.log(failed ? failed + " failed" : "gl-sweep-test: all passed");
process.exit(failed ? 1 : 0);
