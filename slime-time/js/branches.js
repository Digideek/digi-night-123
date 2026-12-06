/* Element branches (Dec 2, Isaac): a Clear Slime picks one of five base elements at level 5; at the morph into a
 * Baron it either doubles down on it or turns into its partner element (data.js BRANCH):
 *   fire -> magma    water -> ice    earth -> poison    wind -> lightning    light -> dark
 * Magma is new. It has no slimes of its own in the old roster, so this file makes them: a Molten version of every
 * grown fire slime (Baron and up), with the same shape and fire's moves, a magma body (dark crust, glowing seams;
 * scripts/art/slimes, el "magma") and magma's own stats (data.js ELEMENT_STATS: slow, tough, hard-hitting, wide
 * blasts). Their morphs follow fire's, onto the Molten version of wherever fire would go.
 * Load after egg-lines.js. */
(function (root) {
  var D = root.DBH, T = root.EVO_TREE || (typeof EVO_TREE !== "undefined" ? EVO_TREE : null);
  if (!D || !D.SPECIES || !D.fanElementOf || !D.moveStageIdx || !T) return;
  /* ---- Dec 5 (Isaac: "create the new final forms of the slimes that didn't have their final forms"). Twelve Kings had no
   * Emperor of their own element to grow into (every route left their element, which an element egg can't take now).
   * Each gets an Emperor of its own: its line's face and body, grown to the top, with the stats and moves of an Emperor of
   * its element (tmpl). Its sheet is drawn by scripts/art/slimes (species.json). The King's old routes stay, for slimes
   * free to change element. Added before the Molten slimes below, so the two fire ones get Molten versions too. ---- */
  var NEW_EMP = [
    { id: "flumomar", name: "Flumomar", king: "flumoom", tmpl: "gelorus" },
    { id: "whimorus", name: "Whimorus", king: "whimolm", tmpl: "gelorus" },
    { id: "belogon", name: "Belogon", king: "beloom", tmpl: "lulorus" },
    { id: "zumbomar", name: "Zumbomar", king: "zumboom", tmpl: "pumorus" },
    { id: "zimomar", name: "Zimomar", king: "zimoom", tmpl: "pumorus" },
    { id: "embogon", name: "Embogon", king: "embaro", tmpl: "pumorus" },
    { id: "halmorus", name: "Halmorus", king: "halmolm", tmpl: "bolborus" },
    { id: "nimbomar", name: "Nimbomar", king: "nimbolm", tmpl: "bolborus" },
    { id: "lumogon", name: "Lumogon", king: "lumoom", tmpl: "bolborus" },
    { id: "brimogon", name: "Brimogon", king: "brimolm", tmpl: "bolborus" },
    { id: "shilomar", name: "Shilomar", king: "shiloom", tmpl: "belorus" },
    { id: "morborus", name: "Morborus", king: "morbolm", tmpl: "halmomar" }
  ];
  (function () {
    var i, e, kb, std, sp, c2;
    for (i = 0; i < NEW_EMP.length; i++) {
      e = NEW_EMP[i];
      if (D.SPECIES[e.id] || !D.SPECIES[e.king] || !D.SPECIES[e.tmpl] || !T.species[e.tmpl]) continue;
      sp = JSON.parse(JSON.stringify(D.SPECIES[e.tmpl])); sp.id = e.id; sp.name = e.name; sp.color = D.SPECIES[e.king].color || sp.color; sp.belly = D.SPECIES[e.king].belly || sp.belly;
      sp.evolutions = []; sp.newEmperor = e.king; D.SPECIES[e.id] = sp;
      if (D.ENEMIES && D.ENEMIES[e.tmpl]) { c2 = JSON.parse(JSON.stringify(D.ENEMIES[e.tmpl])); c2.id = e.id; c2.name = e.name; c2.color = sp.color; c2.noWild = true; D.ENEMIES[e.id] = c2; }
      c2 = JSON.parse(JSON.stringify(T.species[e.tmpl])); c2.id = e.id; c2.name = e.name; T.species[e.id] = c2;
      T.branches[e.id] = [];
      kb = T.branches[e.king] = T.branches[e.king] || [];
      std = kb.filter(function (b) { return b.kind === "standard"; })[0] || kb[0] || { conditions: { minLevel: 50 }, priority: 50 };
      kb.push({ to: e.id, kind: "standard", priority: (std.priority || 50) - 1, conditions: JSON.parse(JSON.stringify(std.conditions || {})), ownEmperor: true });
      kb.push({ to: e.id, kind: "fallback", priority: 19, conditions: { minLevel: ((std.conditions && std.conditions.minLevel) || 1) + 1 }, ownEmperor: true });
      if (D.SPECIES[e.king].evolutions) D.SPECIES[e.king].evolutions.push({ to: e.id });
    }
    D.NEW_EMPERORS = NEW_EMP.map(function (x) { return x.id; });
  })();
  var SUF = "_mg", src = [], set = {}, id, k, c, i;
  for (id in D.SPECIES) {
    if (id.slice(-SUF.length) === SUF) continue;
    if (D.fanElementOf(id) === "fire" && D.moveStageIdx(id) >= 3 && D.ENEMIES && D.ENEMIES[id] && T.species && T.species[id]) { src.push(id); set[id] = 1; }
  }
  function cl(o) { return o ? JSON.parse(JSON.stringify(o)) : o; }
  function to(x) { return set[x] ? x + SUF : x; }
  for (i = 0; i < src.length; i++) {
    id = src[i]; k = id + SUF;
    c = cl(D.SPECIES[id]); c.id = k; c.name = "Molten " + c.name; c.family = "magma"; c.molten = id;
    c.color = "#6a1c0c"; c.belly = "#ff8a2a";
    if (c.evolutions) c.evolutions = c.evolutions.map(function (e) { e = cl(e); e.to = to(e.to); return e; });
    D.SPECIES[k] = c;
    c = cl(D.ENEMIES[id]); c.id = k; c.name = "Molten " + (c.name || D.SPECIES[id].name); c.color = "#6a1c0c"; c.accent = "#ff8a2a"; c.molten = id;
    D.ENEMIES[k] = c;
    c = cl(T.species[id]); c.id = k; c.name = "Molten " + c.name; T.species[k] = c;
    if (T.branches && T.branches[id]) T.branches[k] = T.branches[id].map(function (b) { b = cl(b); b.to = to(b.to); return b; });
  }
  D.MOLTEN = { suffix: SUF, of: function (x) { return set[x] ? x + SUF : null; }, list: src.map(function (x) { return x + SUF; }) };

  /* ---- Magma and Poison eggs (Dec 2, Isaac). Neither element had small slimes, so each gets a line of its own:
   *   Magma Egg   Molten Plubi -> Molten Plubel -> Molten Plub -> Molten Plubar (fire's Fire Egg 1 line, in magma)
   *   Poison Egg  Toxic Zimi -> Toxic Zimin -> Toxic Zimer -> poison Barons (the water seedlings that grow into Zimer,
   *               the one poison Knight, in poison)
   * Their morphs keep to their own element. The egg opens when you turn to that element at the split (game.js). ---- */
  function cloneLine(o) {
    var L = D.LINES && D.LINES[o.src], ids = [L.egg, L.seedling, L.training, o.knight || L.knight], cset = {}, j, x, nid, sp, br, kept, std;
    if (!L) return null;
    for (j = 0; j < ids.length; j++) cset[ids[j]] = ids[j] + o.suf;
    function map(t) { return cset[t] || (o.el === "magma" && D.MOLTEN.of(t)) || t; }
    for (j = 0; j < ids.length; j++) {
      x = ids[j]; nid = cset[x]; sp = cl(D.SPECIES[x]);
      sp.id = nid; sp.name = sp.hatchTo ? "Egg" : o.prefix + sp.name; sp.family = o.family; sp.line = o.id; sp.molten = x; sp.color = o.color; sp.belly = o.belly;
      if (sp.hatchTo) { sp.hatchTo = map(sp.hatchTo); sp.eggFrame = "egg_" + cset[L.seedling]; }
      if (sp.evolutions) sp.evolutions = sp.evolutions.map(function (e) { e = cl(e); e.to = map(e.to); return e; }).filter(function (e) { return D.SPECIES[e.to] && (D.SPECIES[e.to].hatchTo || D.fanElementOf(e.to) === o.el || cset[e.to]); });
      D.SPECIES[nid] = sp;
      if (D.ENEMIES && D.ENEMIES[x]) { c = cl(D.ENEMIES[x]); c.id = nid; c.name = sp.name; c.color = o.color; c.molten = x; D.ENEMIES[nid] = c; }
      if (T.species[x]) { c = cl(T.species[x]); c.id = nid; c.name = sp.name; T.species[nid] = c; }
    }
    /* morphs: only onto its own element (or the next of its own line); at least one ordinary way on */
    for (j = 1; j < ids.length; j++) {
      x = ids[j]; nid = cset[x]; br = (T.branches && T.branches[x]) || [];
      kept = br.map(function (b) { b = cl(b); b.to = map(b.to); return b; }).filter(function (b) { return D.SPECIES[b.to] && (D.fanElementOf(b.to) === o.el || (cset[x] && b.to === cset[ids[j + 1]])); });
      std = kept.filter(function (b) { return b.kind === "standard"; })[0];
      if (!std && kept.length) { std = cl(kept[0]); std.kind = "standard"; std.priority = 52; kept.push(std); }
      if (!kept.some(function (b) { return b.kind === "fallback"; }) && std) { var fb = cl(std); fb.kind = "fallback"; fb.priority = 20; kept.push(fb); }
      T.branches[nid] = kept;
    }
    D.LINES[o.id] = { egg: cset[L.egg], seedling: cset[L.seedling], training: cset[L.training], knight: cset[ids[3]], baron: o.baron || map(L.baron) };
    var egg = { id: o.id, name: o.eggName, egg: cset[L.egg], hatch: cset[L.seedling], frame: "egg_" + cset[L.seedling], element: o.el,
      blurb: "Hatches into " + D.SPECIES[cset[L.seedling]].name + ", then " + D.SPECIES[cset[L.training]].name + ", then " + D.SPECIES[cset[ids[3]]].name + "." };
    egg.sortKey = ["fire", "magma", "water", "ice", "earth", "poison", "wind", "lightning", "light", "dark"].indexOf(o.el) * 100 + 1; egg.siblings = [o.id];
    D.EGGS.push(egg);
    if (D.CLEAR && D.CLEAR.pool) D.CLEAR.pool[o.el] = [{ form: cset[ids[3]], egg: cset[L.egg], line: o.id, flavor: null }];
    return cset;
  }
  var c;
  if (D.LINES && D.EGGS && !D.LINES.magma) {
    D.MAGMA_LINE = cloneLine({ id: "magma", src: "plub", suf: "_mg", el: "magma", family: "magma", prefix: "Molten ", eggName: "Magma Egg", color: "#6a1c0c", belly: "#ff8a2a" });
    D.POISON_LINE = cloneLine({ id: "poison", src: "zimi", knight: "zimer", suf: "_tx", el: "poison", family: "slime", prefix: "Toxic ", eggName: "Poison Egg", color: "#4d7010", belly: "#c4e04a", baron: "embor" });
    D.EGGS.sort(function (x, y) { return (x.clear ? -1 : (x.sortKey || 9999)) - (y.clear ? -1 : (y.sortKey || 9999)); });
    D.EGG_LINE_COUNT = D.EGGS.length;
  }

  /* ---- the split itself (used by progression.js) ---- */
  /* the element a form is, for the split: the five bases, their five partners */
  function baseOf(form) { var el = D.fanElementOf(form), P = D.BRANCH && D.BRANCH.pairs; return P && P[el] ? el : null; }
  /* is this morph the split? (from a base-element form below `at`, into a form at `at` or above, and not split yet) */
  function due(p, toForm) {
    var B = D.BRANCH;
    if (!B || !B.on || !p || p.branchDone) return false;
    if (B.atPick && !(p.kind === "cpu" || p.away || p.hasKeeper === false)) return false;   /* Dec 5: a player splits at the cards now (splitDue); CPU slimes, with no cards, still at the Baron */
    if (D.moveStageIdx(p.form) >= B.at || D.moveStageIdx(toForm) < B.at) return false;
    return !!baseOf(p.form);
  }
  /* the two ways it can go: stay (a Baron of its own element: where it was going, if that is its element) or turn */
  function options(p, toForm, rng) {
    var B = D.BRANCH, el = baseOf(p.form), other = B.pairs[el], stay = toForm, go = null, pool = [], x, L;
    rng = rng || Math.random;
    if (D.fanElementOf(stay) !== el) {
      L = D.SPECIES[p.form] && D.SPECIES[p.form].line && D.LINES && D.LINES[D.SPECIES[p.form].line];
      stay = L && L.baron && D.fanElementOf(L.baron) === el ? L.baron : null;
      if (!stay) { for (x in D.SPECIES) if (D.ENEMIES[x] && D.moveStageIdx(x) === B.at && D.fanElementOf(x) === el && T.species[x]) pool.push(x); stay = pool.length ? pool[Math.floor(rng() * pool.length) % pool.length] : toForm; }
    }
    if (other === "magma") go = D.MOLTEN.of(stay) || D.MOLTEN.of(toForm) || D.MOLTEN.list[Math.floor(rng() * D.MOLTEN.list.length) % D.MOLTEN.list.length];
    else {
      pool = [];
      for (x in D.SPECIES) if (D.ENEMIES[x] && D.moveStageIdx(x) === B.at && D.fanElementOf(x) === other && T.species[x] && T.branches && T.branches[x] && x.slice(-SUF.length) !== SUF) pool.push(x);
      go = pool.length ? pool[Math.floor(rng() * pool.length) % pool.length] : null;
    }
    return { from: el, to: other, stay: stay, go: go };
  }
  /* ---- Dec 5: the split as two level-up cards (data.js BRANCH.atPick) ---- */
  function allMoves(form, skills) {
    var SK = D.SKILLS, t = SK && SK.tree ? SK.tree(D, form, skills || {}) : null, out = {}, s, i;
    if (!t) return out;
    for (s in t.slots) for (i = 0; i < t.slots[s].length; i++) out[t.slots[s][i].id] = t.slots[s][i].tier || 0;
    return out;
  }
  /* is the split waiting on this slime's next cards? (a player's slime with a base element, before the Baron, from level 5) */
  function splitDue(p) {
    var B = D.BRANCH, C = D.CLEAR;
    if (!B || !B.on || !B.atPick || !p || p.branchDone) return false;
    if (p.kind === "cpu" || p.away || p.hasKeeper === false) return false;
    if (!baseOf(p.form) || D.moveStageIdx(p.form) >= B.at) return false;
    if (p.startEgg && D.EGGS && D.EGGS.some(function (e) { return e.egg === p.startEgg && !e.clear; })) return false;   /* Dec 5: an element egg stays its element: no split cards */
    return (p.level || 1) >= ((C && C.level) || 5);
  }
  /* the partner's slime at the same point of its line (a Seedling turns into a Seedling, a Knight into a Knight) */
  function sameStage(form, go) {
    var G = go.line && D.LINES && D.LINES[go.line], roles = ["seedling", "training", "knight"], i, k;
    if (!G || !D.LINES) return go.form;
    for (k in D.LINES) for (i = 0; i < roles.length; i++) if (D.LINES[k] && D.LINES[k][roles[i]] === form && G[roles[i]] && D.SPECIES[G[roles[i]]]) return G[roles[i]];
    return go.form;
  }
  /* the two cards: a new move of its own element (stay), and one of its partner's (turn into that element's Knight) */
  function splitOffer(p, rng) {
    var B = D.BRANCH, C = D.CLEAR, SK = D.SKILLS, el = baseOf(p.form), other = B.pairs[el], sk = p.skills || {}, list, go, own, cand, id, stay, gm, gp;
    rng = rng || Math.random;
    list = (C && C.pool && C.pool[other]) || [];
    if (!el || !list.length || !SK) return null;
    go = list[Math.floor(rng() * list.length) % list.length];
    /* each card is its own side's move only (a plain move both sides share is not a choice) */
    own = allMoves(p.form, sk); var gt = allMoves(go.form, {}); cand = [];
    for (id in own) if (own[id] === 0 && gt[id] == null && !(sk[id] > 0) && !SK.PASSIVE_BY[id] && !SK.blocked(D, p.form, sk, id)) cand.push(id);
    if (!cand.length) for (id in own) if (own[id] === 0 && gt[id] == null && !SK.PASSIVE_BY[id]) cand.push(id);    /* all known: raise one */
    stay = cand.length ? cand[Math.floor(rng() * cand.length) % cand.length] : null;
    gp = D.movePool(go.form); gm = gp && gp.starter;
    if (!gm || gm === stay || sk[gm] > 0 || own[gm] != null) {
      cand = [];
      for (id in gt) if (gt[id] === 0 && own[id] == null && !(sk[id] > 0) && !SK.PASSIVE_BY[id]) cand.push(id);
      var okG = cand.filter(function (x) { return !SK.blocked(D, go.form, {}, x); }); if (okG.length) cand = okG;   /* one it could learn now */
      gm = cand.length ? cand[Math.floor(rng() * cand.length) % cand.length] : null;
    }
    /* fire and magma share fire's moves: there the cards are two different fire moves, and the side is what counts */
    if (!stay && !gm && other === "magma") {
      var pr = (D.movePool(p.form) || {}).primary, free = [], rest = [];
      for (id in own) if (own[id] === 0 && id !== pr && !(sk[id] > 0) && !SK.PASSIVE_BY[id]) (SK.blocked(D, p.form, sk, id) ? rest : free).push(id);
      var sp0 = free.length ? free : rest;
      stay = sp0.length ? sp0[Math.floor(rng() * sp0.length) % sp0.length] : null;
      cand = (free.length >= 2 ? free : free.concat(rest)).filter(function (x) { return x !== stay; });
      gm = cand.length ? cand[Math.floor(rng() * cand.length) % cand.length] : null;
    }
    if (!stay || !gm || stay === gm) return null;
    return { from: el, to: other, stay: { move: stay }, go: { form: sameStage(p.form, go), egg: go.egg || null, line: go.line || null, move: gm } };
  }
  D.branchDue = due; D.branchOptions = options; D.branchBaseOf = baseOf;
  D.splitDue = splitDue; D.splitOffer = splitOffer; D.splitMoves = allMoves;

  /* ---- Dec 5 (Isaac: "I want them to be able to grow as far as any other element"). An element egg only morphs within
   * its element now (progression.js _pickEvo), so a form below Emperor whose every route led to another element was a
   * dead end for it (the poison line stopped at its King, Zimoom). Each such form gets a route in its own element, one
   * stage up, with the conditions of its usual route. (Emperors are already the top; they stay as they are.) ---- */
  (function () {
    var id, list, el, s, pool, x, std, add = [], i, h, k;
    for (id in T.branches) {
      list = T.branches[id]; el = D.fanElementOf(id); s = D.moveStageIdx(id);
      if (!list || !list.length || !el || el === "none" || !D.SPECIES[id] || s < 0 || s >= 5) continue;
      if (list.some(function (b) { return b.to && D.SPECIES[b.to] && D.fanElementOf(b.to) === el; })) continue;
      pool = [];
      for (x in D.SPECIES) if (T.species[x] && D.ENEMIES && D.ENEMIES[x] && D.fanElementOf(x) === el && D.moveStageIdx(x) === s + 1) pool.push(x);
      if (!pool.length) continue;
      pool.sort();
      var fam = pool.filter(function (x) { return x.slice(0, 3) === id.slice(0, 3); });   /* its own family's next form, if there is one (Embolm -> Embomar) */
      if (fam.length) pool = fam;
      for (h = 0, k = 0; k < id.length; k++) h = (h * 31 + id.charCodeAt(k)) >>> 0;
      add.push({ id: id, to: pool[h % pool.length], std: list.filter(function (b) { return b.kind === "standard"; })[0] || list[0] });
    }
    for (i = 0; i < add.length; i++) {
      std = add[i].std;
      T.branches[add[i].id].push({ to: add[i].to, kind: "standard", priority: (std.priority || 50) - 1, conditions: cl(std.conditions || {}), ownElement: true });
      T.branches[add[i].id].push({ to: add[i].to, kind: "fallback", priority: 19, conditions: { minLevel: ((std.conditions && std.conditions.minLevel) || 1) + 1 }, ownElement: true });
    }
    D.OWN_ROUTES = add.map(function (r) { return r.id + " -> " + r.to; });
  })();
})(typeof window !== "undefined" ? window : globalThis);
