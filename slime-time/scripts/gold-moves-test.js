/* node scripts/gold-moves-test.js : Gold's moves (Dec 3; js/gold-moves.js). Midas gilds, Jackpot rolls its luck. */
const path = require("path"), root = path.join(__dirname, "..");
global.window = global;
require(path.join(root, "js/data.js"));
const D = global.DBH;
global.EVO_TREE = require(path.join(root, "js/evolution-tree.js")).EVO_TREE;
["ro-stats", "species-catalog", "moves", "metal-moves", "gummy-moves", "gold-moves", "elements"].forEach(f => require(path.join(root, "js/" + f + ".js")));
let failed = 0;
function ok(c, m) { if (!c) { failed++; console.log("  FAIL " + m); } else console.log("  ok " + m); }
const W = D.WEAPONS, G = D.GOLD_MOVES, FAN = D.MOVE_FAN.gold;
ok(G && G.ids.length === 19, "19 Gold moves: the starter and a fan of 18");
const inFan = []; FAN.forEach(a => { inFan.push(a[0]); a[1].forEach(b => { inFan.push(b[0]); b[1].forEach(c => inFan.push(c)); }); });
ok(inFan.length === 18 && new Set(inFan).size === 18 && inFan.every(id => W[id] && D.FAN_INFO[id].el === "gold"), "the fan: 2, then 4, then 12, all different");
ok(G.side[FAN[0][0]] === "midas" && G.side[FAN[1][0]] === "jackpot", "the first fork is the side: Midas or Jackpot");
const kinds = new Set(G.ids.map(id => W[id].type));
ok(kinds.size >= 12, "diverse: " + kinds.size + " different kinds of move");
const TPL = { projectile: "scorchLob", burst: "charPulse", beam: "blazeLine", strike: "charThump", mine: "blazePool", chain: "emberBounce", boomerang: "ashSling", orbit: "charMoons", aura: "moltenMantle", arc: "blazeSwat", missile: "slushHunter", nova: "scorchOutburst", march: "mistMarch" };
let worst = 0; G.ids.forEach(id => { const w = W[id], t = W[TPL[w.type]]; w.levels.forEach((lv, i) => { worst = Math.max(worst, (lv.damage / lv.cooldown) / (t.levels[i].damage / t.levels[i].cooldown)); }); });
ok(worst < 1.02, "none deals more per second than the free move it was built from (worst " + worst.toFixed(2) + ")");
const R = G.roll, mean = R.reduce((s, r) => s + r[0] * r[1], 0), tot = R.reduce((s, r) => s + r[1], 0);
ok(Math.abs(tot - 1) < 1e-9 && Math.abs(mean - 1) < 1e-9, "Jackpot's luck averages out to exactly a normal hit (" + R.map(r => "x" + r[0] + " " + r[1] * 100 + "%").join(", ") + ")");
ok(G.ids.filter(id => W[id].roll).every(id => G.side[id] === "jackpot") && G.ids.filter(id => G.side[id] === "jackpot").every(id => W[id].roll), "every Jackpot move rolls, nothing else does");
ok(D.ELEMENTS.moveElement("coinRush") === "midas" && D.ELEMENTS.moveElement("luckyDice") === "jackpot", "Midas moves gild, Jackpot moves dazzle");
ok(D.STATUS.midas.s === "gilded" && D.STATUS.slow.gilded < 1 && D.STATUS.jackpot.s === "dazzled" && D.STATUS.jackpot.taken > 1 && D.STATUS.jackpot.taken <= D.STATUS.dark.taken, "Gilded slows; Dazzled takes a little more, no more than a dark curse");
/* the sim: the roll, over many shots, averages a normal hit and sometimes says JACKPOT */
const MS = require(path.join(root, "js/net/mission-sim.js")).MissionSim;
const sim = new MS({ data: D, seed: 9, hz: 30 }); let seed = 7; sim.rng = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const evs = []; sim.emit = e => evs.push(e);
let sum = 0, n = 4000, jp = 0;
for (let i = 0; i < n; i++) { const RL = G.roll, rr = sim.rng(); let acc = 0, ri = 0; for (ri = 0; ri < RL.length; ri++) { acc += RL[ri][1]; if (rr < acc) break; } ri = Math.min(ri, RL.length - 1); sum += RL[ri][0]; if (ri === RL.length - 1) jp++; }
ok(Math.abs(sum / n - 1) < 0.06 && jp / n > 0.1 && jp / n < 0.2, "rolled " + n + " times: averages x" + (sum / n).toFixed(3) + ", JACKPOT " + (jp / n * 100).toFixed(1) + "% of the time");
const src = require("fs").readFileSync(path.join(root, "js/net/mission-sim.js"), "utf8");
ok(/def\.roll && this\.data\.GOLD_MOVES/.test(src) && /k: "jackpot"/.test(src), "the sim rolls each Jackpot shot as it fires, and calls out a JACKPOT");
/* Dec 3: Jackpot plays with Drops */
{
  const M = G.money, p = { id: 1, bits: 10, hp: 50, maxHp: 100, weapons: [{ id: "slotSpin" }] };
  const s2 = new MS({ data: D, seed: 3, hz: 30 }); s2.player = id => (id === 1 ? p : null); s2.emit = () => {};
  let k = 1; s2.rng = () => { k = (k * 16807) % 2147483647; return k / 2147483647; };
  ok(s2._goldEarn(p) === M.earn && s2._goldEarn({ weapons: [{ id: "midasTouch" }] }) === 1, "a Jackpot Gold earns a quarter more Drops; Midas doesn't");
  const m1 = s2._jackpotPay(p, W.slotSpin, 0, 0, null);
  ok(p.bits === 8 && RLv(m1), "a Jackpot shot costs a Drop and rolls its luck (x" + m1 + ")");
  function RLv(m) { return G.roll.some(r => r[0] === m); }
  p.bits = 0; ok(s2._jackpotPay(p, W.slotSpin, 0, 0, null) === M.broke && p.bits === 0, "broke: it still fires, at x" + M.broke + ", and costs nothing");
  /* the slot machine: over many pulls about a third land three of a kind; each does its thing */
  const seen = {}; let pulls = 3000, sum = 0; p.bits = 1e9; p.hp = 50;
  const ev = []; s2.emit = x => ev.push(x); s2.enemies = []; s2.hurtBud = (pp, d) => { pp.hp -= d; };
  for (let i = 0; i < pulls; i++) { sum += s2._jackpotPay(p, W.slotMachine, 0, 0, null); }
  ev.filter(x => x.k === "slots").forEach(x => { seen[x.hit || "mixed"] = (seen[x.hit || "mixed"] || 0) + 1; });
  const trip = pulls - (seen.mixed || 0);
  ok(trip / pulls > 0.22 && trip / pulls < 0.42 && ["seven", "cherry", "bell", "coin", "skull"].every(s => seen[s] > 0), "Slot Machine: " + (trip / pulls * 100).toFixed(0) + "% of pulls land three of a kind, every combo turns up (" + JSON.stringify(seen) + ")");
  ok(p.bits === 1e9 - pulls * M.slot.cost + (seen.coin || 0) * M.slot.coin.pay, "each pull costs " + M.slot.cost + " Drops; three coins pay " + M.slot.coin.pay + " back");
  ok(sum / pulls < 1.6, "on average a pull hits x" + (sum / pulls).toFixed(2) + " (its 7s), for " + M.slot.cost + " Drops a time");
  /* skulls hurt you and hit everything on screen; bells dazzle everything round you */
  const far = { _id: 9, x: 600, y: 0, hp: 1000, maxHp: 1000, st: {} }, near = { _id: 8, x: 100, y: 0, hp: 1000, maxHp: 1000, st: {} };
  s2.enemies = [far, near]; let hurt = []; s2.hurtEnemy = (en, d) => hurt.push(en._id);
  let r = 0, seq = [0.95, 0.0, 0.0]; s2.rng = () => seq[r++ % 3];         /* reel 1 skull, then copy, copy */
  p.hp = 100; s2._jackpotPay(p, W.slotMachine, 0, 0, null);
  ok(p.hp === 90 && hurt.includes(9) && hurt.includes(8), "three skulls: it hurts you (" + p.hp + "/100) and hits every enemy on screen");
  r = 0; seq = [0.45, 0.0, 0.0]; s2._setStatus = (en, s) => { en.st[s] = 1; }; s2._jackpotPay(p, W.slotMachine, 0, 0, null);
  ok(near.st.dazzled && !far.st.dazzled, "three bells: everything round you is dazzled (not what is far off)");
  /* Big Investment: a fifth of your Drops into one hit; more sunk, harder hit */
  s2.rng = () => 0.99; p.bits = 0; const i0 = s2._jackpotPay(p, W.bigInvestment, 0, 0, null);
  p.bits = 100; const i1 = s2._jackpotPay(p, W.bigInvestment, 0, 0, null); const left = p.bits;
  p.bits = 2000; const i2 = s2._jackpotPay(p, W.bigInvestment, 0, 0, null);
  ok(i0 === M.invest.base && left === 75 && i1 > 1 && i2 > i1 * 2, "Big Investment: broke x" + i0 + ", 25 sunk x" + i1.toFixed(2) + ", 400 sunk x" + i2.toFixed(2) + " (save up and it's devastating)");
}
const e = { _id: 4, x: 0, y: 0, hp: 500, maxHp: 500, radius: 10, st: {} };
sim.rng = () => 0;
sim._applyElement(e, "midas", 100, null, "coinRush"); sim._applyElement(e, "jackpot", 100, null, "luckyDice");
ok(e.st.gilded && e.st.dazzled, "Gilded and Dazzled land on an enemy");
console.log(failed ? failed + " FAILED" : "gold-moves-test: all passed");
process.exit(failed ? 1 : 0);
