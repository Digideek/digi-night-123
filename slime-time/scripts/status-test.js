/* node scripts/status-test.js : element marks (Dec 2, Isaac: "status effects based upon what move you're using.
 * Freezing can freeze an opponent or more than one, depending on how strong the move is. Burning, same... poisoning...
 * arcing with lightning"). data.js STATUS power / spread / arc / stack / onYou; mission-sim.js _applyElement;
 * wild-moves-sim.js _markYou. */
const path = require("path"), root = path.join(__dirname, "..");
global.window = global;
require(path.join(root, "js/data.js"));
const D = global.DBH;
global.EVO_TREE = require(path.join(root, "js/evolution-tree.js")).EVO_TREE;
["ro-stats", "species-catalog", "moves", "elements", "dna", "skill-tree", "egg-lines", "branches", "stage-waves", "weather", "seasons", "biomes", "shop"].forEach(f => { try { require(path.join(root, "js/" + f + ".js")); } catch (e) {} });
const mission = require(path.join(root, "js/net/mission-sim.js"));
require(path.join(root, "js/net/progression.js"));
const auth = require(path.join(root, "js/net/authority.js"));
let failed = 0;
function ok(c, m) { if (!c) { failed++; console.log("  FAIL " + m); } else console.log("  ok " + m); }
const S = D.STATUS;
ok(S.power[3] > S.power[0] * 2 && S.spread.n[3] > S.spread.n[2] && S.arc.n[3] >= 4 && S.stack.max >= 3 && S.onYou && S.magma, "rules: stronger moves mark more often and longer, spread further, arc further; poison stacks; marks reach you too");
let SEED = 4;
function world(form) {
  const sd = ++SEED;
  const sim = new mission.MissionSim({ seed: sd, hz: auth.TICK_HZ, data: D }); const A = new auth.Authority({ sim: sim, seed: sd });
  sim.phase = "playing"; sim.time = 60; sim.runMode = "open";
  A.join({ id: "a", kind: "host-client", hasKeeper: true, form: form || "nimb", x: 6000, y: 6000, mx: 6000, my: 6000, level: 12 });
  sim.enemies.length = 0;
  const p = sim.player("a"); p.hp = p.maxHp = 5000;
  return { sim, A, p };
}
const small = Object.keys(D.ENEMIES).find(k => !D.ENEMIES[k].boss && D.moveStageIdx(k) === 1);
function crowd(w, n, gap) { const out = []; for (let i = 0; i < n; i++) { const e = w.sim.spawnEnemy(small, { keepType: true, quiet: true, x: 7000 + (i % 3) * (gap || 30), y: 7000 + Math.floor(i / 3) * (gap || 30) }); e.hp = e.maxHp = 1e5; out.push(e); } return out; }
const iceFan = D.MOVE_FAN.ice, ice3 = iceFan[0][1][0][1][0], iceStart = D.FAN_STARTER.ice;
const w0 = world();
ok(w0.sim._moveFork(ice3) === 3 && w0.sim._moveFork(iceStart) === 0 && w0.sim._moveFork(iceFan[0][0]) === 1, "a move's strength: the starter 0, the forks 1, 2, 3");
/* chance and time grow with the move */
function procs(el, wid, n) {
  let k = 0, tsum = 0;
  for (let i = 0; i < n; i++) { const w = world(); const [e] = crowd(w, 1); w.sim._applyElement(e, el, 20, { id: "a" }, wid); const s = e.st && (e.st.freeze || e.st.chill); if (s) { k++; tsum += s.t; } }
  return { rate: k / n, t: k ? tsum / k : 0 };
}
const weak = procs("ice", iceStart, 300), strong = procs("ice", ice3, 300);
ok(strong.rate > weak.rate * 1.7 && strong.t > weak.t * 1.3, "a last-fork ice move freezes far more often, and longer (" + Math.round(weak.rate * 100) + "% for " + weak.t.toFixed(1) + " s vs " + Math.round(strong.rate * 100) + "% for " + strong.t.toFixed(1) + " s)");
/* spread: one frozen, then more round it */
let spreadMax = 0, sawFx = false, startSpread = 0;
for (let i = 0; i < 80; i++) {
  const w = world(), es = crowd(w, 7); w.sim.events = [];
  w.sim._applyElement(es[0], "ice", 20, { id: "a" }, ice3);
  const frozen = es.filter(e => e.st && e.st.freeze).length; spreadMax = Math.max(spreadMax, frozen);
  if (w.sim.events.some(x => x.k === "spread" && x.s === "freeze" && x.pts.length >= 4)) sawFx = true;
  const w2 = world(), es2 = crowd(w2, 7); w2.sim._applyElement(es2[0], "ice", 20, { id: "a" }, iceStart); startSpread = Math.max(startSpread, es2.filter(e => e.st && e.st.freeze).length);
}
ok(spreadMax === 1 + S.spread.n[3] && sawFx, "a strong freeze takes " + spreadMax + " at once (it jumps to the nearest " + S.spread.n[3] + "), and the screen is shown it spreading");
ok(startSpread === 1, "the starter move only ever freezes the one it hits");
/* burn spreads too, poison stacks */
const fire3 = D.MOVE_FAN.fire[0][1][0][1][0];
let burnMax = 0; for (let i = 0; i < 80; i++) { const w = world(), es = crowd(w, 7); w.sim._applyElement(es[0], "fire", 20, { id: "a" }, fire3); burnMax = Math.max(burnMax, es.filter(e => e.st && e.st.burn).length); }
ok(burnMax >= 3, "a strong fire move sets several alight (" + burnMax + ")");
{
  const w = world(), [e] = crowd(w, 1); let n = 0;
  for (let i = 0; i < 200 && n < 6; i++) { const had = e.st && e.st.poison ? e.st.poison.n || 1 : 0; w.sim._applyElement(e, "slime", 20, { id: "a" }, null); if (e.st && e.st.poison && (e.st.poison.n || 1) > had) n++; }
  ok(e.st.poison.n === S.stack.max && e.st.poison.dps > 20 * S.slime.dps * 2.5, "poison piles up to " + S.stack.max + " doses, each adding to the damage (" + e.st.poison.dps.toFixed(1) + " a second)");
}
/* lightning arcs */
{
  let best = null;
  for (let i = 0; i < 60 && !best; i++) {
    const w = world(), es = crowd(w, 8, 50); w.sim.events = []; const hp0 = es.map(e => e.hp);
    w.sim._applyElement(es[0], "machine", 30, { id: "a" }, D.MOVE_FAN.lightning[0][1][0][1][0]);
    const arc = w.sim.events.find(x => x.k === "arc");
    if (arc) best = { pts: arc.pts.length / 2, hurt: es.filter((e, k) => k && e.hp < hp0[k]).length, shocked: es.filter(e => e.st && e.st.shock).length };
  }
  ok(best && best.pts === 1 + S.arc.n[3] && best.hurt === S.arc.n[3] && best.shocked === 1 + S.arc.n[3], "a strong lightning shock arcs on through " + S.arc.n[3] + " more, hurting and shocking each (" + JSON.stringify(best) + ")");
}
/* magma */
{
  const molten = D.MOLTEN.list[0], w = world(molten); const [e] = crowd(w, 1); let burns = 0;
  for (let i = 0; i < 200; i++) { e.st = null; e.hp = 1e5; w.sim._hitEnemy ? 0 : 0; if (w.sim._applyElement(e, "magma", 20, { id: "a" }, fire3) && e.st && e.st.burn) burns++; }
  ok(burns > 200 * S.fire.chance * S.power[3] * 0.9 && S.magma.dps > S.fire.dps, "magma burns more often and harder than fire (" + burns + " of 200)");
}
/* on YOUR slime, from wild moves */
{
  const O = S.onYou, keep = [O.shot, O.big]; O.shot = O.big = 1;
  let w = world("nimb"); const [e] = crowd(w, 1); e.x = w.p.mx + 150; e.y = w.p.my;
  w.sim._foeShotHit({ kind: "drop", dmg: 10, type: e.type, hit: 999, el: "ice", w: null, x: w.p.mx, y: w.p.my }, w.p);
  ok(w.p.st && w.p.st.freeze && w.p.st.freeze.t <= O.freeze * 1.01, "a wild ice move can freeze you, briefly (" + (w.p.st && w.p.st.freeze ? w.p.st.freeze.t.toFixed(2) : "-") + " s)");
  const x0 = w.p.x; for (let i = 0; i < 10; i++) w.sim._moveKeeper(w.p, { x: 1, y: 0 }, 1 / 30);
  ok(Math.abs(w.p.x - x0) < 0.5, "frozen: you cannot move");
  for (let i = 0; i < 40; i++) { w.sim.time += 1 / 30; w.sim._tickPlayerStatus(1 / 30); }
  for (let i = 0; i < 12 && !(w.p.st && w.p.st.chill); i++) w.p.budInvuln = 0, w.sim._foeShotHit({ kind: "drop", dmg: 10, type: e.type, hit: 999, el: "ice", w: null, x: w.p.mx, y: w.p.my }, w.p);
  ok(w.p.st && !w.p.st.freeze && w.p.st.chill, "right after a freeze you can only be chilled (slowed), never frozen again at once");
  w = world("nimb");
  for (let i = 0; i < 12 && !(w.p.st && w.p.st.burn); i++) w.p.budInvuln = 0, w.sim._foeShotHit({ kind: "drop", dmg: 60, type: small, hit: 999, el: "fire", w: null, x: w.p.mx, y: w.p.my }, w.p);
  w.p.st.burn.t = 4; w.p.hp = 5; w.p.budInvuln = 0;
  const hpB = w.p.hp; for (let i = 0; i < 30 * 4; i++) { w.sim.time += 1 / 30; w.sim._tickPlayerStatus(1 / 30); }
  ok(w.p.hp < hpB, "a burn eats at you (" + hpB + " -> " + w.p.hp.toFixed(1) + ")");
  ok(w.p.hp >= 1, "but a burn never takes your last point (" + w.p.hp.toFixed(1) + ")");
  w = world("nimb"); w.p.st = { curse: { t: 3 } }; let h0 = w.p.hp; w.sim.hurtBud(w.p, 50, null); const cursed = h0 - w.p.hp;
  w = world("nimb"); h0 = w.p.hp; w.sim.hurtBud(w.p, 50, null); const plain = h0 - w.p.hp;
  ok(cursed > plain * 1.1, "cursed by a dark move, hits hurt more (" + Math.round(cursed) + " vs " + Math.round(plain) + ")");
  w = world("nimb"); const g = w.sim.spawnEnemy(small, { keepType: true, quiet: true, x: w.p.mx - 60, y: w.p.my }); const gx = w.p.mx;
  w.sim._foeShotHit({ kind: "ring", dmg: 5, type: small, hit: 999, el: "wind", w: null, x: g.x, y: g.y, eid: g._id }, w.p);
  ok(w.p.mx > gx + 20, "a wind move blows you back (" + Math.round(w.p.mx - gx) + " px)");
  ok(w.sim.snapshot().players[0].stb !== undefined, "your marks reach the screen");
  O.shot = keep[0]; O.big = keep[1];
}
console.log(failed ? failed + " FAILED" : "status-test: all passed");
process.exit(failed ? 1 : 0);
