/* What the Shop sells for real money (Dec 1, Isaac: "accessories and skins... I want to direct what's for sale").
 * ONE list, read by the game (what to show) and by the server (shop-server.js: what it costs; the price a buyer
 * is charged is always the server's, never one sent from a browser).
 *
 * EMPTY ON PURPOSE: Isaac decides what goes on sale. To put something on sale, add a line to `items`:
 *   { id: "acc_tophat", kind: "accessory", slot: "head", art: "tophat", name: "Top Hat", blurb: "Silk, with a red band.", cents: 199 }
 *   { id: "skin_metal", kind: "skin", art: "metal", name: "Metal", blurb: "Polished steel.", cents: 499 }
 *
 *   id      what an account owns once it has paid. Never reuse or rename one that has been sold.
 *   kind    "accessory": something worn on the slime (a hat, sunglasses...). One per `slot` at a time.
 *           "skin": a whole new look for the slime. One at a time.
 *   slot    accessories only: where it is worn: "head", "face", "back" (wings) or "float" (over its head).
 *   art     the drawing: one of scripts/art/wear/make_wear.py (js/wear-data.js, drawn by js/wear.js), or a hat of
 *           scripts/art/hats/make_hats.py (js/hats-data.js).
 *   cents   the price in US cents.
 */
(function (root) {
  "use strict";
  var DATA = {
    currency: "usd",
    kinds: [{ id: "accessory", name: "Accessories", blurb: "Hats, glasses and other things your slime wears." }, { id: "skin", name: "Skins", blurb: "A whole new look for your slime." }],
    slots: { head: "Head", face: "Face", back: "Back", float: "Over its head" },
    /* Dec 3 (Isaac: "throw them all in the game, put them behind a paywall. Ninety nine cents each") */
    items: [
      { id: "acc_cowboy", kind: "accessory", slot: "head", art: "cowboy", name: "Cowboy Hat", blurb: "A creased crown, a curled brim and a stitched band.", cents: 99 },
      { id: "acc_chef", kind: "accessory", slot: "head", art: "chef", name: "Chef Hat", blurb: "Tall, white and puffy.", cents: 99 },
      { id: "acc_headphones", kind: "accessory", slot: "head", art: "headphones", name: "Headphones", blurb: "It bops to the beat, and music notes pop off them.", cents: 99 },
      { id: "acc_ninja", kind: "accessory", slot: "head", art: "ninja", name: "Ninja Headband", blurb: "A steel plate and long tails.", cents: 99 },
      { id: "acc_sprout", kind: "accessory", slot: "head", art: "sprout", name: "Sprout", blurb: "It grows as your slime grows, into a flower and then a big bloom.", cents: 99 },
      { id: "acc_shades", kind: "accessory", slot: "face", art: "shades", name: "Cool Shades", blurb: "Glossy frames and mirrored lenses.", cents: 99 },
      { id: "acc_goggles", kind: "accessory", slot: "face", art: "goggles", name: "Goggles", blurb: "Riveted brass and blue glass.", cents: 99 },
      { id: "acc_gentleman", kind: "accessory", slot: "face", art: "gentleman", name: "Gentleman", blurb: "A big handlebar moustache and a gold monocle.", cents: 99 },
      { id: "acc_angelwings", kind: "accessory", slot: "back", art: "angelwings", name: "Angel Wings", blurb: "Feathered wings that flap, harder when it runs.", cents: 99 },
      { id: "acc_batwings", kind: "accessory", slot: "back", art: "batwings", name: "Bat Wings", blurb: "Leathery wings that flap, harder when it runs.", cents: 99 },
      { id: "acc_halo", kind: "accessory", slot: "float", art: "halo", name: "Halo", blurb: "A glowing gold ring over its head.", cents: 99 },
      { id: "acc_raincloud", kind: "accessory", slot: "float", art: "raincloud", name: "Rain Cloud", blurb: "Its own little cloud, raining on it.", cents: 99 }
    ],
    byId: {}
  };
  DATA.add = function (it) { DATA.items.push(it); DATA.byId[it.id] = it; return it; };
  DATA.items.forEach(function (it) { DATA.byId[it.id] = it; });
  if (typeof module !== "undefined" && module.exports) module.exports = DATA;
  else { root.DBH = root.DBH || {}; root.DBH.STORE = DATA; }
})(typeof window !== "undefined" ? window : this);
