/* Slime Time: the "What's new" tab (17z33, Isaac: "not a pop-up, a What's new tab you can click").
 * A button at the top of the main screen; a dot on it while there's an update you haven't looked at
 * (dbh_news_seen). Newest first. Written for players: what changed and how to use it, nothing technical.
 * Add a new entry at the top of NEWS with each update. */
(function (root) {
  "use strict";
  var D = root.DBH = root.DBH || {};
  var NEWS = [
    { id: "b85", when: "Dec 1", title: "The Hat Shop",
      items: [
        "<b>Hat Shop</b> on the front screen: a Top Hat, a Party Hat and a Winter Cap for your slime.",
        "Hats are looks only. They sit on your slime's head and move with it, and your friends see them."
      ] },
    { id: "b84", when: "Dec 1", title: "Juicier slimes",
      items: [
        "<b>Every slime is redrawn</b> with twice the pixels and lit like jelly: eight shades of its colour, a soft shine, light glowing through, a softer outline.",
        "The crown is finer too: more points, bigger gems and pearls on the large ones. Faces are unchanged."
      ] },
    { id: "b83", when: "Dec 1", title: "A crown that fits",
      items: [
        "The Crowned slimes' crown is redrawn and now sits on the head properly: it rides every bounce, leans with the slime and settles a beat behind.",
        "It is the first hat. Any slime can wear one the same way."
      ] },
    { id: "b82", when: "Dec 1", title: "You are the slime",
      items: [
        "<b>No more hologram.</b> You don't lead a slime around any more: you are the slime. Your stick moves it directly.",
        "Your moves still aim and fire on their own. Clicking a slime aims at it; it no longer sends you walking.",
        "The projection is gone from the menus too, and there is nothing to pick before a run but your egg."
      ] },
    { id: "b81", when: "Dec 1", title: "Wild hordes",
      items: [
        "<b>Wild hordes roam the land.</b> A band of 6 to 10 wild slimes, red pennants over their heads, walking together.",
        "Get close or hit one and the whole band comes for you. Lose them for a few seconds and they gather up and roam on.",
        "Beat the last one for a pile of Drops and XP. With room in your own horde, you can recruit from them like any other slime."
      ] },
    { id: "b80", when: "Dec 1", title: "The horde",
      items: [
        "<b>Gather a horde.</b> In the Status window (T), spend status points on a horde slot instead of a stat. With room free, a wild slime you beat stays down: walk up, press E, and it follows you and fights.",
        "Small slimes take 1 slot, a Knight 2, bigger ones more. Nothing above your partner's rank, no bosses, no Crowned slimes.",
        "Wild slimes fight back at your horde. One that falls is gone, and its room is free for the next.",
        "New level-up cards once you hold a slot: Small Fry, Big Bruisers, Thick Skins, Room for More.",
        "This replaces the old catching (the count, the 6% try, the single companion)."
      ] },
    { id: "b79", when: "Dec 1", title: "No more Memories screen",
      items: [
        "The Memories screen (the old Vault) is gone from the menu.",
        "A partner that reaches Baron or beyond still gives the next egg of its line a head start; the egg picker shows it."
      ] },
    { id: "b78", when: "Dec 1", title: "Lighter pockets",
      items: [
        "The Slimepedia and the Discoveries tile are gone.",
        "A slime you catch fights beside you for that run only; it no longer comes with you into the next one. The Vault is now called Memories."
      ] },
    { id: "b74", when: "Dec 1", title: "Nine colours",
      items: [ "The Slime Time name plate is now in all nine slime colours, fat and glossy: one letter for each element." ] },
    { id: "b73", when: "Dec 1", title: "A new front door",
      items: [
        "Slime Time has a new name plate: big, dripping slime letters.",
        "The front screen has a slime wandering about instead of the egg. Give it a poke."
      ] },
    { id: "b72", when: "Dec 1", title: "Moves by element",
      items: [
        "Your moves now come from your slime's element. You start with Plain Spurt and one move of your element.",
        "At Job level 10, 20 and 30 a fork opens: pick one move and the others close. Each pick decides what the next fork offers, so two slimes of the same element rarely end up alike.",
        "Poison slimes have ten new moves."
      ] },
    { id: "b71", when: "Dec 1", title: "Sherbet slimes",
      items: [
        "Now and then a wild slime turns up as a sherbet swirl: orange, raspberry, lime and cream, swaying around inside it.",
        "Every family of slimes now keeps the same eyes and mouth as it grows, so you can tell the lines apart by their faces."
      ] },
    { id: "b70", when: "Dec 1", title: "Dots and stars",
      items: [
        "Sprouts now have plain black dots for eyes, and some of the big slimes have black stars for eyes."
      ] },
    { id: "b69", when: "Dec 1", title: "New faces",
      items: [
        "Slimes have new faces: plain dark, narrow, angry or glowing eyes, and a flat line, a dot, fangs, a jagged mouth or no mouth at all. No more smiles."
      ] },
    { id: "b68", when: "Dec 1", title: "Crowned slimes blob along",
      items: [
        "Crowned slimes now gather up and surge forward instead of sliding, their crown stays on their head as they go, and they are a little smaller."
      ] },
    { id: "b67", when: "Dec 1", title: "Sharper big slimes",
      items: [
        "Every big slime has been redrawn with four times the pixels: smooth curves, a thin clean outline and a proper shine, instead of chunky blocks."
      ] },
    { id: "b66", when: "Dec 1", title: "Crowned slimes",
      items: [
        "Really big slimes wearing crowns now roam the land. They mind their own business until you get close or hit one, and they pay well when beaten.",
        "Look for the gold diamond on the minimap."
      ] },
    { id: "b65", when: "Dec 1", title: "Goo",
      items: [
        "What runs pay and eggs eat is now called goo. Data Chips are Goo Chips, and data caches are goo caches."
      ] },
    { id: "b64", when: "Dec 1", title: "The Gloom",
      items: [
        "The dark land that spreads from rifts is now called the Gloom.",
        "A last tidy-up of names behind the scenes. Nothing about how the game plays has changed."
      ] },
    { id: "b63", when: "Dec 1", title: "A fresh start",
      items: [
        "Slime Time starts fresh: progress and leaderboards from the old version are cleared for everyone. Your username and password still work.",
        "The last old names inside the game are gone. Nothing about how the game plays has changed.",
        "Lobby bots no longer ask for a slime that does not exist."
      ] },
    { id: "b62", when: "Dec 1", title: "Housekeeping",
      items: [
        "The skill group once called Claws is now Swipes.",
        "Behind the scenes, the game's picture files and folders now carry slime names. Nothing you see or play changes."
      ] },
    { id: "b61", when: "Dec 1", title: "Every egg its own colour",
      items: [
        "Each of the 22 eggs now has a colour no other egg has, so you can tell them apart at a glance. The fire starter's egg stays orange and the ice starter's stays blue."
      ] },
    { id: "b60", when: "Dec 1", title: "One egg for each Sprout",
      items: [
        "There are now exactly 22 eggs, one for each Sprout. Every line has a single egg of its own, with its own pattern, in the colours of the slime inside.",
        "The random egg and a Hatchery mystery egg show one of those 22 instead of a design of their own."
      ] },
    { id: "b59", when: "Dec 1", title: "New eggs, new scenery, and Old Glop",
      items: [
        "Every egg has been redrawn on a new shell shape, in the colours of the slime that hatches from it.",
        "The Mire has new things lying about: tall jelly jars, mushroom lamps, goo barrels, a giant snail shell, signposts and lantern posts with rope lines.",
        "Gloom Pylons are now crooked dark tusks with purple goo running down them and a gloom orb in the hook. Thorn knots, gloom horns and standing pools mark the gloom's land.",
        "Old Glop has his own look: a mossy old slime with white brows and a moustache.",
        "The app icon is a slime now."
      ] },
    { id: "b58", when: "Dec 1", title: "New names for every move",
      items: [
        "All 646 moves have new names: an element word and a shape word, like Ember Lob, Rime Puddle or Umbra Skitter.",
        "Each move's description now says plainly what your slime does and what the hit does: slows, burns, knocks back, passes through.",
        "The moves themselves are unchanged: same damage, same effects, same look, and the same ones you already learned."
      ] },
    { id: "b57", when: "Dec 1", title: "New names for everything",
      items: [
        "Every slime has its own name now. Each family shares a root and the ending shows its rank: Plubi, Plubin, Plub, Plubar, Pluboom, Pluborus.",
        "Growing into the next form is called morphing. The ranks are Sprout, Squire, Knight, Baron, King and Emperor.",
        "You are a Keeper, your guide is Old Glop, your device is the Slimepod, menu money is Goo Coins and money in a run is Drops.",
        "The types are Pure, Wild and Blight (Pure beats Blight, Blight beats Wild, Wild beats Pure). The world is the Mire, the farm is the Slime Ranch, and the towers are Gloom Pylons.",
        "Nothing about how the game plays has changed, and your saved progress is untouched."
      ] },
    { id: "b56", when: "Dec 1", title: "Slime Time: every creature is now a slime",
      items: [
        "The game has a new name: Slime Time.",
        "Every creature is now an original slime. Colour shows its element, size shows its stage (tiny Sprouts and Squires, standard Knights, giant Barons and up), and the later the stage, the more you can see inside it, up to a glowing core.",
        "No two meetings look quite the same: some slimes are solid and some are see-through, and some have drops floating inside them that drift as they move.",
        "Names, moves and everything else play exactly as before. Only the creature art and the game's name changed in this update."
      ] },
    { id: "b55", when: "Nov 30", title: "A smaller egg on the menu",
      items: [
        "The egg on the main menu is a little smaller, so it sits more naturally with your keeper and the sprout slimes."
      ] },
    { id: "b54", when: "Nov 30", title: "A tidier main menu",
      items: [
        "On a computer screen, the four modes are now banners down the left, Hatchery, Eggs and Discoveries sit down the right, and the menu buttons are in a dock at the bottom.",
        "Your egg, your keeper and the sprout slimes now stand in the open middle, where you can see them, instead of behind the buttons."
      ] },
    { id: "b53", when: "Nov 30", title: "The season 1 phone booth",
      items: [
        "The phone booths now match the ones from the old reference art: an orange roof, thin silver posts, glass you can see right through, and the green payphone on a post inside, with its directory board and a blue phone book on the shelf."
      ] },
    { id: "b52", when: "Nov 30", title: "Real phone booths",
      items: [
        "The phone booths in the biomes now look like the real ones from the beach in the anime: a glass booth with a silver frame, a white roof with the green phone sign, and a lime-green payphone inside with its phone book.",
        "The snowed-in and sunken booths got the same new look."
      ] },
    { id: "b51", when: "Nov 30", title: "No more giant hologram",
      items: [
        "Fixed: starting a new run after an earlier one could make your keeper hologram as big as the screen, slowly shrinking back to normal. It's the right size from the start now."
      ] },
    { id: "b50", when: "Nov 30", title: "A bigger, brighter Hatchery",
      items: [
        "The Hatchery now fills the whole screen: your slime on the left, its care in the middle, your goo and bloodline on the right.",
        "Feed, Treat, Clean, Play, Train and Sleep are big, colourful buttons with pictures, and Hunger, Mood, Energy and Mess are easy-to-read cards.",
        "Everything on the screen is a bit bigger and rounder. On a phone, the care buttons come right under your slime."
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
        "Playing online, each player now picks <b>their own home</b> in the room, with the new <b>YOUR HOME</b> arrows under your Egg. Pick the same biome as a friend to share a home, or a different one to have your own.",
        "Everyone's pick shows in a coloured tag under their name in the room, so you can see who's which before the game starts.",
        "Each home has its own guards and its own raids. Your team's homes never raid each other, and nobody's guards fight the team. A friend's home under attack shows on your map.",
        "In One Life, Ranked or Weekly, only <b>your own</b> home falling puts you out (see the next update)."
      ] },
    { id: "b46", when: "Nov 30", title: "Your home biome",
      items: [
        "On the setup screen, pick <b>your home</b>: one of the eight biomes, or go <b>Freelance</b>.",
        "You start at your side's <b>home</b> and fight for its land. While your home stands, a fallen partner starts over there (even alone in Open World). If it falls, there are no more restarts and the ranch is gone. In a one-life run, losing your home ends it.",
        "<b>The war comes to you:</b> from five minutes in, the biome pushing hardest on your land sends raids at your home, bigger as the run goes on, with captains later. A couple of your side's slimes stand guard, and you can <b>station your Hatchery slimes</b> there too.",
        "<b>Your land powers you:</b> on your side's land your partner hits harder and earns more XP. Deep in enemy land it's weaker.",
        "Your partner can only reach <b>King</b> and <b>Emperor</b> once your side holds more land round your home than it started with.",
        "The boards now score the land your side holds, minute by minute.",
        "<b>Freelance</b>: no home, no side, every biome against you, and more XP and Drops for everything you beat."
      ] },
    { id: "b45", when: "Nov 30", title: "The Hatchery comes alive",
      items: [
        "Once an egg hatches, it has <b>needs</b>: hunger, mood, energy and mess. They change in real time, even while you're away. Tuck it in before you go: it sleeps until it gets hungry.",
        "Look after it with the buttons under it: <b>Feed, Treat, Clean, Play, Train, Sleep</b>. Leaving a need at the bottom is a care mistake (nothing ever dies).",
        "How you raise it gives it a <b>personality</b> (Brave, Gentle, Lazy, Smart, Cheerful or Grumpy) that changes how it fights in a run. What you <b>train</b> comes with it as stat points.",
        "How well you look after it changes what it morphs into, and a slime raised really well can become something it never could in a run.",
        "Runs bring home <b>treats</b> from the biomes you spend time in, and the more land your side holds, the more goo a run pays. A treat pulls its growth toward that biome.",
        "<b>Visitors</b> from the biomes sometimes stop by after a run with a gift, a trade, an egg or a challenge.",
        "Raise one to Baron and you can <b>retire</b> it to the <b>Hall of Fame</b>: its line gets stronger, and every run pays a bit more data."
      ] },
    { id: "b44", when: "Nov 30", title: "Report a bug, and this tab",
      items: [
        "Something broke? Press <b>Report a bug</b> (on the pause screen, after a run, at the bottom of this window, or F8). Say what happened, and the game sends along what it was doing.",
        "This <b>What's new</b> tab: every update, in plain words. The dot on the button means there's one you haven't read."
      ] },
    { id: "b43", when: "Nov 30", title: "Easier on a phone",
      items: [
        "A <b>simple HUD</b> and a <b>battery saver</b> are on by default. Switch either one in the ☰ menu.",
        "Bigger thumb buttons. Slimepod, Emotes and the War map are in the ☰ menu.",
        "Play sideways: held upright, the game asks you to turn the phone.",
        "A few tips the first time you play on a phone.",
        "<b>Get the app</b> on the main screen puts Slime Time on your home screen, full screen like an app."
      ] },
    { id: "b42", when: "Nov 30", title: "A real Slimepod",
      items: [
        "Open <b>SLIMEPOD</b> on the main screen, or the Status screen (T) in a run.",
        "Put parts in its sockets for buffs: Screens, Antennas, Batteries and Card Slots, plus your Sigil Pieces. Swap them any time, even mid-run.",
        "Parts drop from bosses, biome lords, big slimes, pylon chests and rivals.",
        "Better models with more sockets come with Keeper Rank: the Pod Mk II at 5, the Pod Mk III at 12, the Pod Mk IV at 25."
      ] },
    { id: "b41", when: "Nov 30", title: "Daily quests, the Slimepedia, curses and more",
      items: [
        "<b>Daily</b>: a Goo Coin gift for every day you play (bigger each day in a row) and three small quests a day.",
        "<b>Slimepedia</b>: every slime you've seen, beaten, caught and raised. Filling pages pays Goo Coins.",
        "<b>Outfits</b> for your keeper and sigil-coloured <b>Slimepods</b>, earned with badges. Wear them from the Cabinet.",
        "<b>Curses</b> on the setup screen: make a run harder on purpose for more rank XP and Goo Coins.",
        "<b>Emotes</b>: tap C to point, hold C for the wheel (controller: hold View). Great with friends.",
        "The pause screen shows everything about your run in one place.",
        "Menus work with a controller everywhere."
      ] },
    { id: "b40", when: "Nov 29", title: "Slimepod level-up cards, graphics help, a Windows app",
      items: [
        "Level-up cards look like little Slimepods.",
        "If the game isn't using your graphics card, a window shows how to switch it on (the <b>Graphics</b> button).",
        "Slime Time for Windows: the <b>Download app</b> button on the main screen."
      ] },
    { id: "b39", when: "Nov 29", title: "The Mire looks the part",
      items: [
        "Phone booths, power lines, gears and other odd things from the anime are scattered through the biomes.",
        "The summoning pylons look like 02's Gloom Pylons.",
        "New music in the spirit of the old reference art, different for each biome, with boss themes.",
        "Morphing plays a full animation (nothing can hurt you while it plays).",
        "XP drops are glowing shards of data."
      ] },
    { id: "b38", when: "Nov 28", title: "Every biome fights every other",
      items: [
        "Wild slimes fight any slimes from another biome, and infected ones fight everyone.",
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
