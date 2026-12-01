/* Digi Night: the "What's new" tab (17z33, Isaac: "not a pop-up, a What's new tab you can click").
 * A button at the top of the main screen; a dot on it while there's an update you haven't looked at
 * (dbh_news_seen). Newest first. Written for players: what changed and how to use it, nothing technical.
 * Add a new entry at the top of NEWS with each update. */
(function (root) {
  "use strict";
  var D = root.DBH = root.DBH || {};
  var NEWS = [
    { id: "b55", when: "Nov 30", title: "A smaller egg on the menu",
      items: [
        "The egg on the main menu is a little smaller, so it sits more naturally with your tamer and the baby Digimon."
      ] },
    { id: "b54", when: "Nov 30", title: "A tidier main menu",
      items: [
        "On a computer screen, the four modes are now banners down the left, Hatchery, Eggs and Discoveries sit down the right, and the menu buttons are in a dock at the bottom.",
        "Your egg, your tamer and the baby Digimon now stand in the open middle, where you can see them, instead of behind the buttons."
      ] },
    { id: "b53", when: "Nov 30", title: "The season 1 phone booth",
      items: [
        "The phone booths now match the ones from Digimon Adventure: an orange roof, thin silver posts, glass you can see right through, and the green payphone on a post inside, with its directory board and a blue phone book on the shelf."
      ] },
    { id: "b52", when: "Nov 30", title: "Real phone booths",
      items: [
        "The phone booths in the biomes now look like the real ones from the beach in the anime: a glass booth with a silver frame, a white roof with the green phone sign, and a lime-green payphone inside with its phone book.",
        "The snowed-in and sunken booths got the same new look."
      ] },
    { id: "b51", when: "Nov 30", title: "No more giant hologram",
      items: [
        "Fixed: starting a new run after an earlier one could make your tamer hologram as big as the screen, slowly shrinking back to normal. It's the right size from the start now."
      ] },
    { id: "b50", when: "Nov 30", title: "A bigger, brighter Hatchery",
      items: [
        "The Hatchery now fills the whole screen: your Digimon on the left, its care in the middle, your data and bloodline on the right.",
        "Feed, Treat, Clean, Play, Train and Sleep are big, colourful buttons with pictures, and Hunger, Mood, Energy and Mess are easy-to-read cards.",
        "Everything on the screen is a bit bigger and rounder. On a phone, the care buttons come right under your Digimon."
      ] },
    { id: "b49", when: "Nov 30", title: "Release tidy-up",
      items: [
        "On phones, the run timer now sits under the minimap, and the Home and Last Stand boxes are slimmer, so nothing covers the Warp button. Your war orders are in the menu's war map.",
        "Behind-the-scenes clean-up for the release: old leftover files removed, and everything checked again."
      ] },
    { id: "b48", when: "Nov 30", title: "Only your own home puts you out",
      items: [
        "In One Life, Ranked or Weekly with friends, when a home falls only the players of that home are out. Everyone else plays on.",
        "If you're out, you watch your friends finish the run (left / right to switch). You can't be revived, because there's no home to come back to.",
        "Playing alone, losing your home still ends the run. If the last home with someone in it falls, the run ends."
      ] },
    { id: "b47", when: "Nov 30", title: "Everyone picks their own home online",
      items: [
        "Playing online, each player now picks <b>their own home</b> in the room, with the new <b>YOUR HOME</b> arrows under your Digi Egg. Pick the same biome as a friend to share a home, or a different one to have your own.",
        "Everyone's pick shows in a coloured tag under their name in the room, so you can see who's which before the game starts.",
        "Each home has its own guards and its own raids. Your team's homes never raid each other, and nobody's guards fight the team. A friend's home under attack shows on your map.",
        "In One Life, Ranked or Weekly, only <b>your own</b> home falling puts you out (see the next update)."
      ] },
    { id: "b46", when: "Nov 30", title: "Your home biome",
      items: [
        "On the setup screen, pick <b>your home</b>: one of the eight biomes, or go <b>Freelance</b>.",
        "You start at your side's <b>home</b> and fight for its land. While your home stands, a fallen partner starts over there (even alone in Open World). If it falls, there are no more restarts and the farm is gone. In a one-life run, losing your home ends it.",
        "<b>The war comes to you:</b> from five minutes in, the biome pushing hardest on your land sends raids at your home, bigger as the run goes on, with captains later. A couple of your side's Digimon stand guard, and you can <b>station your Hatchery Digimon</b> there too.",
        "<b>Your land powers you:</b> on your side's land your partner hits harder and earns more XP. Deep in enemy land it's weaker.",
        "Your partner can only reach <b>Ultimate</b> and <b>Mega</b> once your side holds more land round your home than it started with.",
        "The boards now score the land your side holds, minute by minute.",
        "<b>Freelance</b>: no home, no side, every biome against you, and more XP and Bits for everything you beat."
      ] },
    { id: "b45", when: "Nov 30", title: "The Hatchery comes alive",
      items: [
        "Once an egg hatches, it has <b>needs</b>: hunger, mood, energy and mess. They change in real time, even while you're away. Tuck it in before you go: it sleeps until it gets hungry.",
        "Look after it with the buttons under it: <b>Feed, Treat, Clean, Play, Train, Sleep</b>. Leaving a need at the bottom is a care mistake (nothing ever dies).",
        "How you raise it gives it a <b>personality</b> (Brave, Gentle, Lazy, Smart, Cheerful or Grumpy) that changes how it fights in a run. What you <b>train</b> comes with it as stat points.",
        "How well you look after it changes what it digivolves into, and a Digimon raised really well can become something it never could in a run.",
        "Runs bring home <b>treats</b> from the biomes you spend time in, and the more land your side holds, the more data a run pays. A treat pulls its growth toward that biome.",
        "<b>Visitors</b> from the biomes sometimes stop by after a run with a gift, a trade, an egg or a challenge.",
        "Raise one to Champion and you can <b>retire</b> it to the <b>Hall of Fame</b>: its line gets stronger, and every run pays a bit more data."
      ] },
    { id: "b44", when: "Nov 30", title: "Report a bug, and this tab",
      items: [
        "Something broke? Press <b>Report a bug</b> (on the pause screen, after a run, at the bottom of this window, or F8). Say what happened, and the game sends along what it was doing.",
        "This <b>What's new</b> tab: every update, in plain words. The dot on the button means there's one you haven't read."
      ] },
    { id: "b43", when: "Nov 30", title: "Easier on a phone",
      items: [
        "A <b>simple HUD</b> and a <b>battery saver</b> are on by default. Switch either one in the ☰ menu.",
        "Bigger thumb buttons. Digivice, Emotes and the War map are in the ☰ menu.",
        "Play sideways: held upright, the game asks you to turn the phone.",
        "A few tips the first time you play on a phone.",
        "<b>Get the app</b> on the main screen puts Digi Night on your home screen, full screen like an app."
      ] },
    { id: "b42", when: "Nov 30", title: "A real Digivice",
      items: [
        "Open <b>DIGIVICE</b> on the main screen, or the Status screen (T) in a run.",
        "Put parts in its sockets for buffs: Screens, Antennas, Batteries and Card Slots, plus your Crest Pieces. Swap them any time, even mid-run.",
        "Parts drop from bosses, biome lords, big Digimon, spire chests and rivals.",
        "Better models with more sockets come with Tamer Rank: the D-3 at 5, the D-Power at 12, the D-Ark at 25."
      ] },
    { id: "b41", when: "Nov 30", title: "Daily quests, the Digidex, curses and more",
      items: [
        "<b>Daily</b>: a DigiCoin gift for every day you play (bigger each day in a row) and three small quests a day.",
        "<b>Digidex</b>: every Digimon you've seen, beaten, caught and raised. Filling pages pays DigiCoins.",
        "<b>Outfits</b> for your tamer and crest-coloured <b>Digivices</b>, earned with badges. Wear them from the Cabinet.",
        "<b>Curses</b> on the setup screen: make a run harder on purpose for more rank XP and DigiCoins.",
        "<b>Emotes</b>: tap C to point, hold C for the wheel (controller: hold View). Great with friends.",
        "The pause screen shows everything about your run in one place.",
        "Menus work with a controller everywhere."
      ] },
    { id: "b40", when: "Nov 29", title: "Digivice level-up cards, graphics help, a Windows app",
      items: [
        "Level-up cards look like little Digivices.",
        "If the game isn't using your graphics card, a window shows how to switch it on (the <b>Graphics</b> button).",
        "Digi Night for Windows: the <b>Download app</b> button on the main screen."
      ] },
    { id: "b39", when: "Nov 29", title: "The Digital World looks the part",
      items: [
        "Phone booths, power lines, gears and other odd things from the anime are scattered through the biomes.",
        "The summoning spires look like 02's Control Spires.",
        "New music in the spirit of Digimon World, different for each biome, with boss themes.",
        "Digivolving plays a full animation (nothing can hurt you while it plays).",
        "XP drops are glowing shards of data."
      ] },
    { id: "b38", when: "Nov 28", title: "Every biome fights every other",
      items: [
        "Wild Digimon fight any Digimon from another biome, and infected ones fight everyone.",
        "Constant war at the borders between biomes.",
        "A smarter rival that takes on bosses it can beat and avoids the ones it can't."
      ] }
  ];
  var KEY = "dbh_news_seen";
  function seen() { try { return localStorage.getItem(KEY) || ""; } catch (e) { return ""; } }
  function unread() { return seen() !== NEWS[0].id; }
  function paint() { var d = document.getElementById("hub-news-dot"); if (d) d.hidden = !unread(); }
  function open() {
    var old = document.getElementById("news-box"); if (old) old.remove();
    var box = document.createElement("div"); box.className = "profile-overlay"; box.id = "news-box";
    var last = seen(), h = "<div class='profile-box news-card'><button type='button' class='profile-x' id='news-x' aria-label='Close'>&times;</button><h2>What's new</h2><div class='news-list'>", newOnes = true;
    NEWS.forEach(function (n) {
      if (n.id === last) newOnes = false;
      h += "<section class='news-item" + (newOnes && last ? " is-new" : "") + "'><header><b>" + n.title + "</b><small>" + n.when + (newOnes && last ? " <i>NEW</i>" : "") + "</small></header><ul>" + n.items.map(function (x) { return "<li>" + x + "</li>"; }).join("") + "</ul></section>";
    });
    h += "</div><div class='news-foot'><span>Found something broken?</span><button type='button' class='btn ghost' id='news-bug'>Report a bug</button></div></div>";
    box.innerHTML = h;
    (document.getElementById("app") || document.body).appendChild(box);
    try { localStorage.setItem(KEY, NEWS[0].id); } catch (e) {}
    paint();
    function close() { box.remove(); document.removeEventListener("keydown", key, true); }
    function key(e) { if (e.key === "Escape") { close(); e.preventDefault(); e.stopPropagation(); } }
    document.addEventListener("keydown", key, true);
    box.querySelector("#news-x").addEventListener("click", close);
    box.querySelector("#news-bug").addEventListener("click", function () { close(); if (D.bugReport) D.bugReport.open(); });
    box.addEventListener("click", function (e) { if (e.target === box) close(); });
  }
  D.news = { open: open, paint: paint, unread: unread, NEWS: NEWS };
})(typeof window !== "undefined" ? window : this);
