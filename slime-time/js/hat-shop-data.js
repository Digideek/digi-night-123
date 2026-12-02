/* The hat shop's list (Dec 1, Isaac: "people pay real money for these cosmetics").
 * ONE list, read by the game (what to show) and by the server (shop-server.js: what it costs; the price a
 * buyer is charged is always the server's, never one sent from a browser).
 *   id      what an account owns once it has paid        hat: the drawing (scripts/art/hats/make_hats.py)
 *   cents   the price in US cents. PLACEHOLDERS: Isaac to set before going live.
 * A hat with no entry here cannot be bought (the Crowned slimes' crown is theirs alone). */
(function (root) {
  "use strict";
  var DATA = {
    currency: "usd",
    items: [
      { id: "hat_tophat", hat: "tophat", name: "Top Hat", blurb: "Silk, with a red band.", cents: 199 },
      { id: "hat_partyhat", hat: "partyhat", name: "Party Hat", blurb: "Stripes and a pompom.", cents: 199 },
      { id: "hat_wintercap", hat: "wintercap", name: "Winter Cap", blurb: "Red, fluffy trim, a floppy bobble.", cents: 299 }
    ]
  };
  DATA.byId = {}; DATA.items.forEach(function (it) { DATA.byId[it.id] = it; });
  if (typeof module !== "undefined" && module.exports) module.exports = DATA;
  else { root.DBH = root.DBH || {}; root.DBH.HAT_SHOP = DATA; }
})(typeof window !== "undefined" ? window : this);
