/* Story mode (17z33): Old Glop walks you through the game, one goal at a time.
 *
 * The whole party shares the goals. A goal marked "all" is done when every keeper in the run has done
 * it (hatch, feed your partner, learn a move...); "party" goals add up what everyone does (beat 5
 * wild slimes each, beat a boss together). The rest of the game opens up as you go: no
 * blight outbreaks and no world events at first, and Brimin doesn't ask about the turf war until
 * that's the goal. When the last goal is done the run goes on with everything on.
 *
 * The host decides; every screen hears story.step (a new goal, with Old Glop's words), story.state
 * (once a second: the goal, progress, who has done it) and story.done (js/modes-ui.js draws them).
 */
(function (root) {
  "use strict";
  var STAGE = { Egg: -1, Seedling: 0, "Squire": 1, Knight: 2, Baron: 3, King: 4, Emperor: 5, Warden: 3 };
  /* id, who must do it ("all" every keeper, "party" a total), what Old Glop says, the short goal, what opens */
  /* who: "talk" is a lesson with nothing to do (what's waiting between runs): it moves on after `sec` seconds and
   * pays no XP. (17z33, Isaac: "if someone plays the story mode they're going to know everything") */
  var STEPS = [
    { id: "hatch", who: "all", say: "Welcome, little one! I'm Old Glop. That egg is you, and you hatch in a moment.", goal: "Hatch your egg" },
    { id: "kills", who: "party", per: 5, say: "You are the slime, and your moves fire by themselves: get near wild slimes and you attack. Click one to aim at it. Watch the numbers: a gold CRIT is a critical hit, and MISS means it dodged.", goal: "Beat wild slimes" },
    { id: "level", who: "all", n: 5, say: "The teal gems are experience. There are two levels to grow: your job level (the Job Lv chip) and your base level (Base Lv). Both go up as you fight.", goal: "Reach job level 5" },
    { id: "skill", who: "all", say: "Every job level gives your slime a skill point. Press K, or tap the Job Lv chip, and pick a card: a new move, or a stronger one. Only a few moves can be equipped at once (2 now, 3 as a Knight, 4 from Baron): swap them in that window. The squares at the bottom right show each one recharging.", goal: "Learn a move (K)" },
    { id: "evolve", who: "all", say: "Grow enough and your slime morphs into a new form! When it asks, say yes. Sprout, Squire, Knight, Baron, King, and at the very top, Emperor.", goal: "Morph" },
    { id: "stats", who: "all", say: "Your base level gives stat points. Press T, or tap the Base Lv chip, and raise one. STR: claws and bites. INT: special moves. VIT: health. AGI: speed and dodging. DEX: landing hits. LUK: criticals and lucky morphs.", goal: "Raise a stat (T)" },
    { id: "side", who: "all", say: "The biomes here are at war over the land. Brimin will ask whose side you're on. Back one and its slime start to trust you, or stay free and just survive.", goal: "Pick a side (or just survive)", opens: "turf" },
    { id: "knight", who: "all", say: "Now let's see a real slime! Keep fighting and morph again. Careful: the slimes get tougher out here now.", goal: "Reach Knight", opens: "turf" },
    { id: "weak", who: "party", per: 3, say: "Every move has an element. An up arrow on a number means your foe is weak to it and takes extra; a down arrow means it resists. If you only see down arrows, try another biome.", goal: "Hit a weakness" },
    { id: "warp", who: "all", say: "Fighting fills your warp meter. When it's full, press R to surge morph for a few seconds: a much stronger form, for a moment. At Emperor, the same button fires its ultimate.", goal: "Surge morph (R)" },
    { id: "boss", who: "party", n: 1, say: "The big ones with a crown lead the strongest nests. Beat one. Together if you can!", goal: "Beat a boss", opens: "plague" },
    { id: "baron", who: "all", say: "Last fighting lesson: become a Baron. After that, the whole Mire is open: outbreaks, wars and all.", goal: "Reach Baron", opens: "events" },
    { id: "modes", who: "talk", sec: 18, say: "When you know your way around, try the rest. Survival: everything on, as long as you can last. Night Siege: grow by day, then guard the Eggs from waves all night, with fences you build. Versus: race a friend to Emperor, then fight. Duel: your Hatchery slimes, straight into the arena.", goal: "Other ways to play" },
    { id: "league", who: "talk", sec: 15, say: "And log in on the online server: every run you finish there can land on the League, from Survival and Night Siege to how fast you finish my story. Back a biome in the faction season, too.", goal: "The League" }
  ];
  function install(MissionSim) {
    function stageOf(sim, p) {
      if (sim._isEgg && sim._isEgg(p.form)) return -1;
      var sp = sim.data.SPECIES && sim.data.SPECIES[p.form];
      return sp && STAGE[sp.stage] != null ? STAGE[sp.stage] : 0;
    }
    function attrSum(p) { var k, n = 0; for (k in (p.attrs || {})) n += +p.attrs[k] || 0; return n; }
    function skillSum(p) { var k, n = 0; for (k in (p.skills || {})) if (k.charAt(0) !== "!" && typeof p.skills[k] === "number") n += p.skills[k]; return n; }
    /* where a keeper stands on a goal: a number toward `need` */
    function progressOf(sim, st, p, base) {
      var b = (base && base[p.id]) || {};
      switch (st.id) {
        case "hatch": return stageOf(sim, p) >= 0 ? 1 : 0;
        case "kills": return Math.max(0, (p.kills || 0) - (b.kills || 0));
        case "level": return p.level || 1;
        case "skill": return skillSum(p) > (b.skill || 0) ? 1 : 0;
        case "stats": return attrSum(p) > (b.attr || 0) ? 1 : 0;
        case "train": return (p.trainCount || 0) > (b.train || 0) ? 1 : 0;
        case "weak": return Math.max(0, (p.weakHits || 0) - (b.weak || 0));
        case "warp": return (p.burstUses || 0) > (b.warp || 0) ? 1 : 0;
        case "evolve": return stageOf(sim, p) > (b.stage == null ? 0 : b.stage) || (p.evoCount || 0) > (b.evo || 0) ? 1 : 0;
        case "side": return p.side || p.free ? 1 : 0;
        case "knight": return stageOf(sim, p) >= 2 ? 1 : 0;
        case "boss": return Math.max(0, (p.bossesBeaten || 0) + (p.lordsBeaten || 0) - (b.boss || 0));
        case "baron": return stageOf(sim, p) >= 3 ? 1 : 0;
      }
      return 0;
    }
    MissionSim.prototype._storyPlayers = function () {
      var out = [], i, p;
      for (i = 0; i < this.players.length; i++) { p = this.players[i]; if (p.hasKeeper !== false && p.kind !== "cpu" && !p.away) out.push(p); }
      return out;
    };
    /* what is open so far (turf, blight, events) */
    MissionSim.prototype._storyOpen = function (what) {
      var st = this.story, i;
      if (!st) return true;
      if (st.done) return true;
      for (i = 0; i <= st.i && i < STEPS.length; i++) if (STEPS[i].opens === what) return true;
      return false;
    };
    MissionSim.prototype._storyGates = function () {
      this.noPlague = !this._storyOpen("plague");
      this.noEvents = !this._storyOpen("events");
    };
    MissionSim.prototype._storyStart = function (i) {
      var st = this.story, ps = this._storyPlayers(), k, p;
      st.i = i; st.base = {};
      for (k = 0; k < ps.length; k++) { p = ps[k]; st.base[p.id] = { kills: p.kills || 0, skill: skillSum(p), stage: stageOf(this, p), evo: p.evoCount || 0, attr: attrSum(p), train: p.trainCount || 0, weak: p.weakHits || 0, warp: p.burstUses || 0, boss: (p.bossesBeaten || 0) + (p.lordsBeaten || 0) }; }
      st.stateT = 0; st.t0 = this.time || 0;
      this._storyGates();
      this.emit({ type: "story.step", n: i, of: STEPS.length, id: STEPS[i].id, say: STEPS[i].say, goal: STEPS[i].goal, opens: STEPS[i].opens || null, sec: STEPS[i].sec || 0 });
    };
    MissionSim.prototype._storyStatus = function () {
      var st = this.story, s = STEPS[st.i], ps = this._storyPlayers(), i, p, v, done = 0, tot = 0, who = [], need;
      if (!s) return null;
      if (s.who === "talk") return { have: 0, need: 1, ok: (this.time || 0) - (st.t0 || 0) >= s.sec, who: [], talk: true };
      need = s.who === "party" ? (s.per ? s.per * Math.max(1, ps.length) : (s.n || 1)) : (s.n || 1);
      for (i = 0; i < ps.length; i++) {
        p = ps[i]; v = progressOf(this, s, p, st.base);
        if (s.who === "party") tot += v;
        else { if (v >= need) done++; who.push({ id: p.id, ok: v >= need }); }
      }
      if (s.who === "party") return { have: Math.min(tot, need), need: need, ok: tot >= need, who: [] };
      return { have: done, need: ps.length, ok: ps.length > 0 && done >= ps.length, who: who, each: need > 1 ? need : 0 };
    };
    MissionSim.prototype._updateStory = function (dt) {
      var st = this.story, now;
      if (!st) { st = this.story = { i: 0, done: false }; this._storyStart(0); return; }
      this._storyGates();
      if (st.done) return;
      now = this._storyStatus();
      st.stateT -= dt;
      if (now && now.ok) {
        /* a small reward for each goal: some XP for everyone (a lesson just moves on) */
        var ps = this._storyPlayers(), i;
        if (!now.talk) this.emit({ type: "story.clear", n: st.i, id: STEPS[st.i].id, goal: STEPS[st.i].goal });
        for (i = 0; i < (now.talk ? 0 : ps.length); i++) { ps[i].xp = (ps[i].xp || 0) + Math.round(this._xpNeeded(ps[i].level || 1) * 0.25); if (this._tryLevel) this._tryLevel(ps[i]); }
        if (st.i + 1 >= STEPS.length) {
          st.done = true; this._storyGates();
          this.emit({ type: "story.done", say: "You did it! You've learned everything I can teach you. This run goes on with the whole Mire open. Go see how far you can get, little slime!" });
          return;
        }
        this._storyStart(st.i + 1);
        return;
      }
      if (st.stateT <= 0 && now && !now.talk) {
        st.stateT = 1;
        this.emit({ type: "story.state", n: st.i, of: STEPS.length, id: STEPS[st.i].id, goal: STEPS[st.i].goal, have: now.have, need: now.need, each: now.each || 0, who: now.who, party: STEPS[st.i].who === "party" });
      }
    };
  }
  install.STEPS = STEPS;
  var isNode = typeof module !== "undefined" && module.exports;
  if (isNode) module.exports = install;
  else { root.DBH = root.DBH || {}; root.DBH.installStory = install; root.DBH.STORY_STEPS = STEPS; }
})(typeof window !== "undefined" ? window : (typeof global !== "undefined" ? global : this));
