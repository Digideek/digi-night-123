/* node scripts/gummy-moves-test.js : Gummy's moves (Dec 3; js/gummy-moves.js). Sweet looks after your horde, Sour attacks. */
const path = require("path"), root = path.join(__dirname, "..");
global.window = global;
require(path.join(root, "js/data.js"));
const D = global.DBH;
global.EVO_TREE = require(path.join(root, "js/evolution-tree.js")).EVO_TREE;
["ro-stats", "species-catalog", "moves", "metal-moves", "gummy-moves", "elements"].forEach(f => require(path.join(root, "js/" + f + ".js")));
let failed = 0;
function ok(c, m) { if (!c) { failed++; console.log("  FAIL " + m); } else console.log("  ok " + m); }
const W = D.WEAPONS, G = D.GUMMY_MOVES, FAN = D.MOVE_FAN.gummy;
ok(G && G.ids.length === 19, "19 Gummy moves: the starter and a fan of 18");
const inFan = []; FAN.forEach(a => { inFan.push(a[0]); a[1].forEach(b => { inFan.push(b[0]); b[1].forEach(c => inFan.push(c)); }); });
ok(inFan.length === 18 && new Set(inFan).size === 18 && inFan.every(id => W[id] && D.FAN_INFO[id].el === "gummy"), "the fan: 2, then 4, then 12, all different");
ok(G.side[FAN[0][0]] === "sweet" && G.side[FAN[1][0]] === "sour", "the first fork is the side: Sweet or Sour");
const kinds = new Set(G.ids.map(id => W[id].type));
ok(kinds.size >= 12, "diverse: " + kinds.size + " different kinds of move (" + [...kinds].join(", ") + ")");
const sup = G.ids.filter(id => W[id].support);
ok(sup.length === 3 && sup.every(id => G.side[id] === "sweet"), "three Sweet moves look after the horde: " + sup.join(", "));
const TPL = { projectile: "scorchLob", burst: "charPulse", beam: "blazeLine", strike: "charThump", mine: "blazePool", chain: "emberBounce", boomerang: "ashSling", orbit: "charMoons", aura: "moltenMantle", arc: "blazeSwat", missile: "slushHunter", nova: "scorchOutburst", march: "mistMarch" };
let worst = 0; G.ids.forEach(id => { const w = W[id], t = W[TPL[w.type]]; w.levels.forEach((lv, i) => { worst = Math.max(worst, (lv.damage / lv.cooldown) / (t.levels[i].damage / t.levels[i].cooldown)); }); });
ok(worst < 1.02, "none deals more per second than the free move it was built from (worst " + worst.toFixed(2) + ")");
ok(D.ELEMENTS.moveElement("taffyLash") === "sweet" && D.ELEMENTS.moveElement("sourBelt") === "sour", "Sweet moves stick, Sour moves sting");
ok(D.STATUS.sweet.s === "sticky" && D.STATUS.slow.sticky < 1 && D.STATUS.sour.s === "sour" && D.STATUS.sour.dealt < 1, "Sticky slows; Sour weakens and stings");
/* the sim: a Sweet support move heals your followers nearby and they hit harder, and only yours */
const MS = require(path.join(root, "js/net/mission-sim.js")).MissionSim;
const sim = new MS({ data: D, seed: 5, hz: 30 }); sim.rng = () => 0;
const p = { id: 7, x: 0, y: 0 }; sim.player = id => (id === 7 ? p : null);
const mine = { _id: 1, x: 60, y: 0, hp: 40, maxHp: 100, horde: 7 }, far = { _id: 2, x: 900, y: 0, hp: 40, maxHp: 100, horde: 7 }, other = { _id: 3, x: 30, y: 0, hp: 40, maxHp: 100, horde: 9 };
sim.enemies = [mine, far, other];
const base = sim._hordeDmg(mine);
const n = sim._sweetSupport(p, W.honeyGlaze, W.honeyGlaze.levels[2]);
ok(n === 1 && mine.hp > 40 && far.hp === 40 && other.hp === 40, "Honey Glaze heals your follower in reach (" + mine.hp + "/100), not one far off, not someone else's");
ok(sim._hordeDmg(mine) > base * 1.2, "and it hits harder for a while (x" + (sim._hordeDmg(mine) / base).toFixed(2) + ")");
for (let i = 0; i < 14; i++) sim._updateHorde(0.5), sim._hordeT = 0;
ok(Math.abs(sim._hordeDmg(mine) - base) < 1e-9, "until the buff wears off");
/* Dec 3: Sweet's heals and power-ups reach other players close by too (at half strength), never a foe */
{
  const pal = { id: 8, x: 40, y: 0, mx: 40, my: 0, hp: 50, maxHp: 100, hasKeeper: true }, foe = { id: 9, x: 30, y: 0, mx: 30, my: 0, hp: 50, maxHp: 100, hasKeeper: true }, gone = { id: 10, x: 2000, y: 0, mx: 2000, my: 0, hp: 50, maxHp: 100 };
  p.mx = 0; p.my = 0; sim.players = [p, pal, foe, gone]; sim.time = 10;
  sim._pvpFoes = (a, b) => (a === foe || b === foe);
  sim._sweetSupport(p, W.honeyGlaze, W.honeyGlaze.levels[2]);
  ok(pal.hp > 50 && pal.hp < 50 + 100 * W.honeyGlaze.support.heal && pal.sweetUntil > 10 && pal.sweetMul > 1, "Honey Glaze heals a friend nearby, at half strength (" + pal.hp + "/100), and powers them up (x" + pal.sweetMul.toFixed(2) + ")");
  ok(foe.hp === 50 && !foe.sweetUntil && gone.hp === 50, "but not a player you're fighting, nor one far off");
  sim.players = [];
}
/* Dec 3: Sour is the fighter, Sweet the support */
{
  const ES = D.ELEMENT_STATS;
  ok(ES.gummySour.damage > 1 && ES.gummySour.taken < 1 && ES.gummySweet.damage < 1 && ES.gummySweet.taken > 1, "Sour hits harder and takes hits better; Sweet is softer");
  ok(ES.gummySour.damage <= ES.magma.damage, "and Sour still hits no harder than magma, a free element");
  const q = { id: 11, form: "x", weapons: [{ id: "sourSpray" }], skills: {} };
  sim._hordeEl = () => "gummy";
  ok(sim._gummySide(q) === "sour", "a Gummy that took a Sour move is Sour");
  q.weapons = [{ id: "sugarRush" }]; ok(sim._gummySide(q) === "sweet", "one that took a Sweet move is Sweet");
  sim._hordeEl = () => "fire"; ok(sim._gummySide(q) === "", "and nothing else is either");
  delete sim._hordeEl;
}
const e = { _id: 4, x: 0, y: 0, hp: 500, maxHp: 500, radius: 10, st: {} };
sim._applyElement(e, "sour", 100, null, "sourBelt"); sim._applyElement(e, "sweet", 100, null, "taffyLash");
ok(e.st.sour && e.st.sour.dps > 0 && e.st.sticky, "Sour and Sticky land on an enemy");
console.log(failed ? failed + " FAILED" : "gummy-moves-test: all passed");
process.exit(failed ? 1 : 0);
