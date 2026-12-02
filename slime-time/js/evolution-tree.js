/* the old reference art branching evolution tree.
 * Standalone data module. Does not depend on game.js or data.js.
 * Not wired into the live game — merge later.
 *
 * Usage (browser): window.EVO_TREE
 * Usage (node):    const { EVO_TREE } = require('./evolution-tree.js');
 */
(function (global) {
  "use strict";

  var DATA = {
  "version": 1,
  "title": "Slime Time branching morph tree",
  "priority": {
    "warp": 100,
    "warden": 90,
    "fusion": 80,
    "mode": 75,
    "dark": 70,
    "special": 60,
    "recover": 55,
    "standard": 50,
    "neglect": 35,
    "fallback": 20
  },
  "priorityOrder": [
    "warp",
    "warden",
    "fusion",
    "mode",
    "dark",
    "special",
    "recover",
    "standard",
    "neglect",
    "fallback"
  ],
  "priorityNote": "When several branches qualify, the highest priority wins. Neglect uses max-food / max-joy caps so it does not overlap a passing good-care check. Fallback has the loosest minimums and the lowest priority, so mid-care still evolves into the default form.",
  "existingGatesPreserved": [
    {
      "from": "plubi",
      "to": "plubel",
      "kind": "standard",
      "conditions": {
        "minLevel": 2,
        "minFood": 2,
        "minHappiness": 35,
        "minHpRatio": 0.3
      }
    },
    {
      "from": "plubel",
      "to": "plub",
      "kind": "standard",
      "conditions": {
        "minLevel": 4,
        "minFood": 5,
        "minHappiness": 45,
        "minHpRatio": 0.35
      }
    },
    {
      "from": "nimbi",
      "to": "nimbin",
      "kind": "standard",
      "conditions": {
        "minLevel": 2,
        "minFood": 2,
        "minHappiness": 35,
        "minHpRatio": 0.3
      }
    },
    {
      "from": "nimbin",
      "to": "nimb",
      "kind": "standard",
      "conditions": {
        "minLevel": 4,
        "minFood": 5,
        "minHappiness": 45,
        "minHpRatio": 0.35
      }
    },
    {
      "from": "plub",
      "to": "plubar",
      "kind": "standard",
      "conditions": {
        "minLevel": 8,
        "minFood": 15,
        "minHappiness": 55,
        "minHpRatio": 0.4
      }
    },
    {
      "from": "plub",
      "to": "volmar",
      "kind": "neglect",
      "conditions": {
        "minLevel": 8,
        "maxFood": 7,
        "maxHappiness": 25,
        "minHpRatio": 0
      }
    },
    {
      "from": "plubar",
      "to": "pluboom",
      "kind": "standard",
      "conditions": {
        "minLevel": 15,
        "minFood": 40,
        "minHappiness": 65,
        "minHpRatio": 0.5
      }
    },
    {
      "from": "pluboom",
      "to": "plubomar",
      "kind": "standard",
      "conditions": {
        "minLevel": 22,
        "minFood": 75,
        "minHappiness": 75,
        "minHpRatio": 0.6
      }
    },
    {
      "from": "nimb",
      "to": "nimbor",
      "kind": "standard",
      "conditions": {
        "minLevel": 8,
        "minFood": 15,
        "minHappiness": 55,
        "minHpRatio": 0.4
      }
    },
    {
      "from": "nimb",
      "to": "volmar",
      "kind": "neglect",
      "conditions": {
        "minLevel": 8,
        "maxFood": 7,
        "maxHappiness": 25,
        "minHpRatio": 0
      }
    },
    {
      "from": "nimbor",
      "to": "nimbaro",
      "kind": "standard",
      "conditions": {
        "minLevel": 15,
        "minFood": 40,
        "minHappiness": 65,
        "minHpRatio": 0.5
      }
    },
    {
      "from": "nimbaro",
      "to": "nimborus",
      "kind": "standard",
      "conditions": {
        "minLevel": 22,
        "minFood": 75,
        "minHappiness": 75,
        "minHpRatio": 0.6
      }
    },
    {
      "from": "volmar",
      "to": "plubar",
      "kind": "recover",
      "conditions": {
        "minLevel": 10,
        "minFood": 22,
        "minHappiness": 70,
        "minHpRatio": 0.5
      }
    }
  ],
  "idAliases": {
    "tri": "marbin"
  },
  "stageDisplay": {
    "Seedling I": "Seedling I",
    "Seedling II": "Seedling II (Squire)",
    "Knight": "Young (Knight)",
    "Baron": "Grown (Baron)",
    "King": "Full (King)",
    "Emperor": "King (Emperor)",
    "Emperor+": "King (Emperor+)",
    "Warden": "Warden",
    "Hybrid": "Hybrid",
    "Unknown": "Unknown"
  },
  "species": {
    "embard": {
      "id": "embard",
      "name": "Embard",
      "stage": "Warden",
      "stageDisplay": "Warden",
      "attribute": "Free",
      "type": "Insectoid",
      "idleFrames": 16,
      "walkFrames": 10,
      "nativeWidth": 62,
      "nativeHeight": 67,
      "stillOnly": false,
      "framesDir": "frames-up-all/embard",
      "atlas": "atlases-up-all/embard.png"
    },
    "morbard": {
      "id": "morbard",
      "name": "Morbard",
      "stage": "Warden",
      "stageDisplay": "Warden",
      "attribute": "Free",
      "type": "Dragon Man",
      "idleFrames": 13,
      "walkFrames": 13,
      "nativeWidth": 47,
      "nativeHeight": 65,
      "stillOnly": false,
      "framesDir": "frames-up-all/morbard",
      "atlas": "atlases-up-all/morbard.png"
    },
    "porbard": {
      "id": "porbard",
      "name": "Porbard",
      "stage": "Warden",
      "stageDisplay": "Warden",
      "attribute": "Free",
      "type": "Beast",
      "idleFrames": 19,
      "walkFrames": 17,
      "nativeWidth": 76,
      "nativeHeight": 54,
      "stillOnly": false,
      "framesDir": "frames-up-all/porbard",
      "atlas": "atlases-up-all/porbard.png"
    },
    "morbeld": {
      "id": "morbeld",
      "name": "Morbeld",
      "stage": "Warden",
      "stageDisplay": "Warden",
      "attribute": "Free",
      "type": "Holy Dragon",
      "idleFrames": 16,
      "walkFrames": 11,
      "nativeWidth": 59,
      "nativeHeight": 80,
      "stillOnly": false,
      "framesDir": "frames-up-all/morbeld",
      "atlas": "atlases-up-all/morbeld.png"
    },
    "shilard": {
      "id": "shilard",
      "name": "Shilard",
      "stage": "Warden",
      "stageDisplay": "Warden",
      "attribute": "Free",
      "type": "Holy Beast",
      "idleFrames": 16,
      "walkFrames": 17,
      "nativeWidth": 99,
      "nativeHeight": 84,
      "stillOnly": false,
      "framesDir": "frames-up-all/shilard",
      "atlas": "atlases-up-all/shilard.png"
    },
    "melard": {
      "id": "melard",
      "name": "Melard",
      "stage": "Warden",
      "stageDisplay": "Warden",
      "attribute": "Free",
      "type": "Holy Beast",
      "idleFrames": 16,
      "walkFrames": 15,
      "nativeWidth": 73,
      "nativeHeight": 61,
      "stillOnly": false,
      "framesDir": "frames-up-all/melard",
      "atlas": "atlases-up-all/melard.png"
    },
    "plubi": {
      "id": "plubi",
      "name": "Plubi",
      "stage": "Seedling I",
      "stageDisplay": "Seedling I",
      "attribute": "None",
      "type": "Slime",
      "idleFrames": 13,
      "walkFrames": 14,
      "nativeWidth": 42,
      "nativeHeight": 50,
      "stillOnly": false,
      "framesDir": "frames-up-all/plubi",
      "atlas": "atlases-up-all/plubi.png"
    },
    "morbi": {
      "id": "morbi",
      "name": "Morbi",
      "stage": "Seedling I",
      "stageDisplay": "Seedling I",
      "attribute": "None",
      "type": "Slime",
      "idleFrames": 13,
      "walkFrames": 13,
      "nativeWidth": 48,
      "nativeHeight": 41,
      "stillOnly": false,
      "framesDir": "frames-up-all/morbi",
      "atlas": "atlases-up-all/morbi.png"
    },
    "blimi": {
      "id": "blimi",
      "name": "Blimi",
      "stage": "Seedling I",
      "stageDisplay": "Seedling I",
      "attribute": "None",
      "type": "Machine",
      "idleFrames": 16,
      "walkFrames": 13,
      "nativeWidth": 53,
      "nativeHeight": 44,
      "stillOnly": false,
      "framesDir": "frames-up-all/blimi",
      "atlas": "atlases-up-all/blimi.png"
    },
    "lumi": {
      "id": "lumi",
      "name": "Lumi",
      "stage": "Seedling I",
      "stageDisplay": "Seedling I",
      "attribute": "None",
      "type": "Warden",
      "idleFrames": 13,
      "walkFrames": 13,
      "nativeWidth": 50,
      "nativeHeight": 47,
      "stillOnly": false,
      "framesDir": "frames-up-all/lumi",
      "atlas": "atlases-up-all/lumi.png"
    },
    "pomi": {
      "id": "pomi",
      "name": "Pomi",
      "stage": "Seedling I",
      "stageDisplay": "Seedling I",
      "attribute": "None",
      "type": "Slime",
      "idleFrames": 13,
      "walkFrames": 17,
      "nativeWidth": 43,
      "nativeHeight": 41,
      "stillOnly": false,
      "framesDir": "frames-up-all/pomi",
      "atlas": "atlases-up-all/pomi.png"
    },
    "mubi": {
      "id": "mubi",
      "name": "Mubi",
      "stage": "Seedling I",
      "stageDisplay": "Seedling I",
      "attribute": "None",
      "type": "Unidentified",
      "idleFrames": 13,
      "walkFrames": 13,
      "nativeWidth": 41,
      "nativeHeight": 36,
      "stillOnly": false,
      "framesDir": "frames-up-all/mubi",
      "atlas": "atlases-up-all/mubi.png"
    },
    "geli": {
      "id": "geli",
      "name": "Geli",
      "stage": "Seedling I",
      "stageDisplay": "Seedling I",
      "attribute": "None",
      "type": "Slime",
      "idleFrames": 15,
      "walkFrames": 13,
      "nativeWidth": 48,
      "nativeHeight": 53,
      "stillOnly": false,
      "framesDir": "frames-up-all/geli",
      "atlas": "atlases-up-all/geli.png"
    },
    "bolbi": {
      "id": "bolbi",
      "name": "Bolbi",
      "stage": "Seedling I",
      "stageDisplay": "Seedling I",
      "attribute": "None",
      "type": "Seed",
      "idleFrames": 16,
      "walkFrames": 11,
      "nativeWidth": 49,
      "nativeHeight": 55,
      "stillOnly": false,
      "framesDir": "frames-up-all/bolbi",
      "atlas": "atlases-up-all/bolbi.png"
    },
    "whimi": {
      "id": "whimi",
      "name": "Whimi",
      "stage": "Seedling I",
      "stageDisplay": "Seedling I",
      "attribute": "None",
      "type": "Slime",
      "idleFrames": 13,
      "walkFrames": 10,
      "nativeWidth": 43,
      "nativeHeight": 40,
      "stillOnly": false,
      "framesDir": "frames-up-all/whimi",
      "atlas": "atlases-up-all/whimi.png"
    },
    "zimi": {
      "id": "zimi",
      "name": "Zimi",
      "stage": "Seedling I",
      "stageDisplay": "Seedling I",
      "attribute": "None",
      "type": "Slime",
      "idleFrames": 13,
      "walkFrames": 13,
      "nativeWidth": 49,
      "nativeHeight": 48,
      "stillOnly": false,
      "framesDir": "frames-up-all/zimi",
      "atlas": "atlases-up-all/zimi.png"
    },
    "brimi": {
      "id": "brimi",
      "name": "Brimi",
      "stage": "Seedling I",
      "stageDisplay": "Seedling I",
      "attribute": "None",
      "type": "Slime",
      "idleFrames": 15,
      "walkFrames": 13,
      "nativeWidth": 43,
      "nativeHeight": 48,
      "stillOnly": false,
      "framesDir": "frames-up-all/brimi",
      "atlas": "atlases-up-all/brimi.png"
    },
    "nimbi": {
      "id": "nimbi",
      "name": "Nimbi",
      "stage": "Seedling I",
      "stageDisplay": "Seedling I",
      "attribute": "None",
      "type": "Slime",
      "idleFrames": 13,
      "walkFrames": 13,
      "nativeWidth": 44,
      "nativeHeight": 50,
      "stillOnly": false,
      "framesDir": "frames-up-all/nimbi",
      "atlas": "atlases-up-all/nimbi.png"
    },
    "slumi": {
      "id": "slumi",
      "name": "Slumi",
      "stage": "Seedling I",
      "stageDisplay": "Seedling I",
      "attribute": "None",
      "type": "Slime",
      "idleFrames": 13,
      "walkFrames": 13,
      "nativeWidth": 45,
      "nativeHeight": 50,
      "stillOnly": false,
      "framesDir": "frames-up-all/slumi",
      "atlas": "atlases-up-all/slumi.png"
    },
    "porbi": {
      "id": "porbi",
      "name": "Porbi",
      "stage": "Seedling I",
      "stageDisplay": "Seedling I",
      "attribute": "None",
      "type": "Slime",
      "idleFrames": 16,
      "walkFrames": 13,
      "nativeWidth": 51,
      "nativeHeight": 33,
      "stillOnly": false,
      "framesDir": "frames-up-all/porbi",
      "atlas": "atlases-up-all/porbi.png"
    },
    "meli": {
      "id": "meli",
      "name": "Meli",
      "stage": "Seedling I",
      "stageDisplay": "Seedling I",
      "attribute": "None",
      "type": "",
      "idleFrames": 16,
      "walkFrames": 10,
      "nativeWidth": 54,
      "nativeHeight": 58,
      "stillOnly": false,
      "framesDir": "frames-up-all/meli",
      "atlas": "atlases-up-all/meli.png"
    },
    "lombi": {
      "id": "lombi",
      "name": "Lombi",
      "stage": "Seedling I",
      "stageDisplay": "Seedling I",
      "attribute": "None",
      "type": "Young Bird",
      "idleFrames": 19,
      "walkFrames": 14,
      "nativeWidth": 48,
      "nativeHeight": 56,
      "stillOnly": false,
      "framesDir": "frames-up-all/lombi",
      "atlas": "atlases-up-all/lombi.png"
    },
    "beli": {
      "id": "beli",
      "name": "Beli",
      "stage": "Seedling I",
      "stageDisplay": "Seedling I",
      "attribute": "None",
      "type": "Slime",
      "idleFrames": 13,
      "walkFrames": 13,
      "nativeWidth": 50,
      "nativeHeight": 38,
      "stillOnly": false,
      "framesDir": "frames-up-all/beli",
      "atlas": "atlases-up-all/beli.png"
    },
    "flumi": {
      "id": "flumi",
      "name": "Flumi",
      "stage": "Seedling I",
      "stageDisplay": "Seedling I",
      "attribute": "None",
      "type": "Weapon",
      "idleFrames": 19,
      "walkFrames": 13,
      "nativeWidth": 40,
      "nativeHeight": 58,
      "stillOnly": false,
      "framesDir": "frames-up-all/flumi",
      "atlas": "atlases-up-all/flumi.png"
    },
    "embi": {
      "id": "embi",
      "name": "Embi",
      "stage": "Seedling I",
      "stageDisplay": "Seedling I",
      "attribute": "None",
      "type": "Slime",
      "idleFrames": 13,
      "walkFrames": 11,
      "nativeWidth": 40,
      "nativeHeight": 45,
      "stillOnly": false,
      "framesDir": "frames-up-all/embi",
      "atlas": "atlases-up-all/embi.png"
    },
    "pumi": {
      "id": "pumi",
      "name": "Pumi",
      "stage": "Seedling I",
      "stageDisplay": "Seedling I",
      "attribute": "None",
      "type": "Slime",
      "idleFrames": 13,
      "walkFrames": 13,
      "nativeWidth": 41,
      "nativeHeight": 42,
      "stillOnly": false,
      "framesDir": "frames-up-all/pumi",
      "atlas": "atlases-up-all/pumi.png"
    },
    "marbi": {
      "id": "marbi",
      "name": "Marbi",
      "stage": "Seedling I",
      "stageDisplay": "Seedling I",
      "attribute": "None",
      "type": "Seed",
      "idleFrames": 13,
      "walkFrames": 14,
      "nativeWidth": 38,
      "nativeHeight": 50,
      "stillOnly": false,
      "framesDir": "frames-up-all/marbi",
      "atlas": "atlases-up-all/marbi.png"
    },
    "luli": {
      "id": "luli",
      "name": "Luli",
      "stage": "Seedling I",
      "stageDisplay": "Seedling I",
      "attribute": "None",
      "type": "Slime",
      "idleFrames": 13,
      "walkFrames": 13,
      "nativeWidth": 55,
      "nativeHeight": 52,
      "stillOnly": false,
      "framesDir": "frames-up-all/luli",
      "atlas": "atlases-up-all/luli.png"
    },
    "bolbin": {
      "id": "bolbin",
      "name": "Bolbin",
      "stage": "Seedling II",
      "stageDisplay": "Seedling II (Squire)",
      "attribute": "None",
      "type": "Vegetation",
      "idleFrames": 13,
      "walkFrames": 13,
      "nativeWidth": 54,
      "nativeHeight": 41,
      "stillOnly": false,
      "framesDir": "frames-up-all/bolbin",
      "atlas": "atlases-up-all/bolbin.png"
    },
    "zimin": {
      "id": "zimin",
      "name": "Zimin",
      "stage": "Seedling II",
      "stageDisplay": "Seedling II (Squire)",
      "attribute": "None",
      "type": "Lesser",
      "idleFrames": 13,
      "walkFrames": 13,
      "nativeWidth": 44,
      "nativeHeight": 55,
      "stillOnly": false,
      "framesDir": "frames-up-all/zimin",
      "atlas": "atlases-up-all/zimin.png"
    },
    "melin": {
      "id": "melin",
      "name": "Melin",
      "stage": "Seedling II",
      "stageDisplay": "Seedling II (Squire)",
      "attribute": "None",
      "type": "Mini Angel",
      "idleFrames": 13,
      "walkFrames": 13,
      "nativeWidth": 34,
      "nativeHeight": 46,
      "stillOnly": false,
      "framesDir": "frames-up-all/melin",
      "atlas": "atlases-up-all/melin.png"
    },
    "plubin": {
      "id": "plubin",
      "name": "Plubin",
      "stage": "Seedling II",
      "stageDisplay": "Seedling II (Squire)",
      "attribute": "None",
      "type": "Fire",
      "idleFrames": 13,
      "walkFrames": 10,
      "nativeWidth": 43,
      "nativeHeight": 52,
      "stillOnly": false,
      "framesDir": "frames-up-all/plubin",
      "atlas": "atlases-up-all/plubin.png"
    },
    "morbin": {
      "id": "morbin",
      "name": "Morbin",
      "stage": "Seedling II",
      "stageDisplay": "Seedling II (Squire)",
      "attribute": "None",
      "type": "Young Dragon",
      "idleFrames": 16,
      "walkFrames": 16,
      "nativeWidth": 43,
      "nativeHeight": 47,
      "stillOnly": false,
      "framesDir": "frames-up-all/morbin",
      "atlas": "atlases-up-all/morbin.png"
    },
    "pomin": {
      "id": "pomin",
      "name": "Pomin",
      "stage": "Seedling II",
      "stageDisplay": "Seedling II (Squire)",
      "attribute": "None",
      "type": "Lesser",
      "idleFrames": 16,
      "walkFrames": 22,
      "nativeWidth": 47,
      "nativeHeight": 49,
      "stillOnly": false,
      "framesDir": "frames-up-all/pomin",
      "atlas": "atlases-up-all/pomin.png"
    },
    "lulin": {
      "id": "lulin",
      "name": "Lulin",
      "stage": "Seedling II",
      "stageDisplay": "Seedling II (Squire)",
      "attribute": "None",
      "type": "Lesser",
      "idleFrames": 13,
      "walkFrames": 15,
      "nativeWidth": 49,
      "nativeHeight": 52,
      "stillOnly": false,
      "framesDir": "frames-up-all/lulin",
      "atlas": "atlases-up-all/lulin.png"
    },
    "lumin": {
      "id": "lumin",
      "name": "Lumin",
      "stage": "Seedling II",
      "stageDisplay": "Seedling II (Squire)",
      "attribute": "None",
      "type": "Warden",
      "idleFrames": 13,
      "walkFrames": 6,
      "nativeWidth": 44,
      "nativeHeight": 50,
      "stillOnly": false,
      "framesDir": "frames-up-all/lumin",
      "atlas": "atlases-up-all/lumin.png"
    },
    "zumbin": {
      "id": "zumbin",
      "name": "Zumbin",
      "stage": "Seedling II",
      "stageDisplay": "Seedling II (Squire)",
      "attribute": "Plague",
      "type": "Insectoid",
      "idleFrames": 16,
      "walkFrames": 16,
      "nativeWidth": 72,
      "nativeHeight": 43,
      "stillOnly": false,
      "framesDir": "frames-up-all/zumbin",
      "atlas": "atlases-up-all/zumbin.png"
    },
    "plubel": {
      "id": "plubel",
      "name": "Plubel",
      "stage": "Seedling II",
      "stageDisplay": "Seedling II (Squire)",
      "attribute": "None",
      "type": "Lesser",
      "idleFrames": 13,
      "walkFrames": 9,
      "nativeWidth": 55,
      "nativeHeight": 52,
      "stillOnly": false,
      "framesDir": "frames-up-all/plubel",
      "atlas": "atlases-up-all/plubel.png"
    },
    "gelin": {
      "id": "gelin",
      "name": "Gelin",
      "stage": "Seedling II",
      "stageDisplay": "Seedling II (Squire)",
      "attribute": "None",
      "type": "Larva",
      "idleFrames": 13,
      "walkFrames": 13,
      "nativeWidth": 39,
      "nativeHeight": 44,
      "stillOnly": false,
      "framesDir": "frames-up-all/gelin",
      "atlas": "atlases-up-all/gelin.png"
    },
    "blimin": {
      "id": "blimin",
      "name": "Blimin",
      "stage": "Seedling II",
      "stageDisplay": "Seedling II (Squire)",
      "attribute": "None",
      "type": "Machine",
      "idleFrames": 13,
      "walkFrames": 13,
      "nativeWidth": 58,
      "nativeHeight": 55,
      "stillOnly": false,
      "framesDir": "frames-up-all/blimin",
      "atlas": "atlases-up-all/blimin.png"
    },
    "whimin": {
      "id": "whimin",
      "name": "Whimin",
      "stage": "Seedling II",
      "stageDisplay": "Seedling II (Squire)",
      "attribute": "None",
      "type": "Lesser",
      "idleFrames": 13,
      "walkFrames": 8,
      "nativeWidth": 42,
      "nativeHeight": 43,
      "stillOnly": false,
      "framesDir": "frames-up-all/whimin",
      "atlas": "atlases-up-all/whimin.png"
    },
    "pumin": {
      "id": "pumin",
      "name": "Pumin",
      "stage": "Seedling II",
      "stageDisplay": "Seedling II (Squire)",
      "attribute": "None",
      "type": "Lesser",
      "idleFrames": 16,
      "walkFrames": 13,
      "nativeWidth": 70,
      "nativeHeight": 56,
      "stillOnly": false,
      "framesDir": "frames-up-all/pumin",
      "atlas": "atlases-up-all/pumin.png"
    },
    "belin": {
      "id": "belin",
      "name": "Belin",
      "stage": "Seedling II",
      "stageDisplay": "Seedling II (Squire)",
      "attribute": "None",
      "type": "Lesser",
      "idleFrames": 16,
      "walkFrames": 13,
      "nativeWidth": 48,
      "nativeHeight": 42,
      "stillOnly": false,
      "framesDir": "frames-up-all/belin",
      "atlas": "atlases-up-all/belin.png"
    },
    "lombin": {
      "id": "lombin",
      "name": "Lombin",
      "stage": "Seedling II",
      "stageDisplay": "Seedling II (Squire)",
      "attribute": "None",
      "type": "Young Bird",
      "idleFrames": 13,
      "walkFrames": 13,
      "nativeWidth": 57,
      "nativeHeight": 44,
      "stillOnly": false,
      "framesDir": "frames-up-all/lombin",
      "atlas": "atlases-up-all/lombin.png"
    },
    "porbin": {
      "id": "porbin",
      "name": "Porbin",
      "stage": "Seedling II",
      "stageDisplay": "Seedling II (Squire)",
      "attribute": "None",
      "type": "Mini Bird",
      "idleFrames": 13,
      "walkFrames": 14,
      "nativeWidth": 48,
      "nativeHeight": 57,
      "stillOnly": false,
      "framesDir": "frames-up-all/porbin",
      "atlas": "atlases-up-all/porbin.png"
    },
    "flumin": {
      "id": "flumin",
      "name": "Flumin",
      "stage": "Seedling II",
      "stageDisplay": "Seedling II (Squire)",
      "attribute": "None",
      "type": "Weapon",
      "idleFrames": 13,
      "walkFrames": 10,
      "nativeWidth": 45,
      "nativeHeight": 49,
      "stillOnly": false,
      "framesDir": "frames-up-all/flumin",
      "atlas": "atlases-up-all/flumin.png"
    },
    "marbin": {
      "id": "marbin",
      "name": "Marbin",
      "stage": "Seedling II",
      "stageDisplay": "Seedling II (Squire)",
      "attribute": "None",
      "type": "Bulb",
      "idleFrames": 13,
      "walkFrames": 10,
      "nativeWidth": 48,
      "nativeHeight": 50,
      "stillOnly": false,
      "framesDir": "frames-up-all/marbin",
      "atlas": "atlases-up-all/marbin.png"
    },
    "brimin": {
      "id": "brimin",
      "name": "Brimin",
      "stage": "Seedling II",
      "stageDisplay": "Seedling II (Squire)",
      "attribute": "None",
      "type": "Lesser",
      "idleFrames": 19,
      "walkFrames": 13,
      "nativeWidth": 55,
      "nativeHeight": 61,
      "stillOnly": false,
      "framesDir": "frames-up-all/brimin",
      "atlas": "atlases-up-all/brimin.png"
    },
    "mubin": {
      "id": "mubin",
      "name": "Mubin",
      "stage": "Seedling II",
      "stageDisplay": "Seedling II (Squire)",
      "attribute": "None",
      "type": "Unidentified",
      "idleFrames": 13,
      "walkFrames": 10,
      "nativeWidth": 64,
      "nativeHeight": 59,
      "stillOnly": false,
      "framesDir": "frames-up-all/mubin",
      "atlas": "atlases-up-all/mubin.png"
    },
    "nimbin": {
      "id": "nimbin",
      "name": "Nimbin",
      "stage": "Seedling II",
      "stageDisplay": "Seedling II (Squire)",
      "attribute": "None",
      "type": "Lesser",
      "idleFrames": 13,
      "walkFrames": 13,
      "nativeWidth": 50,
      "nativeHeight": 66,
      "stillOnly": false,
      "framesDir": "frames-up-all/nimbin",
      "atlas": "atlases-up-all/nimbin.png"
    },
    "lumel": {
      "id": "lumel",
      "name": "Lumel",
      "stage": "Seedling II",
      "stageDisplay": "Seedling II (Squire)",
      "attribute": "None",
      "type": "Ore",
      "idleFrames": 13,
      "walkFrames": 13,
      "nativeWidth": 49,
      "nativeHeight": 47,
      "stillOnly": false,
      "framesDir": "frames-up-all/lumel",
      "atlas": "atlases-up-all/lumel.png"
    },
    "embin": {
      "id": "embin",
      "name": "Embin",
      "stage": "Seedling II",
      "stageDisplay": "Seedling II (Squire)",
      "attribute": "None",
      "type": "Amphibian",
      "idleFrames": 13,
      "walkFrames": 8,
      "nativeWidth": 42,
      "nativeHeight": 38,
      "stillOnly": false,
      "framesDir": "frames-up-all/embin",
      "atlas": "atlases-up-all/embin.png"
    },
    "belel": {
      "id": "belel",
      "name": "Belel",
      "stage": "Seedling II",
      "stageDisplay": "Seedling II (Squire)",
      "attribute": "None",
      "type": "Lesser",
      "idleFrames": 17,
      "walkFrames": 13,
      "nativeWidth": 53,
      "nativeHeight": 64,
      "stillOnly": false,
      "framesDir": "frames-up-all/belel",
      "atlas": "atlases-up-all/belel.png"
    },
    "bolbel": {
      "id": "bolbel",
      "name": "Bolbel",
      "stage": "Seedling II",
      "stageDisplay": "Seedling II (Squire)",
      "attribute": "None",
      "type": "Bulb",
      "idleFrames": 16,
      "walkFrames": 12,
      "nativeWidth": 45,
      "nativeHeight": 66,
      "stillOnly": false,
      "framesDir": "frames-up-all/bolbel",
      "atlas": "atlases-up-all/bolbel.png"
    },
    "melar": {
      "id": "melar",
      "name": "Melar",
      "stage": "Baron",
      "stageDisplay": "Grown (Baron)",
      "attribute": "Pure",
      "type": "God Man",
      "idleFrames": 13,
      "walkFrames": 13,
      "nativeWidth": 52,
      "nativeHeight": 67,
      "stillOnly": false,
      "framesDir": "frames-up-all/melar",
      "atlas": "atlases-up-all/melar.png"
    },
    "bolbar": {
      "id": "bolbar",
      "name": "Bolbar",
      "stage": "Baron",
      "stageDisplay": "Grown (Baron)",
      "attribute": "Feral",
      "type": "Giant Bird",
      "idleFrames": 16,
      "walkFrames": 13,
      "nativeWidth": 72,
      "nativeHeight": 78,
      "stillOnly": false,
      "framesDir": "frames-up-all/bolbar",
      "atlas": "atlases-up-all/bolbar.png"
    },
    "melor": {
      "id": "melor",
      "name": "Melor",
      "stage": "Baron",
      "stageDisplay": "Grown (Baron)",
      "attribute": "Pure",
      "type": "Angel",
      "idleFrames": 19,
      "walkFrames": 17,
      "nativeWidth": 81,
      "nativeHeight": 90,
      "stillOnly": false,
      "framesDir": "frames-up-all/melor",
      "atlas": "atlases-up-all/melor.png"
    },
    "embar": {
      "id": "embar",
      "name": "Embar",
      "stage": "Baron",
      "stageDisplay": "Grown (Baron)",
      "attribute": "Free",
      "type": "Armored Dragon",
      "idleFrames": 16,
      "walkFrames": 13,
      "nativeWidth": 76,
      "nativeHeight": 60,
      "stillOnly": false,
      "framesDir": "frames-up-all/embar",
      "atlas": "atlases-up-all/embar.png"
    },
    "porbar": {
      "id": "porbar",
      "name": "Porbar",
      "stage": "Baron",
      "stageDisplay": "Grown (Baron)",
      "attribute": "Free",
      "type": "Giant Bird",
      "idleFrames": 26,
      "walkFrames": 17,
      "nativeWidth": 77,
      "nativeHeight": 69,
      "stillOnly": false,
      "framesDir": "frames-up-all/porbar",
      "atlas": "atlases-up-all/porbar.png"
    },
    "belar": {
      "id": "belar",
      "name": "Belar",
      "stage": "Baron",
      "stageDisplay": "Grown (Baron)",
      "attribute": "Plague",
      "type": "Ghost",
      "idleFrames": 22,
      "walkFrames": 21,
      "nativeWidth": 73,
      "nativeHeight": 73,
      "stillOnly": false,
      "framesDir": "frames-up-all/belar",
      "atlas": "atlases-up-all/belar.png"
    },
    "bolbor": {
      "id": "bolbor",
      "name": "Bolbor",
      "stage": "Baron",
      "stageDisplay": "Grown (Baron)",
      "attribute": "Pure",
      "type": "Giant Bird",
      "idleFrames": 17,
      "walkFrames": 13,
      "nativeWidth": 76,
      "nativeHeight": 73,
      "stillOnly": false,
      "framesDir": "frames-up-all/bolbor",
      "atlas": "atlases-up-all/bolbor.png"
    },
    "whimar": {
      "id": "whimar",
      "name": "Whimar",
      "stage": "Baron",
      "stageDisplay": "Grown (Baron)",
      "attribute": "Feral",
      "type": "Machine",
      "idleFrames": 19,
      "walkFrames": 13,
      "nativeWidth": 72,
      "nativeHeight": 70,
      "stillOnly": false,
      "framesDir": "frames-up-all/whimar",
      "atlas": "atlases-up-all/whimar.png"
    },
    "brimar": {
      "id": "brimar",
      "name": "Brimar",
      "stage": "Baron",
      "stageDisplay": "Grown (Baron)",
      "attribute": "Plague",
      "type": "Evil Dragon",
      "idleFrames": 22,
      "walkFrames": 19,
      "nativeWidth": 76,
      "nativeHeight": 81,
      "stillOnly": false,
      "framesDir": "frames-up-all/brimar",
      "atlas": "atlases-up-all/brimar.png"
    },
    "mubar": {
      "id": "mubar",
      "name": "Mubar",
      "stage": "Baron",
      "stageDisplay": "Grown (Baron)",
      "attribute": "Plague",
      "type": "Dark Angel",
      "idleFrames": 19,
      "walkFrames": 13,
      "nativeWidth": 126,
      "nativeHeight": 149,
      "stillOnly": false,
      "framesDir": "frames-up-all/mubar",
      "atlas": "atlases-up-all/mubar.png"
    },
    "gelar": {
      "id": "gelar",
      "name": "Gelar",
      "stage": "Baron",
      "stageDisplay": "Grown (Baron)",
      "attribute": "Plague",
      "type": "Insectoid",
      "idleFrames": 13,
      "walkFrames": 13,
      "nativeWidth": 74,
      "nativeHeight": 55,
      "stillOnly": false,
      "framesDir": "frames-up-all/gelar",
      "atlas": "atlases-up-all/gelar.png"
    },
    "zimar": {
      "id": "zimar",
      "name": "Zimar",
      "stage": "Baron",
      "stageDisplay": "Grown (Baron)",
      "attribute": "Feral",
      "type": "Aquatic",
      "idleFrames": 16,
      "walkFrames": 13,
      "nativeWidth": 84,
      "nativeHeight": 69,
      "stillOnly": false,
      "framesDir": "frames-up-all/zimar",
      "atlas": "atlases-up-all/zimar.png"
    },
    "morbar": {
      "id": "morbar",
      "name": "Morbar",
      "stage": "Baron",
      "stageDisplay": "Grown (Baron)",
      "attribute": "Free",
      "type": "Mythical Dragon",
      "idleFrames": 19,
      "walkFrames": 13,
      "nativeWidth": 68,
      "nativeHeight": 65,
      "stillOnly": false,
      "framesDir": "frames-up-all/morbar",
      "atlas": "atlases-up-all/morbar.png"
    },
    "flumar": {
      "id": "flumar",
      "name": "Flumar",
      "stage": "Baron",
      "stageDisplay": "Grown (Baron)",
      "attribute": "Feral",
      "type": "Fire Dragon",
      "idleFrames": 19,
      "walkFrames": 16,
      "nativeWidth": 88,
      "nativeHeight": 80,
      "stillOnly": false,
      "framesDir": "frames-up-all/flumar",
      "atlas": "atlases-up-all/flumar.png"
    },
    "gelor": {
      "id": "gelor",
      "name": "Gelor",
      "stage": "Baron",
      "stageDisplay": "Grown (Baron)",
      "attribute": "Plague",
      "type": "Insectoid",
      "idleFrames": 13,
      "walkFrames": 10,
      "nativeWidth": 61,
      "nativeHeight": 68,
      "stillOnly": false,
      "framesDir": "frames-up-all/gelor",
      "atlas": "atlases-up-all/gelor.png"
    },
    "nimbar": {
      "id": "nimbar",
      "name": "Nimbar",
      "stage": "Baron",
      "stageDisplay": "Grown (Baron)",
      "attribute": "Pure",
      "type": "Ice-Snow",
      "idleFrames": 14,
      "walkFrames": 13,
      "nativeWidth": 55,
      "nativeHeight": 72,
      "stillOnly": false,
      "framesDir": "frames-up-all/nimbar",
      "atlas": "atlases-up-all/nimbar.png"
    },
    "lular": {
      "id": "lular",
      "name": "Lular",
      "stage": "Baron",
      "stageDisplay": "Grown (Baron)",
      "attribute": "Free",
      "type": "Dark Beast",
      "idleFrames": 16,
      "walkFrames": 11,
      "nativeWidth": 74,
      "nativeHeight": 64,
      "stillOnly": false,
      "framesDir": "frames-up-all/lular",
      "atlas": "atlases-up-all/lular.png"
    },
    "nimbor": {
      "id": "nimbor",
      "name": "Nimbor",
      "stage": "Baron",
      "stageDisplay": "Grown (Baron)",
      "attribute": "Pure",
      "type": "Beast",
      "idleFrames": 13,
      "walkFrames": 13,
      "nativeWidth": 91,
      "nativeHeight": 64,
      "stillOnly": false,
      "framesDir": "frames-up-all/nimbor",
      "atlas": "atlases-up-all/nimbor.png"
    },
    "pumor": {
      "id": "pumor",
      "name": "Pumor",
      "stage": "Baron",
      "stageDisplay": "Grown (Baron)",
      "attribute": "Pure",
      "type": "Holy Beast",
      "idleFrames": 16,
      "walkFrames": 9,
      "nativeWidth": 74,
      "nativeHeight": 69,
      "stillOnly": false,
      "framesDir": "frames-up-all/pumor",
      "atlas": "atlases-up-all/pumor.png"
    },
    "pumum": {
      "id": "pumum",
      "name": "Pumum",
      "stage": "Baron",
      "stageDisplay": "Grown (Baron)",
      "attribute": "Plague",
      "type": "Amphibian",
      "idleFrames": 13,
      "walkFrames": 10,
      "nativeWidth": 50,
      "nativeHeight": 64,
      "stillOnly": false,
      "framesDir": "frames-up-all/pumum",
      "atlas": "atlases-up-all/pumum.png"
    },
    "mubor": {
      "id": "mubor",
      "name": "Mubor",
      "stage": "Baron",
      "stageDisplay": "Grown (Baron)",
      "attribute": "Plague",
      "type": "Mollusk",
      "idleFrames": 16,
      "walkFrames": 10,
      "nativeWidth": 72,
      "nativeHeight": 63,
      "stillOnly": false,
      "framesDir": "frames-up-all/mubor",
      "atlas": "atlases-up-all/mubor.png"
    },
    "halmar": {
      "id": "halmar",
      "name": "Halmar",
      "stage": "Baron",
      "stageDisplay": "Grown (Baron)",
      "attribute": "Pure",
      "type": "Warrior",
      "idleFrames": 11,
      "walkFrames": 13,
      "nativeWidth": 73,
      "nativeHeight": 65,
      "stillOnly": false,
      "framesDir": "frames-up-all/halmar",
      "atlas": "atlases-up-all/halmar.png"
    },
    "blimar": {
      "id": "blimar",
      "name": "Blimar",
      "stage": "Baron",
      "stageDisplay": "Grown (Baron)",
      "attribute": "Plague",
      "type": "Mineral",
      "idleFrames": 28,
      "walkFrames": 19,
      "nativeWidth": 90,
      "nativeHeight": 80,
      "stillOnly": false,
      "framesDir": "frames-up-all/blimar",
      "atlas": "atlases-up-all/blimar.png"
    },
    "plubar": {
      "id": "plubar",
      "name": "Plubar",
      "stage": "Baron",
      "stageDisplay": "Grown (Baron)",
      "attribute": "Plague",
      "type": "Dinosaur",
      "idleFrames": 13,
      "walkFrames": 13,
      "nativeWidth": 59,
      "nativeHeight": 66,
      "stillOnly": false,
      "framesDir": "frames-up-all/plubar",
      "atlas": "atlases-up-all/plubar.png"
    },
    "pomar": {
      "id": "pomar",
      "name": "Pomar",
      "stage": "Baron",
      "stageDisplay": "Grown (Baron)",
      "attribute": "Plague",
      "type": "Dark Dragon",
      "idleFrames": 13,
      "walkFrames": 13,
      "nativeWidth": 65,
      "nativeHeight": 68,
      "stillOnly": false,
      "framesDir": "frames-up-all/pomar",
      "atlas": "atlases-up-all/pomar.png"
    },
    "blimor": {
      "id": "blimor",
      "name": "Blimor",
      "stage": "Baron",
      "stageDisplay": "Grown (Baron)",
      "attribute": "Plague",
      "type": "Machine",
      "idleFrames": 32,
      "walkFrames": 16,
      "nativeWidth": 70,
      "nativeHeight": 73,
      "stillOnly": false,
      "framesDir": "frames-up-all/blimor",
      "atlas": "atlases-up-all/blimor.png"
    },
    "brimor": {
      "id": "brimor",
      "name": "Brimor",
      "stage": "Baron",
      "stageDisplay": "Grown (Baron)",
      "attribute": "Free",
      "type": "Machine",
      "idleFrames": 32,
      "walkFrames": 16,
      "nativeWidth": 70,
      "nativeHeight": 73,
      "stillOnly": false,
      "framesDir": "frames-up-all/brimor",
      "atlas": "atlases-up-all/brimor.png"
    },
    "lumar": {
      "id": "lumar",
      "name": "Lumar",
      "stage": "Baron",
      "stageDisplay": "Grown (Baron)",
      "attribute": "Plague",
      "type": "Cyborg",
      "idleFrames": 13,
      "walkFrames": 10,
      "nativeWidth": 81,
      "nativeHeight": 67,
      "stillOnly": false,
      "framesDir": "frames-up-all/lumar",
      "atlas": "atlases-up-all/lumar.png"
    },
    "blimum": {
      "id": "blimum",
      "name": "Blimum",
      "stage": "Baron",
      "stageDisplay": "Grown (Baron)",
      "attribute": "Plague",
      "type": "Cyborg",
      "idleFrames": 13,
      "walkFrames": 10,
      "nativeWidth": 80,
      "nativeHeight": 70,
      "stillOnly": false,
      "framesDir": "frames-up-all/blimum",
      "atlas": "atlases-up-all/blimum.png"
    },
    "gelum": {
      "id": "gelum",
      "name": "Gelum",
      "stage": "Baron",
      "stageDisplay": "Grown (Baron)",
      "attribute": "Free",
      "type": "Insectoid",
      "idleFrames": 19,
      "walkFrames": 16,
      "nativeWidth": 74,
      "nativeHeight": 96,
      "stillOnly": false,
      "framesDir": "frames-up-all/gelum",
      "atlas": "atlases-up-all/gelum.png"
    },
    "lumor": {
      "id": "lumor",
      "name": "Lumor",
      "stage": "Baron",
      "stageDisplay": "Grown (Baron)",
      "attribute": "Feral",
      "type": "Ice-Snow",
      "idleFrames": 13,
      "walkFrames": 13,
      "nativeWidth": 48,
      "nativeHeight": 66,
      "stillOnly": false,
      "framesDir": "frames-up-all/lumor",
      "atlas": "atlases-up-all/lumor.png"
    },
    "zimor": {
      "id": "zimor",
      "name": "Zimor",
      "stage": "Baron",
      "stageDisplay": "Grown (Baron)",
      "attribute": "Pure",
      "type": "Sea Beast",
      "idleFrames": 16,
      "walkFrames": 13,
      "nativeWidth": 76,
      "nativeHeight": 72,
      "stillOnly": false,
      "framesDir": "frames-up-all/zimor",
      "atlas": "atlases-up-all/zimor.png"
    },
    "whimor": {
      "id": "whimor",
      "name": "Whimor",
      "stage": "Baron",
      "stageDisplay": "Grown (Baron)",
      "attribute": "Feral",
      "type": "Machine Dragon",
      "idleFrames": 13,
      "walkFrames": 10,
      "nativeWidth": 82,
      "nativeHeight": 54,
      "stillOnly": false,
      "framesDir": "frames-up-all/whimor",
      "atlas": "atlases-up-all/whimor.png"
    },
    "zumbar": {
      "id": "zumbar",
      "name": "Zumbar",
      "stage": "Baron",
      "stageDisplay": "Grown (Baron)",
      "attribute": "Pure",
      "type": "Insectoid",
      "idleFrames": 16,
      "walkFrames": 13,
      "nativeWidth": 68,
      "nativeHeight": 80,
      "stillOnly": false,
      "framesDir": "frames-up-all/zumbar",
      "atlas": "atlases-up-all/zumbar.png"
    },
    "marbar": {
      "id": "marbar",
      "name": "Marbar",
      "stage": "Baron",
      "stageDisplay": "Grown (Baron)",
      "attribute": "Feral",
      "type": "Ancient Bird",
      "idleFrames": 13,
      "walkFrames": 10,
      "nativeWidth": 63,
      "nativeHeight": 66,
      "stillOnly": false,
      "framesDir": "frames-up-all/marbar",
      "atlas": "atlases-up-all/marbar.png"
    },
    "lombar": {
      "id": "lombar",
      "name": "Lombar",
      "stage": "Baron",
      "stageDisplay": "Grown (Baron)",
      "attribute": "Feral",
      "type": "Giant Bird",
      "idleFrames": 16,
      "walkFrames": 13,
      "nativeWidth": 72,
      "nativeHeight": 78,
      "stillOnly": false,
      "framesDir": "frames-up-all/lombar",
      "atlas": "atlases-up-all/lombar.png"
    },
    "bolbum": {
      "id": "bolbum",
      "name": "Bolbum",
      "stage": "Baron",
      "stageDisplay": "Grown (Baron)",
      "attribute": "Plague",
      "type": "Insectoid",
      "idleFrames": 13,
      "walkFrames": 10,
      "nativeWidth": 109,
      "nativeHeight": 107,
      "stillOnly": false,
      "framesDir": "frames-up-all/bolbum",
      "atlas": "atlases-up-all/bolbum.png"
    },
    "belor": {
      "id": "belor",
      "name": "Belor",
      "stage": "Baron",
      "stageDisplay": "Grown (Baron)",
      "attribute": "Feral",
      "type": "Mysterious Beast",
      "idleFrames": 13,
      "walkFrames": 9,
      "nativeWidth": 74,
      "nativeHeight": 74,
      "stillOnly": false,
      "framesDir": "frames-up-all/belor",
      "atlas": "atlases-up-all/belor.png"
    },
    "flumor": {
      "id": "flumor",
      "name": "Flumor",
      "stage": "Baron",
      "stageDisplay": "Grown (Baron)",
      "attribute": "Plague",
      "type": "Rock Dragon",
      "idleFrames": 13,
      "walkFrames": 13,
      "nativeWidth": 100,
      "nativeHeight": 69,
      "stillOnly": false,
      "framesDir": "frames-up-all/flumor",
      "atlas": "atlases-up-all/flumor.png"
    },
    "halmor": {
      "id": "halmor",
      "name": "Halmor",
      "stage": "Baron",
      "stageDisplay": "Grown (Baron)",
      "attribute": "Pure",
      "type": "Beast Man",
      "idleFrames": 30,
      "walkFrames": 13,
      "nativeWidth": 73,
      "nativeHeight": 81,
      "stillOnly": false,
      "framesDir": "frames-up-all/halmor",
      "atlas": "atlases-up-all/halmor.png"
    },
    "bliman": {
      "id": "bliman",
      "name": "Bliman",
      "stage": "Baron",
      "stageDisplay": "Grown (Baron)",
      "attribute": "Pure",
      "type": "Cyborg",
      "idleFrames": 8,
      "walkFrames": 13,
      "nativeWidth": 97,
      "nativeHeight": 50,
      "stillOnly": false,
      "framesDir": "frames-up-all/bliman",
      "atlas": "atlases-up-all/bliman.png"
    },
    "brimum": {
      "id": "brimum",
      "name": "Brimum",
      "stage": "Baron",
      "stageDisplay": "Grown (Baron)",
      "attribute": "Plague",
      "type": "Undead",
      "idleFrames": 13,
      "walkFrames": 10,
      "nativeWidth": 85,
      "nativeHeight": 69,
      "stillOnly": false,
      "framesDir": "frames-up-all/brimum",
      "atlas": "atlases-up-all/brimum.png"
    },
    "whimum": {
      "id": "whimum",
      "name": "Whimum",
      "stage": "Baron",
      "stageDisplay": "Grown (Baron)",
      "attribute": "Plague",
      "type": "Machine",
      "idleFrames": 13,
      "walkFrames": 10,
      "nativeWidth": 77,
      "nativeHeight": 67,
      "stillOnly": false,
      "framesDir": "frames-up-all/whimum",
      "atlas": "atlases-up-all/whimum.png"
    },
    "plubor": {
      "id": "plubor",
      "name": "Plubor",
      "stage": "Baron",
      "stageDisplay": "Grown (Baron)",
      "attribute": "Feral",
      "type": "Fire",
      "idleFrames": 13,
      "walkFrames": 13,
      "nativeWidth": 44,
      "nativeHeight": 75,
      "stillOnly": false,
      "framesDir": "frames-up-all/plubor",
      "atlas": "atlases-up-all/plubor.png"
    },
    "nimbum": {
      "id": "nimbum",
      "name": "Nimbum",
      "stage": "Baron",
      "stageDisplay": "Grown (Baron)",
      "attribute": "Pure",
      "type": "Rare Animal",
      "idleFrames": 19,
      "walkFrames": 16,
      "nativeWidth": 71,
      "nativeHeight": 76,
      "stillOnly": false,
      "framesDir": "frames-up-all/nimbum",
      "atlas": "atlases-up-all/nimbum.png"
    },
    "lumum": {
      "id": "lumum",
      "name": "Lumum",
      "stage": "Baron",
      "stageDisplay": "Grown (Baron)",
      "attribute": "Feral",
      "type": "Armored Dragon",
      "idleFrames": 16,
      "walkFrames": 10,
      "nativeWidth": 71,
      "nativeHeight": 52,
      "stillOnly": false,
      "framesDir": "frames-up-all/lumum",
      "atlas": "atlases-up-all/lumum.png"
    },
    "volmar": {
      "id": "volmar",
      "name": "Volmar",
      "stage": "Baron",
      "stageDisplay": "Grown (Baron)",
      "attribute": "Plague",
      "type": "Mollusk",
      "idleFrames": 19,
      "walkFrames": 13,
      "nativeWidth": 52,
      "nativeHeight": 62,
      "stillOnly": false,
      "framesDir": "frames-up-all/volmar",
      "atlas": "atlases-up-all/volmar.png"
    },
    "belum": {
      "id": "belum",
      "name": "Belum",
      "stage": "Baron",
      "stageDisplay": "Grown (Baron)",
      "attribute": "Plague",
      "type": "Undead",
      "idleFrames": 13,
      "walkFrames": 10,
      "nativeWidth": 159,
      "nativeHeight": 101,
      "stillOnly": false,
      "framesDir": "frames-up-all/belum",
      "atlas": "atlases-up-all/belum.png"
    },
    "zimum": {
      "id": "zimum",
      "name": "Zimum",
      "stage": "Baron",
      "stageDisplay": "Grown (Baron)",
      "attribute": "Plague",
      "type": "Mollusk",
      "idleFrames": 16,
      "walkFrames": 13,
      "nativeWidth": 79,
      "nativeHeight": 72,
      "stillOnly": false,
      "framesDir": "frames-up-all/zimum",
      "atlas": "atlases-up-all/zimum.png"
    },
    "belan": {
      "id": "belan",
      "name": "Belan",
      "stage": "Baron",
      "stageDisplay": "Grown (Baron)",
      "attribute": "Feral",
      "type": "Pixie",
      "idleFrames": 13,
      "walkFrames": 13,
      "nativeWidth": 66,
      "nativeHeight": 68,
      "stillOnly": false,
      "framesDir": "frames-up-all/belan",
      "atlas": "atlases-up-all/belan.png"
    },
    "mubum": {
      "id": "mubum",
      "name": "Mubum",
      "stage": "Baron",
      "stageDisplay": "Grown (Baron)",
      "attribute": "Plague",
      "type": "Puppet",
      "idleFrames": 19,
      "walkFrames": 13,
      "nativeWidth": 43,
      "nativeHeight": 62,
      "stillOnly": false,
      "framesDir": "frames-up-all/mubum",
      "atlas": "atlases-up-all/mubum.png"
    },
    "flumum": {
      "id": "flumum",
      "name": "Flumum",
      "stage": "Baron",
      "stageDisplay": "Grown (Baron)",
      "attribute": "Plague",
      "type": "Undead",
      "idleFrames": 20,
      "walkFrames": 19,
      "nativeWidth": 89,
      "nativeHeight": 60,
      "stillOnly": false,
      "framesDir": "frames-up-all/flumum",
      "atlas": "atlases-up-all/flumum.png"
    },
    "marbor": {
      "id": "marbor",
      "name": "Marbor",
      "stage": "Baron",
      "stageDisplay": "Grown (Baron)",
      "attribute": "Plague",
      "type": "Vegetation",
      "idleFrames": 16,
      "walkFrames": 13,
      "nativeWidth": 87,
      "nativeHeight": 80,
      "stillOnly": false,
      "framesDir": "frames-up-all/marbor",
      "atlas": "atlases-up-all/marbor.png"
    },
    "zumbor": {
      "id": "zumbor",
      "name": "Zumbor",
      "stage": "Baron",
      "stageDisplay": "Grown (Baron)",
      "attribute": "Plague",
      "type": "Insectoid",
      "idleFrames": 13,
      "walkFrames": 10,
      "nativeWidth": 80,
      "nativeHeight": 85,
      "stillOnly": false,
      "framesDir": "frames-up-all/zumbor",
      "atlas": "atlases-up-all/zumbor.png"
    },
    "muban": {
      "id": "muban",
      "name": "Muban",
      "stage": "Baron",
      "stageDisplay": "Grown (Baron)",
      "attribute": "Feral",
      "type": "Aquatic",
      "idleFrames": 13,
      "walkFrames": 13,
      "nativeWidth": 110,
      "nativeHeight": 74,
      "stillOnly": false,
      "framesDir": "frames-up-all/muban",
      "atlas": "atlases-up-all/muban.png"
    },
    "embor": {
      "id": "embor",
      "name": "Embor",
      "stage": "Baron",
      "stageDisplay": "Grown (Baron)",
      "attribute": "Feral",
      "type": "Mollusk",
      "idleFrames": 19,
      "walkFrames": 16,
      "nativeWidth": 81,
      "nativeHeight": 63,
      "stillOnly": false,
      "framesDir": "frames-up-all/embor",
      "atlas": "atlases-up-all/embor.png"
    },
    "puman": {
      "id": "puman",
      "name": "Puman",
      "stage": "Baron",
      "stageDisplay": "Grown (Baron)",
      "attribute": "Feral",
      "type": "Puppet",
      "idleFrames": 10,
      "walkFrames": 6,
      "nativeWidth": 61,
      "nativeHeight": 65,
      "stillOnly": false,
      "framesDir": "frames-up-all/puman",
      "atlas": "atlases-up-all/puman.png"
    },
    "pumol": {
      "id": "pumol",
      "name": "Pumol",
      "stage": "Baron",
      "stageDisplay": "Grown (Baron)",
      "attribute": "Plague",
      "type": "Puppet",
      "idleFrames": 15,
      "walkFrames": 10,
      "nativeWidth": 60,
      "nativeHeight": 68,
      "stillOnly": false,
      "framesDir": "frames-up-all/pumol",
      "atlas": "atlases-up-all/pumol.png"
    },
    "fluman": {
      "id": "fluman",
      "name": "Fluman",
      "stage": "Baron",
      "stageDisplay": "Grown (Baron)",
      "attribute": "Plague",
      "type": "Undead",
      "idleFrames": 13,
      "walkFrames": 10,
      "nativeWidth": 86,
      "nativeHeight": 62,
      "stillOnly": false,
      "framesDir": "frames-up-all/fluman",
      "atlas": "atlases-up-all/fluman.png"
    },
    "luman": {
      "id": "luman",
      "name": "Luman",
      "stage": "Baron",
      "stageDisplay": "Grown (Baron)",
      "attribute": "Feral",
      "type": "Mutant",
      "idleFrames": 16,
      "walkFrames": 13,
      "nativeWidth": 68,
      "nativeHeight": 61,
      "stillOnly": false,
      "framesDir": "frames-up-all/luman",
      "atlas": "atlases-up-all/luman.png"
    },
    "gelan": {
      "id": "gelan",
      "name": "Gelan",
      "stage": "Baron",
      "stageDisplay": "Grown (Baron)",
      "attribute": "Free",
      "type": "Insectoid",
      "idleFrames": 16,
      "walkFrames": 9,
      "nativeWidth": 67,
      "nativeHeight": 63,
      "stillOnly": false,
      "framesDir": "frames-up-all/gelan",
      "atlas": "atlases-up-all/gelan.png"
    },
    "bolban": {
      "id": "bolban",
      "name": "Bolban",
      "stage": "Baron",
      "stageDisplay": "Grown (Baron)",
      "attribute": "Feral",
      "type": "Vegetation",
      "idleFrames": 13,
      "walkFrames": 10,
      "nativeWidth": 67,
      "nativeHeight": 69,
      "stillOnly": false,
      "framesDir": "frames-up-all/bolban",
      "atlas": "atlases-up-all/bolban.png"
    },
    "whiman": {
      "id": "whiman",
      "name": "Whiman",
      "stage": "Baron",
      "stageDisplay": "Grown (Baron)",
      "attribute": "Feral",
      "type": "Cyborg",
      "idleFrames": 19,
      "walkFrames": 16,
      "nativeWidth": 75,
      "nativeHeight": 57,
      "stillOnly": false,
      "framesDir": "frames-up-all/whiman",
      "atlas": "atlases-up-all/whiman.png"
    },
    "lumol": {
      "id": "lumol",
      "name": "Lumol",
      "stage": "Baron",
      "stageDisplay": "Grown (Baron)",
      "attribute": "Feral",
      "type": "Warden",
      "idleFrames": 13,
      "walkFrames": 13,
      "nativeWidth": 69,
      "nativeHeight": 70,
      "stillOnly": false,
      "framesDir": "frames-up-all/lumol",
      "atlas": "atlases-up-all/lumol.png"
    },
    "ziman": {
      "id": "ziman",
      "name": "Ziman",
      "stage": "Baron",
      "stageDisplay": "Grown (Baron)",
      "attribute": "Pure",
      "type": "Aquatic",
      "idleFrames": 13,
      "walkFrames": 13,
      "nativeWidth": 73,
      "nativeHeight": 62,
      "stillOnly": false,
      "framesDir": "frames-up-all/ziman",
      "atlas": "atlases-up-all/ziman.png"
    },
    "marbum": {
      "id": "marbum",
      "name": "Marbum",
      "stage": "Baron",
      "stageDisplay": "Grown (Baron)",
      "attribute": "Feral",
      "type": "Vegetation",
      "idleFrames": 17,
      "walkFrames": 13,
      "nativeWidth": 62,
      "nativeHeight": 62,
      "stillOnly": false,
      "framesDir": "frames-up-all/marbum",
      "atlas": "atlases-up-all/marbum.png"
    },
    "embum": {
      "id": "embum",
      "name": "Embum",
      "stage": "Baron",
      "stageDisplay": "Grown (Baron)",
      "attribute": "Pure",
      "type": "Reptile",
      "idleFrames": 19,
      "walkFrames": 13,
      "nativeWidth": 102,
      "nativeHeight": 71,
      "stillOnly": false,
      "framesDir": "frames-up-all/embum",
      "atlas": "atlases-up-all/embum.png"
    },
    "blimol": {
      "id": "blimol",
      "name": "Blimol",
      "stage": "Baron",
      "stageDisplay": "Grown (Baron)",
      "attribute": "Feral",
      "type": "Undead",
      "idleFrames": 13,
      "walkFrames": 10,
      "nativeWidth": 68,
      "nativeHeight": 63,
      "stillOnly": false,
      "framesDir": "frames-up-all/blimol",
      "atlas": "atlases-up-all/blimol.png"
    },
    "pomor": {
      "id": "pomor",
      "name": "Pomor",
      "stage": "Baron",
      "stageDisplay": "Grown (Baron)",
      "attribute": "Plague",
      "type": "Dinosaur",
      "idleFrames": 13,
      "walkFrames": 10,
      "nativeWidth": 72,
      "nativeHeight": 62,
      "stillOnly": false,
      "framesDir": "frames-up-all/pomor",
      "atlas": "atlases-up-all/pomor.png"
    },
    "morbor": {
      "id": "morbor",
      "name": "Morbor",
      "stage": "Baron",
      "stageDisplay": "Grown (Baron)",
      "attribute": "Feral",
      "type": "Dinosaur",
      "idleFrames": 13,
      "walkFrames": 13,
      "nativeWidth": 57,
      "nativeHeight": 62,
      "stillOnly": false,
      "framesDir": "frames-up-all/morbor",
      "atlas": "atlases-up-all/morbor.png"
    },
    "melum": {
      "id": "melum",
      "name": "Melum",
      "stage": "Baron",
      "stageDisplay": "Grown (Baron)",
      "attribute": "Pure",
      "type": "Mythical Beast",
      "idleFrames": 13,
      "walkFrames": 10,
      "nativeWidth": 70,
      "nativeHeight": 71,
      "stillOnly": false,
      "framesDir": "frames-up-all/melum",
      "atlas": "atlases-up-all/melum.png"
    },
    "mubol": {
      "id": "mubol",
      "name": "Mubol",
      "stage": "Baron",
      "stageDisplay": "Grown (Baron)",
      "attribute": "Plague",
      "type": "Little Devil",
      "idleFrames": 32,
      "walkFrames": 13,
      "nativeWidth": 80,
      "nativeHeight": 71,
      "stillOnly": false,
      "framesDir": "frames-up-all/mubol",
      "atlas": "atlases-up-all/mubol.png"
    },
    "plubum": {
      "id": "plubum",
      "name": "Plubum",
      "stage": "Baron",
      "stageDisplay": "Grown (Baron)",
      "attribute": "Plague",
      "type": "Vegetation",
      "idleFrames": 16,
      "walkFrames": 13,
      "nativeWidth": 85,
      "nativeHeight": 64,
      "stillOnly": false,
      "framesDir": "frames-up-all/plubum",
      "atlas": "atlases-up-all/plubum.png"
    },
    "marban": {
      "id": "marban",
      "name": "Marban",
      "stage": "Baron",
      "stageDisplay": "Grown (Baron)",
      "attribute": "Pure",
      "type": "Vegetation",
      "idleFrames": 13,
      "walkFrames": 10,
      "nativeWidth": 57,
      "nativeHeight": 66,
      "stillOnly": false,
      "framesDir": "frames-up-all/marban",
      "atlas": "atlases-up-all/marban.png"
    },
    "belol": {
      "id": "belol",
      "name": "Belol",
      "stage": "Baron",
      "stageDisplay": "Grown (Baron)",
      "attribute": "Feral",
      "type": "Mysterious Beast",
      "idleFrames": 13,
      "walkFrames": 9,
      "nativeWidth": 74,
      "nativeHeight": 74,
      "stillOnly": false,
      "framesDir": "frames-up-all/belol",
      "atlas": "atlases-up-all/belol.png"
    },
    "flumol": {
      "id": "flumol",
      "name": "Flumol",
      "stage": "Baron",
      "stageDisplay": "Grown (Baron)",
      "attribute": "Pure",
      "type": "Weapon",
      "idleFrames": 10,
      "walkFrames": 6,
      "nativeWidth": 74,
      "nativeHeight": 71,
      "stillOnly": false,
      "framesDir": "frames-up-all/flumol",
      "atlas": "atlases-up-all/flumol.png"
    },
    "phemorus": {
      "id": "phemorus",
      "name": "Phemorus",
      "stage": "Emperor",
      "stageDisplay": "King (Emperor)",
      "attribute": "Unknown",
      "type": "Unidentified",
      "idleFrames": 21,
      "walkFrames": 16,
      "nativeWidth": 147,
      "nativeHeight": 135,
      "stillOnly": false,
      "framesDir": "frames-up-all/phemorus",
      "atlas": "atlases-up-all/phemorus.png"
    },
    "melorus": {
      "id": "melorus",
      "name": "Melorus",
      "stage": "Emperor",
      "stageDisplay": "King (Emperor)",
      "attribute": "Pure",
      "type": "Holy Beast",
      "idleFrames": 13,
      "walkFrames": 13,
      "nativeWidth": 101,
      "nativeHeight": 118,
      "stillOnly": false,
      "framesDir": "frames-up-all/melorus",
      "atlas": "atlases-up-all/melorus.png"
    },
    "pumorus": {
      "id": "pumorus",
      "name": "Pumorus",
      "stage": "Emperor",
      "stageDisplay": "King (Emperor)",
      "attribute": "Feral",
      "type": "Mutation",
      "idleFrames": 19,
      "walkFrames": 17,
      "nativeWidth": 118,
      "nativeHeight": 110,
      "stillOnly": false,
      "framesDir": "frames-up-all/pumorus",
      "atlas": "atlases-up-all/pumorus.png"
    },
    "pluborus": {
      "id": "pluborus",
      "name": "Pluborus",
      "stage": "Emperor",
      "stageDisplay": "King (Emperor)",
      "attribute": "Plague",
      "type": "Dragon Man",
      "idleFrames": 13,
      "walkFrames": 13,
      "nativeWidth": 85,
      "nativeHeight": 92,
      "stillOnly": false,
      "framesDir": "frames-up-all/pluborus",
      "atlas": "atlases-up-all/pluborus.png"
    },
    "lumorus": {
      "id": "lumorus",
      "name": "Lumorus",
      "stage": "Emperor",
      "stageDisplay": "King (Emperor)",
      "attribute": "Feral",
      "type": "Warden",
      "idleFrames": 13,
      "walkFrames": 10,
      "nativeWidth": 147,
      "nativeHeight": 111,
      "stillOnly": false,
      "framesDir": "frames-up-all/lumorus",
      "atlas": "atlases-up-all/lumorus.png"
    },
    "muborus": {
      "id": "muborus",
      "name": "Muborus",
      "stage": "Emperor",
      "stageDisplay": "King (Emperor)",
      "attribute": "Unknown",
      "type": "Unidentified",
      "idleFrames": 23,
      "walkFrames": 19,
      "nativeWidth": 144,
      "nativeHeight": 99,
      "stillOnly": false,
      "framesDir": "frames-up-all/muborus",
      "atlas": "atlases-up-all/muborus.png"
    },
    "pumomar": {
      "id": "pumomar",
      "name": "Pumomar",
      "stage": "Emperor",
      "stageDisplay": "King (Emperor)",
      "attribute": "Feral",
      "type": "God Man",
      "idleFrames": 16,
      "walkFrames": 13,
      "nativeWidth": 74,
      "nativeHeight": 87,
      "stillOnly": false,
      "framesDir": "frames-up-all/pumomar",
      "atlas": "atlases-up-all/pumomar.png"
    },
    "flumorus": {
      "id": "flumorus",
      "name": "Flumorus",
      "stage": "Emperor",
      "stageDisplay": "King (Emperor)",
      "attribute": "Pure",
      "type": "Holy Sword",
      "idleFrames": 14,
      "walkFrames": 13,
      "nativeWidth": 93,
      "nativeHeight": 142,
      "stillOnly": false,
      "framesDir": "frames-up-all/flumorus",
      "atlas": "atlases-up-all/flumorus.png"
    },
    "pomorus": {
      "id": "pomorus",
      "name": "Pomorus",
      "stage": "Emperor",
      "stageDisplay": "King (Emperor)",
      "attribute": "Plague",
      "type": "Holy Knight",
      "idleFrames": 19,
      "walkFrames": 17,
      "nativeWidth": 109,
      "nativeHeight": 92,
      "stillOnly": false,
      "framesDir": "frames-up-all/pomorus",
      "atlas": "atlases-up-all/pomorus.png"
    },
    "blimorus": {
      "id": "blimorus",
      "name": "Blimorus",
      "stage": "Emperor",
      "stageDisplay": "King (Emperor)",
      "attribute": "Pure",
      "type": "Machine",
      "idleFrames": 13,
      "walkFrames": 13,
      "nativeWidth": 126,
      "nativeHeight": 114,
      "stillOnly": false,
      "framesDir": "frames-up-all/blimorus",
      "atlas": "atlases-up-all/blimorus.png"
    },
    "bolborus": {
      "id": "bolborus",
      "name": "Bolborus",
      "stage": "Emperor",
      "stageDisplay": "King (Emperor)",
      "attribute": "Pure",
      "type": "Insectoid",
      "idleFrames": 19,
      "walkFrames": 26,
      "nativeWidth": 103,
      "nativeHeight": 108,
      "stillOnly": false,
      "framesDir": "frames-up-all/bolborus",
      "atlas": "atlases-up-all/bolborus.png"
    },
    "blimomar": {
      "id": "blimomar",
      "name": "Blimomar",
      "stage": "Emperor",
      "stageDisplay": "King (Emperor)",
      "attribute": "Pure",
      "type": "Cyborg",
      "idleFrames": 13,
      "walkFrames": 13,
      "nativeWidth": 80,
      "nativeHeight": 95,
      "stillOnly": false,
      "framesDir": "frames-up-all/blimomar",
      "atlas": "atlases-up-all/blimomar.png"
    },
    "marborus": {
      "id": "marborus",
      "name": "Marborus",
      "stage": "Emperor",
      "stageDisplay": "King (Emperor)",
      "attribute": "Plague",
      "type": "Vegetation",
      "idleFrames": 13,
      "walkFrames": 10,
      "nativeWidth": 133,
      "nativeHeight": 112,
      "stillOnly": false,
      "framesDir": "frames-up-all/marborus",
      "atlas": "atlases-up-all/marborus.png"
    },
    "gelorus": {
      "id": "gelorus",
      "name": "Gelorus",
      "stage": "Emperor",
      "stageDisplay": "King (Emperor)",
      "attribute": "Free",
      "type": "Ancient Dragon",
      "idleFrames": 19,
      "walkFrames": 13,
      "nativeWidth": 151,
      "nativeHeight": 120,
      "stillOnly": false,
      "framesDir": "frames-up-all/gelorus",
      "atlas": "atlases-up-all/gelorus.png"
    },
    "oldglop": {
      "id": "oldglop",
      "name": "Old Glop",
      "stage": "Emperor",
      "stageDisplay": "King (Emperor)",
      "attribute": "Pure",
      "type": "Ancient",
      "idleFrames": 1,
      "walkFrames": 1,
      "nativeWidth": 65,
      "nativeHeight": 69,
      "stillOnly": true,
      "framesDir": "frames-up-all/oldglop",
      "atlas": "atlases-up-all/oldglop.png"
    },
    "brimorus": {
      "id": "brimorus",
      "name": "Brimorus",
      "stage": "Emperor",
      "stageDisplay": "King (Emperor)",
      "attribute": "Plague",
      "type": "Machine",
      "idleFrames": 13,
      "walkFrames": 13,
      "nativeWidth": 86,
      "nativeHeight": 104,
      "stillOnly": false,
      "framesDir": "frames-up-all/brimorus",
      "atlas": "atlases-up-all/brimorus.png"
    },
    "bolbomar": {
      "id": "bolbomar",
      "name": "Bolbomar",
      "stage": "Emperor",
      "stageDisplay": "King (Emperor)",
      "attribute": "Pure",
      "type": "Holy Dragon",
      "idleFrames": 19,
      "walkFrames": 17,
      "nativeWidth": 113,
      "nativeHeight": 108,
      "stillOnly": false,
      "framesDir": "frames-up-all/bolbomar",
      "atlas": "atlases-up-all/bolbomar.png"
    },
    "belorus": {
      "id": "belorus",
      "name": "Belorus",
      "stage": "Emperor",
      "stageDisplay": "King (Emperor)",
      "attribute": "Plague",
      "type": "Demon Lord",
      "idleFrames": 26,
      "walkFrames": 13,
      "nativeWidth": 129,
      "nativeHeight": 118,
      "stillOnly": false,
      "framesDir": "frames-up-all/belorus",
      "atlas": "atlases-up-all/belorus.png"
    },
    "lulorus": {
      "id": "lulorus",
      "name": "Lulorus",
      "stage": "Emperor",
      "stageDisplay": "King (Emperor)",
      "attribute": "Pure",
      "type": "Machine",
      "idleFrames": 13,
      "walkFrames": 13,
      "nativeWidth": 110,
      "nativeHeight": 117,
      "stillOnly": false,
      "framesDir": "frames-up-all/lulorus",
      "atlas": "atlases-up-all/lulorus.png"
    },
    "nimborus": {
      "id": "nimborus",
      "name": "Nimborus",
      "stage": "Emperor",
      "stageDisplay": "King (Emperor)",
      "attribute": "Feral",
      "type": "Cyborg",
      "idleFrames": 13,
      "walkFrames": 9,
      "nativeWidth": 113,
      "nativeHeight": 80,
      "stillOnly": false,
      "framesDir": "frames-up-all/nimborus",
      "atlas": "atlases-up-all/nimborus.png"
    },
    "emborus": {
      "id": "emborus",
      "name": "Emborus",
      "stage": "Emperor",
      "stageDisplay": "King (Emperor)",
      "attribute": "Feral",
      "type": "Cyborg",
      "idleFrames": 26,
      "walkFrames": 13,
      "nativeWidth": 159,
      "nativeHeight": 140,
      "stillOnly": false,
      "framesDir": "frames-up-all/emborus",
      "atlas": "atlases-up-all/emborus.png"
    },
    "brimomar": {
      "id": "brimomar",
      "name": "Brimomar",
      "stage": "Emperor",
      "stageDisplay": "King (Emperor)",
      "attribute": "Plague",
      "type": "God Man",
      "idleFrames": 13,
      "walkFrames": 11,
      "nativeWidth": 62,
      "nativeHeight": 73,
      "stillOnly": false,
      "framesDir": "frames-up-all/brimomar",
      "atlas": "atlases-up-all/brimomar.png"
    },
    "lomborus": {
      "id": "lomborus",
      "name": "Lomborus",
      "stage": "Emperor",
      "stageDisplay": "King (Emperor)",
      "attribute": "Pure",
      "type": "Holy Beast",
      "idleFrames": 20,
      "walkFrames": 17,
      "nativeWidth": 126,
      "nativeHeight": 120,
      "stillOnly": false,
      "framesDir": "frames-up-all/lomborus",
      "atlas": "atlases-up-all/lomborus.png"
    },
    "belomar": {
      "id": "belomar",
      "name": "Belomar",
      "stage": "Emperor",
      "stageDisplay": "King (Emperor)",
      "attribute": "Plague",
      "type": "Wizard",
      "idleFrames": 17,
      "walkFrames": 10,
      "nativeWidth": 94,
      "nativeHeight": 99,
      "stillOnly": false,
      "framesDir": "frames-up-all/belomar",
      "atlas": "atlases-up-all/belomar.png"
    },
    "zumborus": {
      "id": "zumborus",
      "name": "Zumborus",
      "stage": "Emperor",
      "stageDisplay": "King (Emperor)",
      "attribute": "Plague",
      "type": "Puppet",
      "idleFrames": 22,
      "walkFrames": 13,
      "nativeWidth": 113,
      "nativeHeight": 90,
      "stillOnly": false,
      "framesDir": "frames-up-all/zumborus",
      "atlas": "atlases-up-all/zumborus.png"
    },
    "embomar": {
      "id": "embomar",
      "name": "Embomar",
      "stage": "Emperor",
      "stageDisplay": "King (Emperor)",
      "attribute": "Feral",
      "type": "Pixie",
      "idleFrames": 17,
      "walkFrames": 10,
      "nativeWidth": 90,
      "nativeHeight": 86,
      "stillOnly": false,
      "framesDir": "frames-up-all/embomar",
      "atlas": "atlases-up-all/embomar.png"
    },
    "shilorus": {
      "id": "shilorus",
      "name": "Shilorus",
      "stage": "Emperor",
      "stageDisplay": "King (Emperor)",
      "attribute": "Feral",
      "type": "Deity",
      "idleFrames": 16,
      "walkFrames": 9,
      "nativeWidth": 71,
      "nativeHeight": 91,
      "stillOnly": false,
      "framesDir": "frames-up-all/shilorus",
      "atlas": "atlases-up-all/shilorus.png"
    },
    "melomar": {
      "id": "melomar",
      "name": "Melomar",
      "stage": "Emperor",
      "stageDisplay": "King (Emperor)",
      "attribute": "Pure",
      "type": "Seraph",
      "idleFrames": 16,
      "walkFrames": 13,
      "nativeWidth": 84,
      "nativeHeight": 127,
      "stillOnly": false,
      "framesDir": "frames-up-all/melomar",
      "atlas": "atlases-up-all/melomar.png"
    },
    "lumomar": {
      "id": "lumomar",
      "name": "Lumomar",
      "stage": "Emperor",
      "stageDisplay": "King (Emperor)",
      "attribute": "Pure",
      "type": "Ice-Snow",
      "idleFrames": 20,
      "walkFrames": 13,
      "nativeWidth": 127,
      "nativeHeight": 109,
      "stillOnly": false,
      "framesDir": "frames-up-all/lumomar",
      "atlas": "atlases-up-all/lumomar.png"
    },
    "halmomar": {
      "id": "halmomar",
      "name": "Halmomar",
      "stage": "Emperor",
      "stageDisplay": "King (Emperor)",
      "attribute": "Pure",
      "type": "Great Angel",
      "idleFrames": 16,
      "walkFrames": 13,
      "nativeWidth": 108,
      "nativeHeight": 111,
      "stillOnly": false,
      "framesDir": "frames-up-all/halmomar",
      "atlas": "atlases-up-all/halmomar.png"
    },
    "porborus": {
      "id": "porborus",
      "name": "Porborus",
      "stage": "Emperor",
      "stageDisplay": "King (Emperor)",
      "attribute": "Free",
      "type": "Warrior",
      "idleFrames": 19,
      "walkFrames": 17,
      "nativeWidth": 111,
      "nativeHeight": 107,
      "stillOnly": false,
      "framesDir": "frames-up-all/porborus",
      "atlas": "atlases-up-all/porborus.png"
    },
    "zimorus": {
      "id": "zimorus",
      "name": "Zimorus",
      "stage": "Emperor",
      "stageDisplay": "King (Emperor)",
      "attribute": "Free",
      "type": "Beast Man",
      "idleFrames": 23,
      "walkFrames": 17,
      "nativeWidth": 122,
      "nativeHeight": 139,
      "stillOnly": false,
      "framesDir": "frames-up-all/zimorus",
      "atlas": "atlases-up-all/zimorus.png"
    },
    "plubomar": {
      "id": "plubomar",
      "name": "Plubomar",
      "stage": "Emperor",
      "stageDisplay": "King (Emperor)",
      "attribute": "Pure",
      "type": "Dragon Man",
      "idleFrames": 13,
      "walkFrames": 13,
      "nativeWidth": 85,
      "nativeHeight": 92,
      "stillOnly": false,
      "framesDir": "frames-up-all/plubomar",
      "atlas": "atlases-up-all/plubomar.png"
    },
    "mubogon": {
      "id": "mubogon",
      "name": "Mubogon",
      "stage": "Emperor+",
      "stageDisplay": "King (Emperor+)",
      "attribute": "Unknown",
      "type": "Unidentified",
      "idleFrames": 16,
      "walkFrames": 26,
      "nativeWidth": 181,
      "nativeHeight": 135,
      "stillOnly": false,
      "framesDir": "frames-up-all/mubogon",
      "atlas": "atlases-up-all/mubogon.png"
    },
    "gelogon": {
      "id": "gelogon",
      "name": "Gelogon",
      "stage": "Emperor+",
      "stageDisplay": "King (Emperor+)",
      "attribute": "Free",
      "type": "Ancient Dragon Man",
      "idleFrames": 13,
      "walkFrames": 26,
      "nativeWidth": 147,
      "nativeHeight": 121,
      "stillOnly": false,
      "framesDir": "frames-up-all/gelogon",
      "atlas": "atlases-up-all/gelogon.png"
    },
    "plub": {
      "id": "plub",
      "name": "Plub",
      "stage": "Knight",
      "stageDisplay": "Young (Knight)",
      "attribute": "Pure",
      "type": "Reptile",
      "idleFrames": 13,
      "walkFrames": 13,
      "nativeWidth": 66,
      "nativeHeight": 56,
      "stillOnly": false,
      "framesDir": "frames-up-all/plub",
      "atlas": "atlases-up-all/plub.png"
    },
    "emb": {
      "id": "emb",
      "name": "Emb",
      "stage": "Knight",
      "stageDisplay": "Young (Knight)",
      "attribute": "Free",
      "type": "Mammal",
      "idleFrames": 13,
      "walkFrames": 9,
      "nativeWidth": 62,
      "nativeHeight": 47,
      "stillOnly": false,
      "framesDir": "frames-up-all/emb",
      "atlas": "atlases-up-all/emb.png"
    },
    "bolb": {
      "id": "bolb",
      "name": "Bolb",
      "stage": "Knight",
      "stageDisplay": "Young (Knight)",
      "attribute": "Pure",
      "type": "Young Bird",
      "idleFrames": 16,
      "walkFrames": 10,
      "nativeWidth": 46,
      "nativeHeight": 57,
      "stillOnly": false,
      "framesDir": "frames-up-all/bolb",
      "atlas": "atlases-up-all/bolb.png"
    },
    "pluba": {
      "id": "pluba",
      "name": "Pluba",
      "stage": "Knight",
      "stageDisplay": "Young (Knight)",
      "attribute": "Feral",
      "type": "Fire",
      "idleFrames": 19,
      "walkFrames": 17,
      "nativeWidth": 53,
      "nativeHeight": 70,
      "stillOnly": false,
      "framesDir": "frames-up-all/pluba",
      "atlas": "atlases-up-all/pluba.png"
    },
    "volm": {
      "id": "volm",
      "name": "Volm",
      "stage": "Knight",
      "stageDisplay": "Young (Knight)",
      "attribute": "Plague",
      "type": "Mammal",
      "idleFrames": 11,
      "walkFrames": 19,
      "nativeWidth": 68,
      "nativeHeight": 67,
      "stillOnly": false,
      "framesDir": "frames-up-all/volm",
      "atlas": "atlases-up-all/volm.png"
    },
    "zim": {
      "id": "zim",
      "name": "Zim",
      "stage": "Knight",
      "stageDisplay": "Young (Knight)",
      "attribute": "Feral",
      "type": "Crustacean",
      "idleFrames": 16,
      "walkFrames": 13,
      "nativeWidth": 65,
      "nativeHeight": 47,
      "stillOnly": false,
      "framesDir": "frames-up-all/zim",
      "atlas": "atlases-up-all/zim.png"
    },
    "bel": {
      "id": "bel",
      "name": "Bel",
      "stage": "Knight",
      "stageDisplay": "Young (Knight)",
      "attribute": "Plague",
      "type": "Little Devil",
      "idleFrames": 19,
      "walkFrames": 13,
      "nativeWidth": 77,
      "nativeHeight": 61,
      "stillOnly": false,
      "framesDir": "frames-up-all/bel",
      "atlas": "atlases-up-all/bel.png"
    },
    "mub": {
      "id": "mub",
      "name": "Mub",
      "stage": "Knight",
      "stageDisplay": "Young (Knight)",
      "attribute": "Plague",
      "type": "Undead",
      "idleFrames": 13,
      "walkFrames": 13,
      "nativeWidth": 58,
      "nativeHeight": 58,
      "stillOnly": false,
      "framesDir": "frames-up-all/mub",
      "atlas": "atlases-up-all/mub.png"
    },
    "blim": {
      "id": "blim",
      "name": "Blim",
      "stage": "Knight",
      "stageDisplay": "Young (Knight)",
      "attribute": "Plague",
      "type": "Cyborg",
      "idleFrames": 13,
      "walkFrames": 10,
      "nativeWidth": 61,
      "nativeHeight": 64,
      "stillOnly": false,
      "framesDir": "frames-up-all/blim",
      "atlas": "atlases-up-all/blim.png"
    },
    "nimb": {
      "id": "nimb",
      "name": "Nimb",
      "stage": "Knight",
      "stageDisplay": "Young (Knight)",
      "attribute": "Feral",
      "type": "Reptile",
      "idleFrames": 13,
      "walkFrames": 13,
      "nativeWidth": 63,
      "nativeHeight": 59,
      "stillOnly": false,
      "framesDir": "frames-up-all/nimb",
      "atlas": "atlases-up-all/nimb.png"
    },
    "brim": {
      "id": "brim",
      "name": "Brim",
      "stage": "Knight",
      "stageDisplay": "Young (Knight)",
      "attribute": "Plague",
      "type": "Mammal",
      "idleFrames": 19,
      "walkFrames": 19,
      "nativeWidth": 60,
      "nativeHeight": 62,
      "stillOnly": false,
      "framesDir": "frames-up-all/brim",
      "atlas": "atlases-up-all/brim.png"
    },
    "pum": {
      "id": "pum",
      "name": "Pum",
      "stage": "Knight",
      "stageDisplay": "Young (Knight)",
      "attribute": "Feral",
      "type": "Reptile",
      "idleFrames": 21,
      "walkFrames": 10,
      "nativeWidth": 69,
      "nativeHeight": 58,
      "stillOnly": false,
      "framesDir": "frames-up-all/pum",
      "atlas": "atlases-up-all/pum.png"
    },
    "bela": {
      "id": "bela",
      "name": "Bela",
      "stage": "Knight",
      "stageDisplay": "Young (Knight)",
      "attribute": "Feral",
      "type": "Ghost",
      "idleFrames": 19,
      "walkFrames": 16,
      "nativeWidth": 80,
      "nativeHeight": 83,
      "stillOnly": false,
      "framesDir": "frames-up-all/bela",
      "atlas": "atlases-up-all/bela.png"
    },
    "muba": {
      "id": "muba",
      "name": "Muba",
      "stage": "Knight",
      "stageDisplay": "Young (Knight)",
      "attribute": "Plague",
      "type": "Sea Animal",
      "idleFrames": 16,
      "walkFrames": 10,
      "nativeWidth": 73,
      "nativeHeight": 78,
      "stillOnly": false,
      "framesDir": "frames-up-all/muba",
      "atlas": "atlases-up-all/muba.png"
    },
    "zima": {
      "id": "zima",
      "name": "Zima",
      "stage": "Knight",
      "stageDisplay": "Young (Knight)",
      "attribute": "Pure",
      "type": "Sea Beast",
      "idleFrames": 16,
      "walkFrames": 9,
      "nativeWidth": 65,
      "nativeHeight": 56,
      "stillOnly": false,
      "framesDir": "frames-up-all/zima",
      "atlas": "atlases-up-all/zima.png"
    },
    "lum": {
      "id": "lum",
      "name": "Lum",
      "stage": "Knight",
      "stageDisplay": "Young (Knight)",
      "attribute": "Feral",
      "type": "Ore",
      "idleFrames": 13,
      "walkFrames": 13,
      "nativeWidth": 42,
      "nativeHeight": 60,
      "stillOnly": false,
      "framesDir": "frames-up-all/lum",
      "atlas": "atlases-up-all/lum.png"
    },
    "pom": {
      "id": "pom",
      "name": "Pom",
      "stage": "Knight",
      "stageDisplay": "Young (Knight)",
      "attribute": "Plague",
      "type": "Reptile",
      "idleFrames": 13,
      "walkFrames": 13,
      "nativeWidth": 46,
      "nativeHeight": 57,
      "stillOnly": false,
      "framesDir": "frames-up-all/pom",
      "atlas": "atlases-up-all/pom.png"
    },
    "blima": {
      "id": "blima",
      "name": "Blima",
      "stage": "Knight",
      "stageDisplay": "Young (Knight)",
      "attribute": "Plague",
      "type": "Machine",
      "idleFrames": 34,
      "walkFrames": 26,
      "nativeWidth": 70,
      "nativeHeight": 66,
      "stillOnly": false,
      "framesDir": "frames-up-all/blima",
      "atlas": "atlases-up-all/blima.png"
    },
    "porb": {
      "id": "porb",
      "name": "Porb",
      "stage": "Knight",
      "stageDisplay": "Young (Knight)",
      "attribute": "Free",
      "type": "Bird",
      "idleFrames": 13,
      "walkFrames": 13,
      "nativeWidth": 58,
      "nativeHeight": 63,
      "stillOnly": false,
      "framesDir": "frames-up-all/porb",
      "atlas": "atlases-up-all/porb.png"
    },
    "mubus": {
      "id": "mubus",
      "name": "Mubus",
      "stage": "Knight",
      "stageDisplay": "Young (Knight)",
      "attribute": "Unknown",
      "type": "Unidentified",
      "idleFrames": 19,
      "walkFrames": 13,
      "nativeWidth": 62,
      "nativeHeight": 70,
      "stillOnly": false,
      "framesDir": "frames-up-all/mubus",
      "atlas": "atlases-up-all/mubus.png"
    },
    "gell": {
      "id": "gell",
      "name": "Gell",
      "stage": "Knight",
      "stageDisplay": "Young (Knight)",
      "attribute": "Plague",
      "type": "Insectoid",
      "idleFrames": 13,
      "walkFrames": 10,
      "nativeWidth": 69,
      "nativeHeight": 74,
      "stillOnly": false,
      "framesDir": "frames-up-all/gell",
      "atlas": "atlases-up-all/gell.png"
    },
    "whim": {
      "id": "whim",
      "name": "Whim",
      "stage": "Knight",
      "stageDisplay": "Young (Knight)",
      "attribute": "Feral",
      "type": "Machine",
      "idleFrames": 19,
      "walkFrames": 19,
      "nativeWidth": 57,
      "nativeHeight": 63,
      "stillOnly": false,
      "framesDir": "frames-up-all/whim",
      "atlas": "atlases-up-all/whim.png"
    },
    "bolba": {
      "id": "bolba",
      "name": "Bolba",
      "stage": "Knight",
      "stageDisplay": "Young (Knight)",
      "attribute": "Feral",
      "type": "Vegetation",
      "idleFrames": 15,
      "walkFrames": 10,
      "nativeWidth": 44,
      "nativeHeight": 63,
      "stillOnly": false,
      "framesDir": "frames-up-all/bolba",
      "atlas": "atlases-up-all/bolba.png"
    },
    "luma": {
      "id": "luma",
      "name": "Luma",
      "stage": "Knight",
      "stageDisplay": "Young (Knight)",
      "attribute": "Feral",
      "type": "Warden",
      "idleFrames": 13,
      "walkFrames": 13,
      "nativeWidth": 62,
      "nativeHeight": 55,
      "stillOnly": false,
      "framesDir": "frames-up-all/luma",
      "atlas": "atlases-up-all/luma.png"
    },
    "bolber": {
      "id": "bolber",
      "name": "Bolber",
      "stage": "Knight",
      "stageDisplay": "Young (Knight)",
      "attribute": "Plague",
      "type": "Vegetation",
      "idleFrames": 13,
      "walkFrames": 10,
      "nativeWidth": 49,
      "nativeHeight": 57,
      "stillOnly": false,
      "framesDir": "frames-up-all/bolber",
      "atlas": "atlases-up-all/bolber.png"
    },
    "zimus": {
      "id": "zimus",
      "name": "Zimus",
      "stage": "Knight",
      "stageDisplay": "Young (Knight)",
      "attribute": "Plague",
      "type": "Amphibian",
      "idleFrames": 21,
      "walkFrames": 12,
      "nativeWidth": 71,
      "nativeHeight": 47,
      "stillOnly": false,
      "framesDir": "frames-up-all/zimus",
      "atlas": "atlases-up-all/zimus.png"
    },
    "marb": {
      "id": "marb",
      "name": "Marb",
      "stage": "Knight",
      "stageDisplay": "Young (Knight)",
      "attribute": "Feral",
      "type": "Vegetation",
      "idleFrames": 17,
      "walkFrames": 10,
      "nativeWidth": 47,
      "nativeHeight": 58,
      "stillOnly": false,
      "framesDir": "frames-up-all/marb",
      "atlas": "atlases-up-all/marb.png"
    },
    "mell": {
      "id": "mell",
      "name": "Mell",
      "stage": "Knight",
      "stageDisplay": "Young (Knight)",
      "attribute": "Feral",
      "type": "Mammal",
      "idleFrames": 13,
      "walkFrames": 13,
      "nativeWidth": 60,
      "nativeHeight": 64,
      "stillOnly": false,
      "framesDir": "frames-up-all/mell",
      "atlas": "atlases-up-all/mell.png"
    },
    "halm": {
      "id": "halm",
      "name": "Halm",
      "stage": "Knight",
      "stageDisplay": "Young (Knight)",
      "attribute": "Pure",
      "type": "Puppet",
      "idleFrames": 17,
      "walkFrames": 13,
      "nativeWidth": 57,
      "nativeHeight": 59,
      "stillOnly": false,
      "framesDir": "frames-up-all/halm",
      "atlas": "atlases-up-all/halm.png"
    },
    "belus": {
      "id": "belus",
      "name": "Belus",
      "stage": "Knight",
      "stageDisplay": "Young (Knight)",
      "attribute": "Feral",
      "type": "Beast Man",
      "idleFrames": 13,
      "walkFrames": 10,
      "nativeWidth": 83,
      "nativeHeight": 86,
      "stillOnly": false,
      "framesDir": "frames-up-all/belus",
      "atlas": "atlases-up-all/belus.png"
    },
    "puma": {
      "id": "puma",
      "name": "Puma",
      "stage": "Knight",
      "stageDisplay": "Young (Knight)",
      "attribute": "Pure",
      "type": "Mammal",
      "idleFrames": 16,
      "walkFrames": 13,
      "nativeWidth": 59,
      "nativeHeight": 58,
      "stillOnly": false,
      "framesDir": "frames-up-all/puma",
      "atlas": "atlases-up-all/puma.png"
    },
    "zimer": {
      "id": "zimer",
      "name": "Zimer",
      "stage": "Knight",
      "stageDisplay": "Young (Knight)",
      "attribute": "Feral",
      "type": "Mollusk",
      "idleFrames": 16,
      "walkFrames": 13,
      "nativeWidth": 68,
      "nativeHeight": 49,
      "stillOnly": false,
      "framesDir": "frames-up-all/zimer",
      "atlas": "atlases-up-all/zimer.png"
    },
    "brima": {
      "id": "brima",
      "name": "Brima",
      "stage": "Knight",
      "stageDisplay": "Young (Knight)",
      "attribute": "Feral",
      "type": "Small Dragon",
      "idleFrames": 19,
      "walkFrames": 9,
      "nativeWidth": 67,
      "nativeHeight": 59,
      "stillOnly": false,
      "framesDir": "frames-up-all/brima",
      "atlas": "atlases-up-all/brima.png"
    },
    "flum": {
      "id": "flum",
      "name": "Flum",
      "stage": "Knight",
      "stageDisplay": "Young (Knight)",
      "attribute": "Pure",
      "type": "Machine",
      "idleFrames": 34,
      "walkFrames": 26,
      "nativeWidth": 70,
      "nativeHeight": 67,
      "stillOnly": false,
      "framesDir": "frames-up-all/flum",
      "atlas": "atlases-up-all/flum.png"
    },
    "zimo": {
      "id": "zimo",
      "name": "Zimo",
      "stage": "Knight",
      "stageDisplay": "Young (Knight)",
      "attribute": "Plague",
      "type": "Crustacean",
      "idleFrames": 16,
      "walkFrames": 13,
      "nativeWidth": 51,
      "nativeHeight": 66,
      "stillOnly": false,
      "framesDir": "frames-up-all/zimo",
      "atlas": "atlases-up-all/zimo.png"
    },
    "zumb": {
      "id": "zumb",
      "name": "Zumb",
      "stage": "Knight",
      "stageDisplay": "Young (Knight)",
      "attribute": "Pure",
      "type": "Insectoid",
      "idleFrames": 16,
      "walkFrames": 13,
      "nativeWidth": 59,
      "nativeHeight": 66,
      "stillOnly": false,
      "framesDir": "frames-up-all/zumb",
      "atlas": "atlases-up-all/zumb.png"
    },
    "lull": {
      "id": "lull",
      "name": "Lull",
      "stage": "Knight",
      "stageDisplay": "Young (Knight)",
      "attribute": "Pure",
      "type": "Beast",
      "idleFrames": 16,
      "walkFrames": 13,
      "nativeWidth": 61,
      "nativeHeight": 59,
      "stillOnly": false,
      "framesDir": "frames-up-all/lull",
      "atlas": "atlases-up-all/lull.png"
    },
    "morb": {
      "id": "morb",
      "name": "Morb",
      "stage": "Knight",
      "stageDisplay": "Young (Knight)",
      "attribute": "Free",
      "type": "Mini Dragon",
      "idleFrames": 16,
      "walkFrames": 13,
      "nativeWidth": 58,
      "nativeHeight": 60,
      "stillOnly": false,
      "framesDir": "frames-up-all/morb",
      "atlas": "atlases-up-all/morb.png"
    },
    "gela": {
      "id": "gela",
      "name": "Gela",
      "stage": "Knight",
      "stageDisplay": "Young (Knight)",
      "attribute": "Free",
      "type": "Larva",
      "idleFrames": 13,
      "walkFrames": 13,
      "nativeWidth": 56,
      "nativeHeight": 57,
      "stillOnly": false,
      "framesDir": "frames-up-all/gela",
      "atlas": "atlases-up-all/gela.png"
    },
    "fluma": {
      "id": "fluma",
      "name": "Fluma",
      "stage": "Knight",
      "stageDisplay": "Young (Knight)",
      "attribute": "Pure",
      "type": "Weapon",
      "idleFrames": 13,
      "walkFrames": 10,
      "nativeWidth": 62,
      "nativeHeight": 62,
      "stillOnly": false,
      "framesDir": "frames-up-all/fluma",
      "atlas": "atlases-up-all/fluma.png"
    },
    "meloom": {
      "id": "meloom",
      "name": "Meloom",
      "stage": "King",
      "stageDisplay": "Full (King)",
      "attribute": "Pure",
      "type": "God Man",
      "idleFrames": 13,
      "walkFrames": 13,
      "nativeWidth": 79,
      "nativeHeight": 92,
      "stillOnly": false,
      "framesDir": "frames-up-all/meloom",
      "atlas": "atlases-up-all/meloom.png"
    },
    "blimoom": {
      "id": "blimoom",
      "name": "Blimoom",
      "stage": "King",
      "stageDisplay": "Full (King)",
      "attribute": "Pure",
      "type": "Cyborg",
      "idleFrames": 16,
      "walkFrames": 11,
      "nativeWidth": 52,
      "nativeHeight": 88,
      "stillOnly": false,
      "framesDir": "frames-up-all/blimoom",
      "atlas": "atlases-up-all/blimoom.png"
    },
    "pumoom": {
      "id": "pumoom",
      "name": "Pumoom",
      "stage": "King",
      "stageDisplay": "Full (King)",
      "attribute": "Pure",
      "type": "High Angel",
      "idleFrames": 16,
      "walkFrames": 17,
      "nativeWidth": 87,
      "nativeHeight": 103,
      "stillOnly": false,
      "framesDir": "frames-up-all/pumoom",
      "atlas": "atlases-up-all/pumoom.png"
    },
    "flumoom": {
      "id": "flumoom",
      "name": "Flumoom",
      "stage": "King",
      "stageDisplay": "Full (King)",
      "attribute": "Plague",
      "type": "Fire",
      "idleFrames": 13,
      "walkFrames": 10,
      "nativeWidth": 67,
      "nativeHeight": 102,
      "stillOnly": false,
      "framesDir": "frames-up-all/flumoom",
      "atlas": "atlases-up-all/flumoom.png"
    },
    "marboom": {
      "id": "marboom",
      "name": "Marboom",
      "stage": "King",
      "stageDisplay": "Full (King)",
      "attribute": "Plague",
      "type": "Vegetation",
      "idleFrames": 19,
      "walkFrames": 16,
      "nativeWidth": 97,
      "nativeHeight": 92,
      "stillOnly": false,
      "framesDir": "frames-up-all/marboom",
      "atlas": "atlases-up-all/marboom.png"
    },
    "whimoom": {
      "id": "whimoom",
      "name": "Whimoom",
      "stage": "King",
      "stageDisplay": "Full (King)",
      "attribute": "Plague",
      "type": "Machine",
      "idleFrames": 19,
      "walkFrames": 13,
      "nativeWidth": 67,
      "nativeHeight": 50,
      "stillOnly": false,
      "framesDir": "frames-up-all/whimoom",
      "atlas": "atlases-up-all/whimoom.png"
    },
    "bolboom": {
      "id": "bolboom",
      "name": "Bolboom",
      "stage": "King",
      "stageDisplay": "Full (King)",
      "attribute": "Feral",
      "type": "Perfect",
      "idleFrames": 13,
      "walkFrames": 11,
      "nativeWidth": 56,
      "nativeHeight": 79,
      "stillOnly": false,
      "framesDir": "frames-up-all/bolboom",
      "atlas": "atlases-up-all/bolboom.png"
    },
    "geloom": {
      "id": "geloom",
      "name": "Geloom",
      "stage": "King",
      "stageDisplay": "Full (King)",
      "attribute": "Free",
      "type": "Mutant",
      "idleFrames": 16,
      "walkFrames": 13,
      "nativeWidth": 114,
      "nativeHeight": 108,
      "stillOnly": false,
      "framesDir": "frames-up-all/geloom",
      "atlas": "atlases-up-all/geloom.png"
    },
    "muboom": {
      "id": "muboom",
      "name": "Muboom",
      "stage": "King",
      "stageDisplay": "Full (King)",
      "attribute": "Feral",
      "type": "Aquatic Beast Man",
      "idleFrames": 16,
      "walkFrames": 13,
      "nativeWidth": 76,
      "nativeHeight": 67,
      "stillOnly": false,
      "framesDir": "frames-up-all/muboom",
      "atlas": "atlases-up-all/muboom.png"
    },
    "flumolm": {
      "id": "flumolm",
      "name": "Flumolm",
      "stage": "King",
      "stageDisplay": "Full (King)",
      "attribute": "Pure",
      "type": "Weapon",
      "idleFrames": 13,
      "walkFrames": 10,
      "nativeWidth": 94,
      "nativeHeight": 99,
      "stillOnly": false,
      "framesDir": "frames-up-all/flumolm",
      "atlas": "atlases-up-all/flumolm.png"
    },
    "halmoom": {
      "id": "halmoom",
      "name": "Halmoom",
      "stage": "King",
      "stageDisplay": "Full (King)",
      "attribute": "Plague",
      "type": "Puppet",
      "idleFrames": 13,
      "walkFrames": 10,
      "nativeWidth": 89,
      "nativeHeight": 95,
      "stillOnly": false,
      "framesDir": "frames-up-all/halmoom",
      "atlas": "atlases-up-all/halmoom.png"
    },
    "beloom": {
      "id": "beloom",
      "name": "Beloom",
      "stage": "King",
      "stageDisplay": "Full (King)",
      "attribute": "Feral",
      "type": "Cyborg",
      "idleFrames": 13,
      "walkFrames": 6,
      "nativeWidth": 90,
      "nativeHeight": 90,
      "stillOnly": false,
      "framesDir": "frames-up-all/beloom",
      "atlas": "atlases-up-all/beloom.png"
    },
    "zumboom": {
      "id": "zumboom",
      "name": "Zumboom",
      "stage": "King",
      "stageDisplay": "Full (King)",
      "attribute": "Plague",
      "type": "Mutant",
      "idleFrames": 13,
      "walkFrames": 13,
      "nativeWidth": 48,
      "nativeHeight": 70,
      "stillOnly": false,
      "framesDir": "frames-up-all/zumboom",
      "atlas": "atlases-up-all/zumboom.png"
    },
    "porboom": {
      "id": "porboom",
      "name": "Porboom",
      "stage": "King",
      "stageDisplay": "Full (King)",
      "attribute": "Pure",
      "type": "Bird Man",
      "idleFrames": 21,
      "walkFrames": 11,
      "nativeWidth": 108,
      "nativeHeight": 112,
      "stillOnly": false,
      "framesDir": "frames-up-all/porboom",
      "atlas": "atlases-up-all/porboom.png"
    },
    "brimoom": {
      "id": "brimoom",
      "name": "Brimoom",
      "stage": "King",
      "stageDisplay": "Full (King)",
      "attribute": "Plague",
      "type": "Cyborg",
      "idleFrames": 16,
      "walkFrames": 13,
      "nativeWidth": 83,
      "nativeHeight": 96,
      "stillOnly": false,
      "framesDir": "frames-up-all/brimoom",
      "atlas": "atlases-up-all/brimoom.png"
    },
    "bolbolm": {
      "id": "bolbolm",
      "name": "Bolbolm",
      "stage": "King",
      "stageDisplay": "Full (King)",
      "attribute": "Feral",
      "type": "Mythical Beast",
      "idleFrames": 13,
      "walkFrames": 10,
      "nativeWidth": 123,
      "nativeHeight": 90,
      "stillOnly": false,
      "framesDir": "frames-up-all/bolbolm",
      "atlas": "atlases-up-all/bolbolm.png"
    },
    "mubolm": {
      "id": "mubolm",
      "name": "Mubolm",
      "stage": "King",
      "stageDisplay": "Full (King)",
      "attribute": "Unknown",
      "type": "Unidentified",
      "idleFrames": 16,
      "walkFrames": 13,
      "nativeWidth": 111,
      "nativeHeight": 74,
      "stillOnly": false,
      "framesDir": "frames-up-all/mubolm",
      "atlas": "atlases-up-all/mubolm.png"
    },
    "emboom": {
      "id": "emboom",
      "name": "Emboom",
      "stage": "King",
      "stageDisplay": "Full (King)",
      "attribute": "Pure",
      "type": "Vegetation",
      "idleFrames": 13,
      "walkFrames": 10,
      "nativeWidth": 88,
      "nativeHeight": 80,
      "stillOnly": false,
      "framesDir": "frames-up-all/emboom",
      "atlas": "atlases-up-all/emboom.png"
    },
    "whimolm": {
      "id": "whimolm",
      "name": "Whimolm",
      "stage": "King",
      "stageDisplay": "Full (King)",
      "attribute": "Feral",
      "type": "Machine Dragon",
      "idleFrames": 13,
      "walkFrames": 10,
      "nativeWidth": 164,
      "nativeHeight": 90,
      "stillOnly": false,
      "framesDir": "frames-up-all/whimolm",
      "atlas": "atlases-up-all/whimolm.png"
    },
    "nimboom": {
      "id": "nimboom",
      "name": "Nimboom",
      "stage": "King",
      "stageDisplay": "Full (King)",
      "attribute": "Feral",
      "type": "Composite",
      "idleFrames": 28,
      "walkFrames": 19,
      "nativeWidth": 131,
      "nativeHeight": 114,
      "stillOnly": false,
      "framesDir": "frames-up-all/nimboom",
      "atlas": "atlases-up-all/nimboom.png"
    },
    "halmolm": {
      "id": "halmolm",
      "name": "Halmolm",
      "stage": "King",
      "stageDisplay": "Full (King)",
      "attribute": "Feral",
      "type": "Warrior",
      "idleFrames": 13,
      "walkFrames": 13,
      "nativeWidth": 112,
      "nativeHeight": 127,
      "stillOnly": false,
      "framesDir": "frames-up-all/halmolm",
      "atlas": "atlases-up-all/halmolm.png"
    },
    "shiloom": {
      "id": "shiloom",
      "name": "Shiloom",
      "stage": "King",
      "stageDisplay": "Full (King)",
      "attribute": "Plague",
      "type": "Mysterious Beast",
      "idleFrames": 13,
      "walkFrames": 10,
      "nativeWidth": 92,
      "nativeHeight": 93,
      "stillOnly": false,
      "framesDir": "frames-up-all/shiloom",
      "atlas": "atlases-up-all/shiloom.png"
    },
    "gelolm": {
      "id": "gelolm",
      "name": "Gelolm",
      "stage": "King",
      "stageDisplay": "Full (King)",
      "attribute": "Plague",
      "type": "Dark Angel",
      "idleFrames": 16,
      "walkFrames": 13,
      "nativeWidth": 83,
      "nativeHeight": 90,
      "stillOnly": false,
      "framesDir": "frames-up-all/gelolm",
      "atlas": "atlases-up-all/gelolm.png"
    },
    "flumaro": {
      "id": "flumaro",
      "name": "Flumaro",
      "stage": "King",
      "stageDisplay": "Full (King)",
      "attribute": "Plague",
      "type": "Rock Dragon",
      "idleFrames": 13,
      "walkFrames": 16,
      "nativeWidth": 122,
      "nativeHeight": 105,
      "stillOnly": false,
      "framesDir": "frames-up-all/flumaro",
      "atlas": "atlases-up-all/flumaro.png"
    },
    "marbolm": {
      "id": "marbolm",
      "name": "Marbolm",
      "stage": "King",
      "stageDisplay": "Full (King)",
      "attribute": "Feral",
      "type": "Pixie",
      "idleFrames": 13,
      "walkFrames": 13,
      "nativeWidth": 76,
      "nativeHeight": 96,
      "stillOnly": false,
      "framesDir": "frames-up-all/marbolm",
      "atlas": "atlases-up-all/marbolm.png"
    },
    "marbaro": {
      "id": "marbaro",
      "name": "Marbaro",
      "stage": "King",
      "stageDisplay": "Full (King)",
      "attribute": "Feral",
      "type": "Pixie",
      "idleFrames": 13,
      "walkFrames": 13,
      "nativeWidth": 44,
      "nativeHeight": 67,
      "stillOnly": false,
      "framesDir": "frames-up-all/marbaro",
      "atlas": "atlases-up-all/marbaro.png"
    },
    "blimolm": {
      "id": "blimolm",
      "name": "Blimolm",
      "stage": "King",
      "stageDisplay": "Full (King)",
      "attribute": "Pure",
      "type": "Machine",
      "idleFrames": 17,
      "walkFrames": 9,
      "nativeWidth": 128,
      "nativeHeight": 83,
      "stillOnly": false,
      "framesDir": "frames-up-all/blimolm",
      "atlas": "atlases-up-all/blimolm.png"
    },
    "melolm": {
      "id": "melolm",
      "name": "Melolm",
      "stage": "King",
      "stageDisplay": "Full (King)",
      "attribute": "Pure",
      "type": "High Angel",
      "idleFrames": 16,
      "walkFrames": 13,
      "nativeWidth": 120,
      "nativeHeight": 106,
      "stillOnly": false,
      "framesDir": "frames-up-all/melolm",
      "atlas": "atlases-up-all/melolm.png"
    },
    "nimbolm": {
      "id": "nimbolm",
      "name": "Nimbolm",
      "stage": "King",
      "stageDisplay": "Full (King)",
      "attribute": "Pure",
      "type": "Ancient Beast",
      "idleFrames": 19,
      "walkFrames": 17,
      "nativeWidth": 87,
      "nativeHeight": 91,
      "stillOnly": false,
      "framesDir": "frames-up-all/nimbolm",
      "atlas": "atlases-up-all/nimbolm.png"
    },
    "zimoom": {
      "id": "zimoom",
      "name": "Zimoom",
      "stage": "King",
      "stageDisplay": "Full (King)",
      "attribute": "Feral",
      "type": "Mollusk",
      "idleFrames": 16,
      "walkFrames": 19,
      "nativeWidth": 100,
      "nativeHeight": 93,
      "stillOnly": false,
      "framesDir": "frames-up-all/zimoom",
      "atlas": "atlases-up-all/zimoom.png"
    },
    "pomoom": {
      "id": "pomoom",
      "name": "Pomoom",
      "stage": "King",
      "stageDisplay": "Full (King)",
      "attribute": "Plague",
      "type": "Cyborg",
      "idleFrames": 16,
      "walkFrames": 13,
      "nativeWidth": 94,
      "nativeHeight": 95,
      "stillOnly": false,
      "framesDir": "frames-up-all/pomoom",
      "atlas": "atlases-up-all/pomoom.png"
    },
    "zumbolm": {
      "id": "zumbolm",
      "name": "Zumbolm",
      "stage": "King",
      "stageDisplay": "Full (King)",
      "attribute": "Feral",
      "type": "Insectoid",
      "idleFrames": 13,
      "walkFrames": 19,
      "nativeWidth": 90,
      "nativeHeight": 92,
      "stillOnly": false,
      "framesDir": "frames-up-all/zumbolm",
      "atlas": "atlases-up-all/zumbolm.png"
    },
    "zimolm": {
      "id": "zimolm",
      "name": "Zimolm",
      "stage": "King",
      "stageDisplay": "Full (King)",
      "attribute": "Feral",
      "type": "Aquatic",
      "idleFrames": 13,
      "walkFrames": 10,
      "nativeWidth": 125,
      "nativeHeight": 102,
      "stillOnly": false,
      "framesDir": "frames-up-all/zimolm",
      "atlas": "atlases-up-all/zimolm.png"
    },
    "pluboom": {
      "id": "pluboom",
      "name": "Pluboom",
      "stage": "King",
      "stageDisplay": "Full (King)",
      "attribute": "Plague",
      "type": "Cyborg",
      "idleFrames": 16,
      "walkFrames": 13,
      "nativeWidth": 103,
      "nativeHeight": 93,
      "stillOnly": false,
      "framesDir": "frames-up-all/pluboom",
      "atlas": "atlases-up-all/pluboom.png"
    },
    "lumoom": {
      "id": "lumoom",
      "name": "Lumoom",
      "stage": "King",
      "stageDisplay": "Full (King)",
      "attribute": "Feral",
      "type": "Ore",
      "idleFrames": 13,
      "walkFrames": 10,
      "nativeWidth": 72,
      "nativeHeight": 87,
      "stillOnly": false,
      "framesDir": "frames-up-all/lumoom",
      "atlas": "atlases-up-all/lumoom.png"
    },
    "volmoom": {
      "id": "volmoom",
      "name": "Volmoom",
      "stage": "King",
      "stageDisplay": "Full (King)",
      "attribute": "Pure",
      "type": "Puppet",
      "idleFrames": 13,
      "walkFrames": 13,
      "nativeWidth": 56,
      "nativeHeight": 88,
      "stillOnly": false,
      "framesDir": "frames-up-all/volmoom",
      "atlas": "atlases-up-all/volmoom.png"
    },
    "brimolm": {
      "id": "brimolm",
      "name": "Brimolm",
      "stage": "King",
      "stageDisplay": "Full (King)",
      "attribute": "Plague",
      "type": "Beast Man",
      "idleFrames": 13,
      "walkFrames": 13,
      "nativeWidth": 95,
      "nativeHeight": 71,
      "stillOnly": false,
      "framesDir": "frames-up-all/brimolm",
      "atlas": "atlases-up-all/brimolm.png"
    },
    "belolm": {
      "id": "belolm",
      "name": "Belolm",
      "stage": "King",
      "stageDisplay": "Full (King)",
      "attribute": "Plague",
      "type": "Undead",
      "idleFrames": 19,
      "walkFrames": 8,
      "nativeWidth": 114,
      "nativeHeight": 94,
      "stillOnly": false,
      "framesDir": "frames-up-all/belolm",
      "atlas": "atlases-up-all/belolm.png"
    },
    "bolbaro": {
      "id": "bolbaro",
      "name": "Bolbaro",
      "stage": "King",
      "stageDisplay": "Full (King)",
      "attribute": "Plague",
      "type": "Insectoid",
      "idleFrames": 13,
      "walkFrames": 10,
      "nativeWidth": 124,
      "nativeHeight": 127,
      "stillOnly": false,
      "framesDir": "frames-up-all/bolbaro",
      "atlas": "atlases-up-all/bolbaro.png"
    },
    "morboom": {
      "id": "morboom",
      "name": "Morboom",
      "stage": "King",
      "stageDisplay": "Full (King)",
      "attribute": "Free",
      "type": "Dragon Man",
      "idleFrames": 13,
      "walkFrames": 13,
      "nativeWidth": 115,
      "nativeHeight": 110,
      "stillOnly": false,
      "framesDir": "frames-up-all/morboom",
      "atlas": "atlases-up-all/morboom.png"
    },
    "lomboom": {
      "id": "lomboom",
      "name": "Lomboom",
      "stage": "King",
      "stageDisplay": "Full (King)",
      "attribute": "Pure",
      "type": "Giant Bird",
      "idleFrames": 13,
      "walkFrames": 13,
      "nativeWidth": 119,
      "nativeHeight": 111,
      "stillOnly": false,
      "framesDir": "frames-up-all/lomboom",
      "atlas": "atlases-up-all/lomboom.png"
    },
    "belaro": {
      "id": "belaro",
      "name": "Belaro",
      "stage": "King",
      "stageDisplay": "Full (King)",
      "attribute": "Plague",
      "type": "Ghost",
      "idleFrames": 13,
      "walkFrames": 10,
      "nativeWidth": 92,
      "nativeHeight": 112,
      "stillOnly": false,
      "framesDir": "frames-up-all/belaro",
      "atlas": "atlases-up-all/belaro.png"
    },
    "morbolm": {
      "id": "morbolm",
      "name": "Morbolm",
      "stage": "King",
      "stageDisplay": "Full (King)",
      "attribute": "Feral",
      "type": "Pixie",
      "idleFrames": 19,
      "walkFrames": 13,
      "nativeWidth": 87,
      "nativeHeight": 79,
      "stillOnly": false,
      "framesDir": "frames-up-all/morbolm",
      "atlas": "atlases-up-all/morbolm.png"
    },
    "lumolm": {
      "id": "lumolm",
      "name": "Lumolm",
      "stage": "King",
      "stageDisplay": "Full (King)",
      "attribute": "Pure",
      "type": "Ice-Snow",
      "idleFrames": 13,
      "walkFrames": 10,
      "nativeWidth": 99,
      "nativeHeight": 92,
      "stillOnly": false,
      "framesDir": "frames-up-all/lumolm",
      "atlas": "atlases-up-all/lumolm.png"
    },
    "plubolm": {
      "id": "plubolm",
      "name": "Plubolm",
      "stage": "King",
      "stageDisplay": "Full (King)",
      "attribute": "Feral",
      "type": "Puppet",
      "idleFrames": 19,
      "walkFrames": 13,
      "nativeWidth": 62,
      "nativeHeight": 70,
      "stillOnly": false,
      "framesDir": "frames-up-all/plubolm",
      "atlas": "atlases-up-all/plubolm.png"
    },
    "lumaro": {
      "id": "lumaro",
      "name": "Lumaro",
      "stage": "King",
      "stageDisplay": "Full (King)",
      "attribute": "Feral",
      "type": "Warden",
      "idleFrames": 16,
      "walkFrames": 16,
      "nativeWidth": 95,
      "nativeHeight": 97,
      "stillOnly": false,
      "framesDir": "frames-up-all/lumaro",
      "atlas": "atlases-up-all/lumaro.png"
    },
    "luloom": {
      "id": "luloom",
      "name": "Luloom",
      "stage": "King",
      "stageDisplay": "Full (King)",
      "attribute": "Pure",
      "type": "Cyborg",
      "idleFrames": 13,
      "walkFrames": 13,
      "nativeWidth": 93,
      "nativeHeight": 98,
      "stillOnly": false,
      "framesDir": "frames-up-all/luloom",
      "atlas": "atlases-up-all/luloom.png"
    },
    "embolm": {
      "id": "embolm",
      "name": "Embolm",
      "stage": "King",
      "stageDisplay": "Full (King)",
      "attribute": "Feral",
      "type": "Insectoid",
      "idleFrames": 19,
      "walkFrames": 19,
      "nativeWidth": 101,
      "nativeHeight": 86,
      "stillOnly": false,
      "framesDir": "frames-up-all/embolm",
      "atlas": "atlases-up-all/embolm.png"
    },
    "embaro": {
      "id": "embaro",
      "name": "Embaro",
      "stage": "King",
      "stageDisplay": "Full (King)",
      "attribute": "Free",
      "type": "Mutant",
      "idleFrames": 16,
      "walkFrames": 13,
      "nativeWidth": 74,
      "nativeHeight": 107,
      "stillOnly": false,
      "framesDir": "frames-up-all/embaro",
      "atlas": "atlases-up-all/embaro.png"
    },
    "pumolm": {
      "id": "pumolm",
      "name": "Pumolm",
      "stage": "King",
      "stageDisplay": "Full (King)",
      "attribute": "Plague",
      "type": "Amphibian",
      "idleFrames": 16,
      "walkFrames": 11,
      "nativeWidth": 77,
      "nativeHeight": 98,
      "stillOnly": false,
      "framesDir": "frames-up-all/pumolm",
      "atlas": "atlases-up-all/pumolm.png"
    },
    "porbolm": {
      "id": "porbolm",
      "name": "Porbolm",
      "stage": "King",
      "stageDisplay": "Full (King)",
      "attribute": "Free",
      "type": "Beast Man",
      "idleFrames": 16,
      "walkFrames": 17,
      "nativeWidth": 74,
      "nativeHeight": 89,
      "stillOnly": false,
      "framesDir": "frames-up-all/porbolm",
      "atlas": "atlases-up-all/porbolm.png"
    },
    "blimaro": {
      "id": "blimaro",
      "name": "Blimaro",
      "stage": "King",
      "stageDisplay": "Full (King)",
      "attribute": "Plague",
      "type": "Machine",
      "idleFrames": 13,
      "walkFrames": 10,
      "nativeWidth": 117,
      "nativeHeight": 86,
      "stillOnly": false,
      "framesDir": "frames-up-all/blimaro",
      "atlas": "atlases-up-all/blimaro.png"
    },
    "pumaro": {
      "id": "pumaro",
      "name": "Pumaro",
      "stage": "King",
      "stageDisplay": "Full (King)",
      "attribute": "Feral",
      "type": "Wizard",
      "idleFrames": 16,
      "walkFrames": 17,
      "nativeWidth": 63,
      "nativeHeight": 90,
      "stillOnly": false,
      "framesDir": "frames-up-all/pumaro",
      "atlas": "atlases-up-all/pumaro.png"
    },
    "pomolm": {
      "id": "pomolm",
      "name": "Pomolm",
      "stage": "King",
      "stageDisplay": "Full (King)",
      "attribute": "Feral",
      "type": "Ceratopsian",
      "idleFrames": 22,
      "walkFrames": 19,
      "nativeWidth": 105,
      "nativeHeight": 85,
      "stillOnly": false,
      "framesDir": "frames-up-all/pomolm",
      "atlas": "atlases-up-all/pomolm.png"
    },
    "pomaro": {
      "id": "pomaro",
      "name": "Pomaro",
      "stage": "King",
      "stageDisplay": "Full (King)",
      "attribute": "Plague",
      "type": "Cyborg",
      "idleFrames": 19,
      "walkFrames": 17,
      "nativeWidth": 95,
      "nativeHeight": 88,
      "stillOnly": false,
      "framesDir": "frames-up-all/pomaro",
      "atlas": "atlases-up-all/pomaro.png"
    },
    "mubaro": {
      "id": "mubaro",
      "name": "Mubaro",
      "stage": "King",
      "stageDisplay": "Full (King)",
      "attribute": "Plague",
      "type": "Puppet",
      "idleFrames": 16,
      "walkFrames": 16,
      "nativeWidth": 81,
      "nativeHeight": 87,
      "stillOnly": false,
      "framesDir": "frames-up-all/mubaro",
      "atlas": "atlases-up-all/mubaro.png"
    },
    "nimbaro": {
      "id": "nimbaro",
      "name": "Nimbaro",
      "stage": "King",
      "stageDisplay": "Full (King)",
      "attribute": "Pure",
      "type": "Beast Man",
      "idleFrames": 13,
      "walkFrames": 13,
      "nativeWidth": 67,
      "nativeHeight": 88,
      "stillOnly": false,
      "framesDir": "frames-up-all/nimbaro",
      "atlas": "atlases-up-all/nimbaro.png"
    },
    "morbaro": {
      "id": "morbaro",
      "name": "Morbaro",
      "stage": "King",
      "stageDisplay": "Full (King)",
      "attribute": "Pure",
      "type": "Sky Dragon",
      "idleFrames": 19,
      "walkFrames": 19,
      "nativeWidth": 135,
      "nativeHeight": 101,
      "stillOnly": false,
      "framesDir": "frames-up-all/morbaro",
      "atlas": "atlases-up-all/morbaro.png"
    },
    "zimaro": {
      "id": "zimaro",
      "name": "Zimaro",
      "stage": "King",
      "stageDisplay": "Full (King)",
      "attribute": "Pure",
      "type": "Sea Beast",
      "idleFrames": 16,
      "walkFrames": 17,
      "nativeWidth": 125,
      "nativeHeight": 116,
      "stillOnly": false,
      "framesDir": "frames-up-all/zimaro",
      "atlas": "atlases-up-all/zimaro.png"
    }
  },
  "branches": {
    "embard": [
      {
        "to": "emboom",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5,
          "mostFood": "berry"
        },
        "note": ""
      },
      {
        "to": "zumbolm",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5
        },
        "note": ""
      },
      {
        "to": "embaro",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 65,
          "minHpRatio": 0.5
        },
        "note": ""
      },
      {
        "to": "zumboom",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 15,
          "maxFood": 20,
          "maxHappiness": 30,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "embaro",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 16,
          "minFood": 28,
          "minHappiness": 40,
          "minHpRatio": 0.3
        },
        "note": ""
      }
    ],
    "morbard": [
      {
        "to": "pomaro",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5,
          "mostFood": "meat"
        },
        "note": ""
      },
      {
        "to": "morbaro",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5,
          "mostFood": "meat"
        },
        "note": ""
      },
      {
        "to": "morboom",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 65,
          "minHpRatio": 0.5
        },
        "note": ""
      },
      {
        "to": "zumboom",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 15,
          "maxFood": 20,
          "maxHappiness": 30,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "morboom",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 16,
          "minFood": 28,
          "minHappiness": 40,
          "minHpRatio": 0.3
        },
        "note": ""
      }
    ],
    "porbard": [
      {
        "to": "porboom",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5
        },
        "note": ""
      },
      {
        "to": "bolbolm",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5,
          "mostFood": "berry"
        },
        "note": ""
      },
      {
        "to": "porbolm",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 65,
          "minHpRatio": 0.5
        },
        "note": ""
      },
      {
        "to": "zumboom",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 15,
          "maxFood": 20,
          "maxHappiness": 30,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "porbolm",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 16,
          "minFood": 28,
          "minHappiness": 40,
          "minHpRatio": 0.3
        },
        "note": ""
      }
    ],
    "morbeld": [],
    "shilard": [
      {
        "to": "pumoom",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5
        },
        "note": ""
      },
      {
        "to": "shiloom",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5,
          "mostFood": "berry"
        },
        "note": ""
      },
      {
        "to": "porbolm",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 65,
          "minHpRatio": 0.5
        },
        "note": ""
      },
      {
        "to": "zumboom",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 15,
          "maxFood": 20,
          "maxHappiness": 30,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "porbolm",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 16,
          "minFood": 28,
          "minHappiness": 40,
          "minHpRatio": 0.3
        },
        "note": ""
      }
    ],
    "melard": [
      {
        "to": "bolbolm",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5,
          "mostFood": "berry"
        },
        "note": ""
      },
      {
        "to": "melolm",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5
        },
        "note": ""
      },
      {
        "to": "embaro",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 65,
          "minHpRatio": 0.5
        },
        "note": ""
      },
      {
        "to": "zumboom",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 15,
          "maxFood": 20,
          "maxHappiness": 30,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "embaro",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 16,
          "minFood": 28,
          "minHappiness": 40,
          "minHpRatio": 0.3
        },
        "note": ""
      }
    ],
    "plubi": [
      {
        "to": "plubin",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 2,
          "minFood": 2,
          "minHappiness": 25,
          "minHpRatio": 0.3,
          "mostFood": "meat"
        },
        "note": ""
      },
      {
        "to": "plubel",
        "kind": "standard",
        "priority": 52,
        "conditions": {
          "minLevel": 2,
          "minFood": 2,
          "minHappiness": 35,
          "minHpRatio": 0.3
        },
        "note": "",
        "existingGate": true
      },
      {
        "to": "belin",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 3,
          "maxFood": 1,
          "maxHappiness": 20,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "plubel",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 3,
          "minFood": 1,
          "minHappiness": 20,
          "minHpRatio": 0.15
        },
        "note": ""
      }
    ],
    "morbi": [
      {
        "to": "morbin",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 2,
          "minFood": 2,
          "minHappiness": 35,
          "minHpRatio": 0.3
        },
        "note": ""
      },
      {
        "to": "belin",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 3,
          "maxFood": 1,
          "maxHappiness": 20,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "morbin",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 3,
          "minFood": 1,
          "minHappiness": 20,
          "minHpRatio": 0.15
        },
        "note": ""
      }
    ],
    "blimi": [
      {
        "to": "lumin",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 2,
          "minFood": 2,
          "minHappiness": 25,
          "minHpRatio": 0.3
        },
        "note": ""
      },
      {
        "to": "whimin",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 2,
          "minFood": 2,
          "minHappiness": 25,
          "minHpRatio": 0.3
        },
        "note": ""
      },
      {
        "to": "flumin",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 2,
          "minFood": 2,
          "minHappiness": 25,
          "minHpRatio": 0.3
        },
        "note": ""
      },
      {
        "to": "blimin",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 2,
          "minFood": 2,
          "minHappiness": 35,
          "minHpRatio": 0.3
        },
        "note": ""
      },
      {
        "to": "belin",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 3,
          "maxFood": 1,
          "maxHappiness": 20,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "blimin",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 3,
          "minFood": 1,
          "minHappiness": 20,
          "minHpRatio": 0.15
        },
        "note": ""
      }
    ],
    "lumi": [
      {
        "to": "lumel",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 2,
          "minFood": 2,
          "minHappiness": 25,
          "minHpRatio": 0.3
        },
        "note": ""
      },
      {
        "to": "lumin",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 2,
          "minFood": 2,
          "minHappiness": 35,
          "minHpRatio": 0.3
        },
        "note": ""
      },
      {
        "to": "belin",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 3,
          "maxFood": 1,
          "maxHappiness": 20,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "lumin",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 3,
          "minFood": 1,
          "minHappiness": 20,
          "minHpRatio": 0.15
        },
        "note": ""
      }
    ],
    "pomi": [
      {
        "to": "pomin",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 2,
          "minFood": 2,
          "minHappiness": 35,
          "minHpRatio": 0.3
        },
        "note": ""
      },
      {
        "to": "belin",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 3,
          "maxFood": 1,
          "maxHappiness": 20,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "pomin",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 3,
          "minFood": 1,
          "minHappiness": 20,
          "minHpRatio": 0.15
        },
        "note": ""
      }
    ],
    "mubi": [
      {
        "to": "belin",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 2,
          "minFood": 2,
          "minHappiness": 25,
          "minHpRatio": 0.3
        },
        "note": ""
      },
      {
        "to": "mubin",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 2,
          "minFood": 2,
          "minHappiness": 35,
          "minHpRatio": 0.3
        },
        "note": ""
      },
      {
        "to": "belin",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 3,
          "maxFood": 1,
          "maxHappiness": 20,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "mubin",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 3,
          "minFood": 1,
          "minHappiness": 20,
          "minHpRatio": 0.15
        },
        "note": ""
      }
    ],
    "geli": [
      {
        "to": "gelin",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 2,
          "minFood": 2,
          "minHappiness": 35,
          "minHpRatio": 0.3
        },
        "note": ""
      },
      {
        "to": "belin",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 3,
          "maxFood": 1,
          "maxHappiness": 20,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "gelin",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 3,
          "minFood": 1,
          "minHappiness": 20,
          "minHpRatio": 0.15
        },
        "note": ""
      }
    ],
    "bolbi": [
      {
        "to": "bolbin",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 2,
          "minFood": 2,
          "minHappiness": 25,
          "minHpRatio": 0.3,
          "mostFood": "berry"
        },
        "note": ""
      },
      {
        "to": "marbin",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 2,
          "minFood": 2,
          "minHappiness": 25,
          "minHpRatio": 0.3
        },
        "note": ""
      },
      {
        "to": "bolbel",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 2,
          "minFood": 2,
          "minHappiness": 35,
          "minHpRatio": 0.3
        },
        "note": ""
      },
      {
        "to": "belin",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 3,
          "maxFood": 1,
          "maxHappiness": 20,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "bolbel",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 3,
          "minFood": 1,
          "minHappiness": 20,
          "minHpRatio": 0.15
        },
        "note": ""
      }
    ],
    "whimi": [
      {
        "to": "marbin",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 2,
          "minFood": 2,
          "minHappiness": 25,
          "minHpRatio": 0.3
        },
        "note": ""
      },
      {
        "to": "bolbel",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 2,
          "minFood": 2,
          "minHappiness": 25,
          "minHpRatio": 0.3
        },
        "note": ""
      },
      {
        "to": "whimin",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 2,
          "minFood": 2,
          "minHappiness": 35,
          "minHpRatio": 0.3
        },
        "note": ""
      },
      {
        "to": "belin",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 3,
          "maxFood": 1,
          "maxHappiness": 20,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "whimin",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 3,
          "minFood": 1,
          "minHappiness": 20,
          "minHpRatio": 0.15
        },
        "note": ""
      }
    ],
    "zimi": [
      {
        "to": "embin",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 2,
          "minFood": 2,
          "minHappiness": 25,
          "minHpRatio": 0.3
        },
        "note": ""
      },
      {
        "to": "zimin",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 2,
          "minFood": 2,
          "minHappiness": 35,
          "minHpRatio": 0.3
        },
        "note": ""
      },
      {
        "to": "belin",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 3,
          "maxFood": 1,
          "maxHappiness": 20,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "zimin",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 3,
          "minFood": 1,
          "minHappiness": 20,
          "minHpRatio": 0.15
        },
        "note": ""
      }
    ],
    "brimi": [
      {
        "to": "brimin",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 2,
          "minFood": 2,
          "minHappiness": 35,
          "minHpRatio": 0.3
        },
        "note": ""
      },
      {
        "to": "belin",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 3,
          "maxFood": 1,
          "maxHappiness": 20,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "brimin",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 3,
          "minFood": 1,
          "minHappiness": 20,
          "minHpRatio": 0.15
        },
        "note": ""
      }
    ],
    "nimbi": [
      {
        "to": "lumel",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 2,
          "minFood": 2,
          "minHappiness": 25,
          "minHpRatio": 0.3
        },
        "note": ""
      },
      {
        "to": "nimbin",
        "kind": "standard",
        "priority": 52,
        "conditions": {
          "minLevel": 2,
          "minFood": 2,
          "minHappiness": 35,
          "minHpRatio": 0.3
        },
        "note": "",
        "existingGate": true
      },
      {
        "to": "belin",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 3,
          "maxFood": 1,
          "maxHappiness": 20,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "nimbin",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 3,
          "minFood": 1,
          "minHappiness": 20,
          "minHpRatio": 0.15
        },
        "note": ""
      }
    ],
    "slumi": [
      {
        "to": "marbin",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 2,
          "minFood": 2,
          "minHappiness": 35,
          "minHpRatio": 0.3
        },
        "note": ""
      },
      {
        "to": "belin",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 3,
          "maxFood": 1,
          "maxHappiness": 20,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "marbin",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 3,
          "minFood": 1,
          "minHappiness": 20,
          "minHpRatio": 0.15
        },
        "note": ""
      }
    ],
    "porbi": [
      {
        "to": "porbin",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 2,
          "minFood": 2,
          "minHappiness": 35,
          "minHpRatio": 0.3
        },
        "note": ""
      },
      {
        "to": "belin",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 3,
          "maxFood": 1,
          "maxHappiness": 20,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "porbin",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 3,
          "minFood": 1,
          "minHappiness": 20,
          "minHpRatio": 0.15
        },
        "note": ""
      }
    ],
    "meli": [
      {
        "to": "melin",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 2,
          "minFood": 2,
          "minHappiness": 35,
          "minHpRatio": 0.3
        },
        "note": ""
      },
      {
        "to": "belin",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 3,
          "maxFood": 1,
          "maxHappiness": 20,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "melin",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 3,
          "minFood": 1,
          "minHappiness": 20,
          "minHpRatio": 0.15
        },
        "note": ""
      }
    ],
    "lombi": [
      {
        "to": "bolb",
        "kind": "warp",
        "priority": 100,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 90,
          "minHpRatio": 0.7,
          "minBossesBeaten": 1
        },
        "note": ""
      },
      {
        "to": "lombin",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 2,
          "minFood": 2,
          "minHappiness": 35,
          "minHpRatio": 0.3
        },
        "note": ""
      },
      {
        "to": "belin",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 3,
          "maxFood": 1,
          "maxHappiness": 20,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "lombin",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 3,
          "minFood": 1,
          "minHappiness": 20,
          "minHpRatio": 0.15
        },
        "note": ""
      }
    ],
    "beli": [
      {
        "to": "belel",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 2,
          "minFood": 2,
          "minHappiness": 35,
          "minHpRatio": 0.3
        },
        "note": ""
      },
      {
        "to": "belin",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 3,
          "maxFood": 1,
          "maxHappiness": 20,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "belel",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 3,
          "minFood": 1,
          "minHappiness": 20,
          "minHpRatio": 0.15
        },
        "note": ""
      }
    ],
    "flumi": [
      {
        "to": "flumin",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 2,
          "minFood": 2,
          "minHappiness": 35,
          "minHpRatio": 0.3
        },
        "note": ""
      },
      {
        "to": "belin",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 3,
          "maxFood": 1,
          "maxHappiness": 20,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "flumin",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 3,
          "minFood": 1,
          "minHappiness": 20,
          "minHpRatio": 0.15
        },
        "note": ""
      }
    ],
    "embi": [
      {
        "to": "embin",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 2,
          "minFood": 2,
          "minHappiness": 35,
          "minHpRatio": 0.3
        },
        "note": ""
      },
      {
        "to": "belin",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 3,
          "maxFood": 1,
          "maxHappiness": 20,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "embin",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 3,
          "minFood": 1,
          "minHappiness": 20,
          "minHpRatio": 0.15
        },
        "note": ""
      }
    ],
    "pumi": [
      {
        "to": "nimbar",
        "kind": "warp",
        "priority": 100,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 90,
          "minHpRatio": 0.7,
          "minBossesBeaten": 1
        },
        "note": ""
      },
      {
        "to": "lumor",
        "kind": "warp",
        "priority": 100,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 90,
          "minHpRatio": 0.7,
          "minBossesBeaten": 1
        },
        "note": ""
      },
      {
        "to": "pumin",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 2,
          "minFood": 2,
          "minHappiness": 35,
          "minHpRatio": 0.3
        },
        "note": ""
      },
      {
        "to": "belin",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 3,
          "maxFood": 1,
          "maxHappiness": 20,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "pumin",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 3,
          "minFood": 1,
          "minHappiness": 20,
          "minHpRatio": 0.15
        },
        "note": ""
      }
    ],
    "marbi": [
      {
        "to": "bolbin",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 2,
          "minFood": 2,
          "minHappiness": 25,
          "minHpRatio": 0.3,
          "mostFood": "berry"
        },
        "note": ""
      },
      {
        "to": "marbin",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 2,
          "minFood": 2,
          "minHappiness": 35,
          "minHpRatio": 0.3
        },
        "note": ""
      },
      {
        "to": "belin",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 3,
          "maxFood": 1,
          "maxHappiness": 20,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "marbin",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 3,
          "minFood": 1,
          "minHappiness": 20,
          "minHpRatio": 0.15
        },
        "note": ""
      }
    ],
    "luli": [
      {
        "to": "lulin",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 2,
          "minFood": 2,
          "minHappiness": 35,
          "minHpRatio": 0.3
        },
        "note": ""
      },
      {
        "to": "belin",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 3,
          "maxFood": 1,
          "maxHappiness": 20,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "lulin",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 3,
          "minFood": 1,
          "minHappiness": 20,
          "minHpRatio": 0.15
        },
        "note": ""
      }
    ],
    "bolbin": [
      {
        "to": "bolber",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 4,
          "minFood": 5,
          "minHappiness": 35,
          "minHpRatio": 0.35,
          "mostFood": "berry"
        },
        "note": ""
      },
      {
        "to": "marb",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 4,
          "minFood": 5,
          "minHappiness": 35,
          "minHpRatio": 0.35,
          "mostFood": "berry"
        },
        "note": ""
      },
      {
        "to": "bolba",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 4,
          "minFood": 5,
          "minHappiness": 45,
          "minHpRatio": 0.35
        },
        "note": ""
      },
      {
        "to": "brim",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 5,
          "maxFood": 3,
          "maxHappiness": 25,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "bolba",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 5,
          "minFood": 3,
          "minHappiness": 25,
          "minHpRatio": 0.2
        },
        "note": ""
      }
    ],
    "zimin": [
      {
        "to": "zim",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 4,
          "minFood": 5,
          "minHappiness": 35,
          "minHpRatio": 0.35,
          "mostFood": "fish"
        },
        "note": ""
      },
      {
        "to": "muba",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 4,
          "minFood": 5,
          "minHappiness": 35,
          "minHpRatio": 0.35,
          "mostFood": "fish"
        },
        "note": ""
      },
      {
        "to": "zimus",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 4,
          "minFood": 5,
          "minHappiness": 35,
          "minHpRatio": 0.35
        },
        "note": ""
      },
      {
        "to": "zimer",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 4,
          "minFood": 5,
          "minHappiness": 35,
          "minHpRatio": 0.35,
          "mostFood": "fish"
        },
        "note": ""
      },
      {
        "to": "zimo",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 4,
          "minFood": 5,
          "minHappiness": 35,
          "minHpRatio": 0.35,
          "mostFood": "fish"
        },
        "note": ""
      },
      {
        "to": "zima",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 4,
          "minFood": 5,
          "minHappiness": 45,
          "minHpRatio": 0.35
        },
        "note": ""
      },
      {
        "to": "brim",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 5,
          "maxFood": 3,
          "maxHappiness": 25,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "zima",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 5,
          "minFood": 3,
          "minHappiness": 25,
          "minHpRatio": 0.2
        },
        "note": ""
      }
    ],
    "melin": [
      {
        "to": "puma",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 4,
          "minFood": 5,
          "minHappiness": 35,
          "minHpRatio": 0.35
        },
        "note": ""
      },
      {
        "to": "lull",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 4,
          "minFood": 5,
          "minHappiness": 35,
          "minHpRatio": 0.35,
          "mostFood": "berry"
        },
        "note": ""
      },
      {
        "to": "mell",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 4,
          "minFood": 5,
          "minHappiness": 45,
          "minHpRatio": 0.35
        },
        "note": ""
      },
      {
        "to": "brim",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 5,
          "maxFood": 3,
          "maxHappiness": 25,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "mell",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 5,
          "minFood": 3,
          "minHappiness": 25,
          "minHpRatio": 0.2
        },
        "note": ""
      }
    ],
    "plubin": [
      {
        "to": "bela",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 4,
          "minFood": 5,
          "minHappiness": 35,
          "minHpRatio": 0.35
        },
        "note": ""
      },
      {
        "to": "flum",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 4,
          "minFood": 5,
          "minHappiness": 35,
          "minHpRatio": 0.35
        },
        "note": ""
      },
      {
        "to": "pluba",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 4,
          "minFood": 5,
          "minHappiness": 45,
          "minHpRatio": 0.35
        },
        "note": ""
      },
      {
        "to": "brim",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 5,
          "maxFood": 3,
          "maxHappiness": 25,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "pluba",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 5,
          "minFood": 3,
          "minHappiness": 25,
          "minHpRatio": 0.2
        },
        "note": ""
      }
    ],
    "morbin": [
      {
        "to": "morb",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 4,
          "minFood": 5,
          "minHappiness": 45,
          "minHpRatio": 0.35
        },
        "note": ""
      },
      {
        "to": "brim",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 5,
          "maxFood": 3,
          "maxHappiness": 25,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "morb",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 5,
          "minFood": 3,
          "minHappiness": 25,
          "minHpRatio": 0.2
        },
        "note": ""
      }
    ],
    "pomin": [
      {
        "to": "flumor",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 4,
          "minFood": 5,
          "minHappiness": 35,
          "minHpRatio": 0.35,
          "mostFood": "meat"
        },
        "note": ""
      },
      {
        "to": "brima",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 4,
          "minFood": 5,
          "minHappiness": 35,
          "minHpRatio": 0.35,
          "mostFood": "meat"
        },
        "note": ""
      },
      {
        "to": "pom",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 4,
          "minFood": 5,
          "minHappiness": 45,
          "minHpRatio": 0.35
        },
        "note": ""
      },
      {
        "to": "brim",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 5,
          "maxFood": 3,
          "maxHappiness": 25,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "pom",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 5,
          "minFood": 3,
          "minHappiness": 25,
          "minHpRatio": 0.2
        },
        "note": ""
      }
    ],
    "lulin": [
      {
        "to": "lull",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 4,
          "minFood": 5,
          "minHappiness": 45,
          "minHpRatio": 0.35
        },
        "note": ""
      },
      {
        "to": "brim",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 5,
          "maxFood": 3,
          "maxHappiness": 25,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "lull",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 5,
          "minFood": 3,
          "minHappiness": 25,
          "minHpRatio": 0.2
        },
        "note": ""
      }
    ],
    "lumin": [
      {
        "to": "luma",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 4,
          "minFood": 5,
          "minHappiness": 35,
          "minHpRatio": 0.35
        },
        "note": ""
      },
      {
        "to": "fluma",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 4,
          "minFood": 5,
          "minHappiness": 35,
          "minHpRatio": 0.35
        },
        "note": ""
      },
      {
        "to": "lum",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 4,
          "minFood": 5,
          "minHappiness": 45,
          "minHpRatio": 0.35
        },
        "note": ""
      },
      {
        "to": "brim",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 5,
          "maxFood": 3,
          "maxHappiness": 25,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "lum",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 5,
          "minFood": 3,
          "minHappiness": 25,
          "minHpRatio": 0.2
        },
        "note": ""
      }
    ],
    "zumbin": [
      {
        "to": "gelar",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 4,
          "minFood": 5,
          "minHappiness": 35,
          "minHpRatio": 0.35
        },
        "note": ""
      },
      {
        "to": "gela",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 4,
          "minFood": 5,
          "minHappiness": 35,
          "minHpRatio": 0.35
        },
        "note": ""
      },
      {
        "to": "zumb",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 4,
          "minFood": 5,
          "minHappiness": 45,
          "minHpRatio": 0.35
        },
        "note": ""
      },
      {
        "to": "brim",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 5,
          "maxFood": 3,
          "maxHappiness": 25,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "zumb",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 5,
          "minFood": 3,
          "minHappiness": 25,
          "minHpRatio": 0.2
        },
        "note": ""
      }
    ],
    "plubel": [
      {
        "to": "brima",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 4,
          "minFood": 5,
          "minHappiness": 35,
          "minHpRatio": 0.35,
          "mostFood": "meat"
        },
        "note": ""
      },
      {
        "to": "plub",
        "kind": "standard",
        "priority": 52,
        "conditions": {
          "minLevel": 4,
          "minFood": 5,
          "minHappiness": 45,
          "minHpRatio": 0.35
        },
        "note": "",
        "existingGate": true
      },
      {
        "to": "brim",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 5,
          "maxFood": 3,
          "maxHappiness": 25,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "plub",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 5,
          "minFood": 3,
          "minHappiness": 25,
          "minHpRatio": 0.2
        },
        "note": ""
      }
    ],
    "gelin": [
      {
        "to": "zumbin",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 4,
          "minFood": 5,
          "minHappiness": 35,
          "minHpRatio": 0.35
        },
        "note": ""
      },
      {
        "to": "gell",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 4,
          "minFood": 5,
          "minHappiness": 35,
          "minHpRatio": 0.35
        },
        "note": ""
      },
      {
        "to": "whim",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 4,
          "minFood": 5,
          "minHappiness": 35,
          "minHpRatio": 0.35
        },
        "note": ""
      },
      {
        "to": "gela",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 4,
          "minFood": 5,
          "minHappiness": 45,
          "minHpRatio": 0.35
        },
        "note": ""
      },
      {
        "to": "brim",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 5,
          "maxFood": 3,
          "maxHappiness": 25,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "gela",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 5,
          "minFood": 3,
          "minHappiness": 25,
          "minHpRatio": 0.2
        },
        "note": ""
      }
    ],
    "blimin": [
      {
        "to": "blim",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 4,
          "minFood": 5,
          "minHappiness": 35,
          "minHpRatio": 0.35
        },
        "note": ""
      },
      {
        "to": "blima",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 4,
          "minFood": 5,
          "minHappiness": 45,
          "minHpRatio": 0.35
        },
        "note": ""
      },
      {
        "to": "brim",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 5,
          "maxFood": 3,
          "maxHappiness": 25,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "blima",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 5,
          "minFood": 3,
          "minHappiness": 25,
          "minHpRatio": 0.2
        },
        "note": ""
      }
    ],
    "whimin": [
      {
        "to": "blim",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 4,
          "minFood": 5,
          "minHappiness": 35,
          "minHpRatio": 0.35
        },
        "note": ""
      },
      {
        "to": "lum",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 4,
          "minFood": 5,
          "minHappiness": 35,
          "minHpRatio": 0.35
        },
        "note": ""
      },
      {
        "to": "blima",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 4,
          "minFood": 5,
          "minHappiness": 35,
          "minHpRatio": 0.35
        },
        "note": ""
      },
      {
        "to": "gell",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 4,
          "minFood": 5,
          "minHappiness": 35,
          "minHpRatio": 0.35
        },
        "note": ""
      },
      {
        "to": "whim",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 4,
          "minFood": 5,
          "minHappiness": 35,
          "minHpRatio": 0.35
        },
        "note": ""
      },
      {
        "to": "flum",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 4,
          "minFood": 5,
          "minHappiness": 35,
          "minHpRatio": 0.35
        },
        "note": ""
      },
      {
        "to": "zumb",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 4,
          "minFood": 5,
          "minHappiness": 45,
          "minHpRatio": 0.35
        },
        "note": ""
      },
      {
        "to": "brim",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 5,
          "maxFood": 3,
          "maxHappiness": 25,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "zumb",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 5,
          "minFood": 3,
          "minHappiness": 25,
          "minHpRatio": 0.2
        },
        "note": ""
      }
    ],
    "pumin": [
      {
        "to": "pumor",
        "kind": "warp",
        "priority": 100,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 90,
          "minHpRatio": 0.7,
          "minBossesBeaten": 1
        },
        "note": ""
      },
      {
        "to": "pum",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 4,
          "minFood": 5,
          "minHappiness": 35,
          "minHpRatio": 0.35,
          "mostFood": "meat"
        },
        "note": ""
      },
      {
        "to": "bela",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 4,
          "minFood": 5,
          "minHappiness": 35,
          "minHpRatio": 0.35
        },
        "note": ""
      },
      {
        "to": "puma",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 4,
          "minFood": 5,
          "minHappiness": 45,
          "minHpRatio": 0.35
        },
        "note": ""
      },
      {
        "to": "brim",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 5,
          "maxFood": 3,
          "maxHappiness": 25,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "puma",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 5,
          "minFood": 3,
          "minHappiness": 25,
          "minHpRatio": 0.2
        },
        "note": ""
      }
    ],
    "belin": [
      {
        "to": "mub",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 4,
          "minFood": 5,
          "minHappiness": 35,
          "minHpRatio": 0.35
        },
        "note": ""
      },
      {
        "to": "brim",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 4,
          "minFood": 5,
          "minHappiness": 35,
          "minHpRatio": 0.35
        },
        "note": ""
      },
      {
        "to": "bela",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 4,
          "minFood": 5,
          "minHappiness": 35,
          "minHpRatio": 0.35
        },
        "note": ""
      },
      {
        "to": "muba",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 4,
          "minFood": 5,
          "minHappiness": 35,
          "minHpRatio": 0.35,
          "mostFood": "fish"
        },
        "note": ""
      },
      {
        "to": "bel",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 4,
          "minFood": 5,
          "minHappiness": 45,
          "minHpRatio": 0.35
        },
        "note": ""
      },
      {
        "to": "brim",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 5,
          "maxFood": 3,
          "maxHappiness": 25,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "bel",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 5,
          "minFood": 3,
          "minHappiness": 25,
          "minHpRatio": 0.2
        },
        "note": ""
      }
    ],
    "lombin": [
      {
        "to": "lombar",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 4,
          "minFood": 5,
          "minHappiness": 35,
          "minHpRatio": 0.35
        },
        "note": ""
      },
      {
        "to": "bolb",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 4,
          "minFood": 5,
          "minHappiness": 45,
          "minHpRatio": 0.35
        },
        "note": ""
      },
      {
        "to": "brim",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 5,
          "maxFood": 3,
          "maxHappiness": 25,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "bolb",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 5,
          "minFood": 3,
          "minHappiness": 25,
          "minHpRatio": 0.2
        },
        "note": ""
      }
    ],
    "porbin": [
      {
        "to": "porb",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 4,
          "minFood": 5,
          "minHappiness": 45,
          "minHpRatio": 0.35
        },
        "note": ""
      },
      {
        "to": "brim",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 5,
          "maxFood": 3,
          "maxHappiness": 25,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "porb",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 5,
          "minFood": 3,
          "minHappiness": 25,
          "minHpRatio": 0.2
        },
        "note": ""
      }
    ],
    "flumin": [
      {
        "to": "flum",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 4,
          "minFood": 5,
          "minHappiness": 35,
          "minHpRatio": 0.35
        },
        "note": ""
      },
      {
        "to": "fluma",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 4,
          "minFood": 5,
          "minHappiness": 45,
          "minHpRatio": 0.35
        },
        "note": ""
      },
      {
        "to": "brim",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 5,
          "maxFood": 3,
          "maxHappiness": 25,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "fluma",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 5,
          "minFood": 3,
          "minHappiness": 25,
          "minHpRatio": 0.2
        },
        "note": ""
      }
    ],
    "marbin": [
      {
        "to": "marb",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 4,
          "minFood": 5,
          "minHappiness": 45,
          "minHpRatio": 0.35
        },
        "note": ""
      },
      {
        "to": "brim",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 5,
          "maxFood": 3,
          "maxHappiness": 25,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "marb",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 5,
          "minFood": 3,
          "minHappiness": 25,
          "minHpRatio": 0.2
        },
        "note": ""
      }
    ],
    "brimin": [
      {
        "to": "puma",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 4,
          "minFood": 5,
          "minHappiness": 35,
          "minHpRatio": 0.35
        },
        "note": ""
      },
      {
        "to": "brima",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 4,
          "minFood": 5,
          "minHappiness": 35,
          "minHpRatio": 0.35,
          "mostFood": "meat"
        },
        "note": ""
      },
      {
        "to": "mell",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 4,
          "minFood": 5,
          "minHappiness": 45,
          "minHpRatio": 0.35
        },
        "note": ""
      },
      {
        "to": "brim",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 5,
          "maxFood": 3,
          "maxHappiness": 25,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "mell",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 5,
          "minFood": 3,
          "minHappiness": 25,
          "minHpRatio": 0.2
        },
        "note": ""
      }
    ],
    "mubin": [
      {
        "to": "bel",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 4,
          "minFood": 5,
          "minHappiness": 35,
          "minHpRatio": 0.35
        },
        "note": ""
      },
      {
        "to": "mub",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 4,
          "minFood": 5,
          "minHappiness": 35,
          "minHpRatio": 0.35
        },
        "note": ""
      },
      {
        "to": "muba",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 4,
          "minFood": 5,
          "minHappiness": 35,
          "minHpRatio": 0.35,
          "mostFood": "fish"
        },
        "note": ""
      },
      {
        "to": "zumbin",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 4,
          "minFood": 5,
          "minHappiness": 35,
          "minHpRatio": 0.35
        },
        "note": ""
      },
      {
        "to": "brimum",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 4,
          "minFood": 5,
          "minHappiness": 35,
          "minHpRatio": 0.35,
          "mostFood": "berry"
        },
        "note": ""
      },
      {
        "to": "mubus",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 4,
          "minFood": 5,
          "minHappiness": 45,
          "minHpRatio": 0.35
        },
        "note": ""
      },
      {
        "to": "brim",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 5,
          "maxFood": 3,
          "maxHappiness": 25,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "mubus",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 5,
          "minFood": 3,
          "minHappiness": 25,
          "minHpRatio": 0.2
        },
        "note": ""
      }
    ],
    "nimbin": [
      {
        "to": "brim",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 4,
          "minFood": 5,
          "minHappiness": 35,
          "minHpRatio": 0.35
        },
        "note": ""
      },
      {
        "to": "morb",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 4,
          "minFood": 5,
          "minHappiness": 35,
          "minHpRatio": 0.35,
          "mostFood": "meat"
        },
        "note": ""
      },
      {
        "to": "nimb",
        "kind": "standard",
        "priority": 52,
        "conditions": {
          "minLevel": 4,
          "minFood": 5,
          "minHappiness": 45,
          "minHpRatio": 0.35
        },
        "note": "",
        "existingGate": true
      },
      {
        "to": "brim",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 5,
          "maxFood": 3,
          "maxHappiness": 25,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "nimb",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 5,
          "minFood": 3,
          "minHappiness": 25,
          "minHpRatio": 0.2
        },
        "note": ""
      }
    ],
    "lumel": [
      {
        "to": "luma",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 4,
          "minFood": 5,
          "minHappiness": 35,
          "minHpRatio": 0.35
        },
        "note": ""
      },
      {
        "to": "fluma",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 4,
          "minFood": 5,
          "minHappiness": 35,
          "minHpRatio": 0.35
        },
        "note": ""
      },
      {
        "to": "lum",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 4,
          "minFood": 5,
          "minHappiness": 45,
          "minHpRatio": 0.35
        },
        "note": ""
      },
      {
        "to": "brim",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 5,
          "maxFood": 3,
          "maxHappiness": 25,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "lum",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 5,
          "minFood": 3,
          "minHappiness": 25,
          "minHpRatio": 0.2
        },
        "note": ""
      }
    ],
    "embin": [
      {
        "to": "pum",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 4,
          "minFood": 5,
          "minHappiness": 35,
          "minHpRatio": 0.35,
          "mostFood": "meat"
        },
        "note": ""
      },
      {
        "to": "emb",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 4,
          "minFood": 5,
          "minHappiness": 45,
          "minHpRatio": 0.35
        },
        "note": ""
      },
      {
        "to": "brim",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 5,
          "maxFood": 3,
          "maxHappiness": 25,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "emb",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 5,
          "minFood": 3,
          "minHappiness": 25,
          "minHpRatio": 0.2
        },
        "note": ""
      }
    ],
    "belel": [
      {
        "to": "belus",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 4,
          "minFood": 5,
          "minHappiness": 45,
          "minHpRatio": 0.35
        },
        "note": ""
      },
      {
        "to": "brim",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 5,
          "maxFood": 3,
          "maxHappiness": 25,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "belus",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 5,
          "minFood": 3,
          "minHappiness": 25,
          "minHpRatio": 0.2
        },
        "note": ""
      }
    ],
    "bolbel": [
      {
        "to": "gela",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 4,
          "minFood": 5,
          "minHappiness": 35,
          "minHpRatio": 0.35
        },
        "note": ""
      },
      {
        "to": "bolb",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 4,
          "minFood": 5,
          "minHappiness": 45,
          "minHpRatio": 0.35
        },
        "note": ""
      },
      {
        "to": "brim",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 5,
          "maxFood": 3,
          "maxHappiness": 25,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "bolb",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 5,
          "minFood": 3,
          "minHappiness": 25,
          "minHpRatio": 0.2
        },
        "note": ""
      }
    ],
    "melar": [
      {
        "to": "meloom",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 65,
          "minHpRatio": 0.5
        },
        "note": ""
      },
      {
        "to": "zumboom",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 15,
          "maxFood": 20,
          "maxHappiness": 30,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "meloom",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 16,
          "minFood": 28,
          "minHappiness": 40,
          "minHpRatio": 0.3
        },
        "note": ""
      }
    ],
    "bolbar": [
      {
        "to": "porboom",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5,
          "minKillsAttribute": {
            "Plague": 12
          }
        },
        "note": ""
      },
      {
        "to": "lomboom",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5,
          "minKillsAttribute": {
            "Plague": 12
          }
        },
        "note": ""
      },
      {
        "to": "morbolm",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5
        },
        "note": ""
      },
      {
        "to": "bolboom",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 65,
          "minHpRatio": 0.5
        },
        "note": ""
      },
      {
        "to": "zumboom",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 15,
          "maxFood": 20,
          "maxHappiness": 30,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "bolboom",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 16,
          "minFood": 28,
          "minHappiness": 40,
          "minHpRatio": 0.3
        },
        "note": ""
      }
    ],
    "melor": [
      {
        "to": "embaro",
        "kind": "fusion",
        "priority": 80,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 70,
          "minHpRatio": 0.5,
          "requiresPartner": "embar"
        },
        "note": "",
        "partner": "embar"
      },
      {
        "to": "mubar",
        "kind": "dark",
        "priority": 70,
        "conditions": {
          "minLevel": 15,
          "minFood": 20,
          "minHpRatio": 0.5,
          "maxHappiness": 45,
          "minFaints": 2,
          "minDesperationTime": 8,
          "minCareMistakes": 2
        },
        "note": ""
      },
      {
        "to": "belolm",
        "kind": "dark",
        "priority": 70,
        "conditions": {
          "minLevel": 15,
          "minFood": 20,
          "minHpRatio": 0.5,
          "maxHappiness": 45,
          "minFaints": 2,
          "minDesperationTime": 8,
          "minCareMistakes": 2
        },
        "note": ""
      },
      {
        "to": "bolbolm",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5,
          "mostFood": "berry",
          "minKillsAttribute": {
            "Plague": 12
          }
        },
        "note": ""
      },
      {
        "to": "melolm",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 65,
          "minHpRatio": 0.5
        },
        "note": ""
      },
      {
        "to": "zumboom",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 15,
          "maxFood": 20,
          "maxHappiness": 30,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "melolm",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 16,
          "minFood": 28,
          "minHappiness": 40,
          "minHpRatio": 0.3
        },
        "note": ""
      }
    ],
    "embar": [
      {
        "to": "embaro",
        "kind": "fusion",
        "priority": 80,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 70,
          "minHpRatio": 0.5,
          "requiresPartner": "melor"
        },
        "note": "",
        "partner": "melor"
      },
      {
        "to": "pomolm",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5
        },
        "note": ""
      },
      {
        "to": "zimaro",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5,
          "mostFood": "fish"
        },
        "note": ""
      },
      {
        "to": "lumoom",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 65,
          "minHpRatio": 0.5
        },
        "note": ""
      },
      {
        "to": "zumboom",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 15,
          "maxFood": 20,
          "maxHappiness": 30,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "lumoom",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 16,
          "minFood": 28,
          "minHappiness": 40,
          "minHpRatio": 0.3
        },
        "note": ""
      }
    ],
    "porbar": [
      {
        "to": "porbolm",
        "kind": "fusion",
        "priority": 80,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 70,
          "minHpRatio": 0.5,
          "requiresPartner": "pumor"
        },
        "note": "",
        "partner": "pumor"
      },
      {
        "to": "bolbolm",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5,
          "mostFood": "berry"
        },
        "note": ""
      },
      {
        "to": "lomboom",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5
        },
        "note": ""
      },
      {
        "to": "porboom",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 65,
          "minHpRatio": 0.5
        },
        "note": ""
      },
      {
        "to": "zumboom",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 15,
          "maxFood": 20,
          "maxHappiness": 30,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "porboom",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 16,
          "minFood": 28,
          "minHappiness": 40,
          "minHpRatio": 0.3
        },
        "note": ""
      }
    ],
    "belar": [
      {
        "to": "gelolm",
        "kind": "dark",
        "priority": 70,
        "conditions": {
          "minLevel": 15,
          "minFood": 20,
          "minHpRatio": 0.5,
          "maxHappiness": 45,
          "minFaints": 2,
          "minDesperationTime": 8,
          "minCareMistakes": 2
        },
        "note": ""
      },
      {
        "to": "belaro",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5
        },
        "note": ""
      },
      {
        "to": "plubolm",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5,
          "mostFood": "berry",
          "minKillsAttribute": {
            "Pure": 12
          }
        },
        "note": ""
      },
      {
        "to": "belolm",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 65,
          "minHpRatio": 0.5
        },
        "note": ""
      },
      {
        "to": "mubaro",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 15,
          "maxFood": 20,
          "maxHappiness": 30,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "belolm",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 16,
          "minFood": 28,
          "minHappiness": 40,
          "minHpRatio": 0.3
        },
        "note": ""
      }
    ],
    "bolbor": [
      {
        "to": "bolbolm",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5,
          "mostFood": "berry",
          "minKillsAttribute": {
            "Plague": 12
          }
        },
        "note": ""
      },
      {
        "to": "lomboom",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5
        },
        "note": ""
      },
      {
        "to": "porboom",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 65,
          "minHpRatio": 0.5
        },
        "note": ""
      },
      {
        "to": "zumboom",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 15,
          "maxFood": 20,
          "maxHappiness": 30,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "porboom",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 16,
          "minFood": 28,
          "minHappiness": 40,
          "minHpRatio": 0.3
        },
        "note": ""
      }
    ],
    "whimar": [
      {
        "to": "belaro",
        "kind": "dark",
        "priority": 70,
        "conditions": {
          "minLevel": 15,
          "minFood": 20,
          "minHpRatio": 0.5,
          "maxHappiness": 45,
          "minFaints": 2,
          "minDesperationTime": 8,
          "minCareMistakes": 2
        },
        "note": ""
      },
      {
        "to": "blimoom",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5,
          "minKillsAttribute": {
            "Plague": 12
          }
        },
        "note": ""
      },
      {
        "to": "whimoom",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5,
          "minKillsAttribute": {
            "Plague": 12
          }
        },
        "note": ""
      },
      {
        "to": "halmolm",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 65,
          "minHpRatio": 0.5
        },
        "note": ""
      },
      {
        "to": "zumboom",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 15,
          "maxFood": 20,
          "maxHappiness": 30,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "halmolm",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 16,
          "minFood": 28,
          "minHappiness": 40,
          "minHpRatio": 0.3
        },
        "note": ""
      }
    ],
    "brimar": [
      {
        "to": "gelolm",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5
        },
        "note": ""
      },
      {
        "to": "pomoom",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5,
          "mostFood": "meat"
        },
        "note": ""
      },
      {
        "to": "belolm",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5
        },
        "note": ""
      },
      {
        "to": "morbaro",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5,
          "mostFood": "meat",
          "minKillsAttribute": {
            "Pure": 12
          }
        },
        "note": ""
      },
      {
        "to": "brimoom",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 65,
          "minHpRatio": 0.5
        },
        "note": ""
      },
      {
        "to": "zumboom",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 15,
          "maxFood": 20,
          "maxHappiness": 30,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "brimoom",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 16,
          "minFood": 28,
          "minHappiness": 40,
          "minHpRatio": 0.3
        },
        "note": ""
      }
    ],
    "mubar": [
      {
        "to": "mubolm",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5
        },
        "note": ""
      },
      {
        "to": "gelolm",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5
        },
        "note": ""
      },
      {
        "to": "pomoom",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5,
          "mostFood": "meat"
        },
        "note": ""
      },
      {
        "to": "belaro",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5
        },
        "note": ""
      },
      {
        "to": "fluman",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5
        },
        "note": ""
      },
      {
        "to": "belolm",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 65,
          "minHpRatio": 0.5
        },
        "note": ""
      },
      {
        "to": "zumboom",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 15,
          "maxFood": 20,
          "maxHappiness": 30,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "belolm",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 16,
          "minFood": 28,
          "minHappiness": 40,
          "minHpRatio": 0.3
        },
        "note": ""
      }
    ],
    "gelar": [
      {
        "to": "belolm",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5
        },
        "note": ""
      },
      {
        "to": "bolbaro",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5
        },
        "note": ""
      },
      {
        "to": "gelolm",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 65,
          "minHpRatio": 0.5
        },
        "note": ""
      },
      {
        "to": "zumboom",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 15,
          "maxFood": 20,
          "maxHappiness": 30,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "gelolm",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 16,
          "minFood": 28,
          "minHappiness": 40,
          "minHpRatio": 0.3
        },
        "note": ""
      }
    ],
    "zimar": [
      {
        "to": "embolm",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5
        },
        "note": ""
      },
      {
        "to": "pumolm",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5,
          "minKillsAttribute": {
            "Plague": 12
          }
        },
        "note": ""
      },
      {
        "to": "zimolm",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 65,
          "minHpRatio": 0.5
        },
        "note": ""
      },
      {
        "to": "zumboom",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 15,
          "maxFood": 20,
          "maxHappiness": 30,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "zimolm",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 16,
          "minFood": 28,
          "minHappiness": 40,
          "minHpRatio": 0.3
        },
        "note": ""
      }
    ],
    "morbar": [
      {
        "to": "geloom",
        "kind": "fusion",
        "priority": 80,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 70,
          "minHpRatio": 0.5,
          "requiresPartner": "gelan"
        },
        "note": "",
        "partner": "gelan"
      },
      {
        "to": "morboom",
        "kind": "fusion",
        "priority": 80,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 70,
          "minHpRatio": 0.5,
          "requiresPartner": "gelan"
        },
        "note": "",
        "partner": "gelan"
      },
      {
        "to": "pomoom",
        "kind": "dark",
        "priority": 70,
        "conditions": {
          "minLevel": 15,
          "minFood": 20,
          "minHpRatio": 0.5,
          "maxHappiness": 45,
          "minFaints": 2,
          "minDesperationTime": 8,
          "minCareMistakes": 2
        },
        "note": ""
      },
      {
        "to": "morbaro",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 65,
          "minHpRatio": 0.5
        },
        "note": ""
      },
      {
        "to": "zumboom",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 15,
          "maxFood": 20,
          "maxHappiness": 30,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "morbaro",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 16,
          "minFood": 28,
          "minHappiness": 40,
          "minHpRatio": 0.3
        },
        "note": ""
      }
    ],
    "flumar": [
      {
        "to": "pomoom",
        "kind": "dark",
        "priority": 70,
        "conditions": {
          "minLevel": 15,
          "minFood": 20,
          "minHpRatio": 0.5,
          "maxHappiness": 45,
          "minFaints": 2,
          "minDesperationTime": 8,
          "minCareMistakes": 2
        },
        "note": ""
      },
      {
        "to": "flumaro",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5,
          "mostFood": "meat",
          "minKillsAttribute": {
            "Plague": 12
          }
        },
        "note": ""
      },
      {
        "to": "pluboom",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5,
          "mostFood": "meat",
          "minKillsAttribute": {
            "Plague": 12
          }
        },
        "note": ""
      },
      {
        "to": "pomaro",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5,
          "mostFood": "meat",
          "minKillsAttribute": {
            "Plague": 12
          }
        },
        "note": ""
      },
      {
        "to": "flumoom",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 65,
          "minHpRatio": 0.5
        },
        "note": ""
      },
      {
        "to": "zumboom",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 15,
          "maxFood": 20,
          "maxHappiness": 30,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "flumoom",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 16,
          "minFood": 28,
          "minHappiness": 40,
          "minHpRatio": 0.3
        },
        "note": ""
      }
    ],
    "gelor": [
      {
        "to": "geloom",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5
        },
        "note": ""
      },
      {
        "to": "zumbolm",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5,
          "minKillsAttribute": {
            "Pure": 12
          }
        },
        "note": ""
      },
      {
        "to": "morbolm",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5,
          "minKillsAttribute": {
            "Pure": 12
          }
        },
        "note": ""
      },
      {
        "to": "bolbaro",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 65,
          "minHpRatio": 0.5
        },
        "note": ""
      },
      {
        "to": "zumboom",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 15,
          "maxFood": 20,
          "maxHappiness": 30,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "bolbaro",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 16,
          "minFood": 28,
          "minHappiness": 40,
          "minHpRatio": 0.3
        },
        "note": ""
      }
    ],
    "nimbar": [
      {
        "to": "volmoom",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5
        },
        "note": ""
      },
      {
        "to": "lumolm",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5,
          "mostFood": "fish"
        },
        "note": ""
      },
      {
        "to": "zimaro",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5,
          "mostFood": "fish"
        },
        "note": ""
      },
      {
        "to": "nimbolm",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 65,
          "minHpRatio": 0.5
        },
        "note": ""
      },
      {
        "to": "zumboom",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 15,
          "maxFood": 20,
          "maxHappiness": 30,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "nimbolm",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 16,
          "minFood": 28,
          "minHappiness": 40,
          "minHpRatio": 0.3
        },
        "note": ""
      }
    ],
    "lular": [
      {
        "to": "mubaro",
        "kind": "dark",
        "priority": 70,
        "conditions": {
          "minLevel": 15,
          "minFood": 20,
          "minHpRatio": 0.5,
          "maxHappiness": 45,
          "minFaints": 2,
          "minDesperationTime": 8,
          "minCareMistakes": 2
        },
        "note": ""
      },
      {
        "to": "volmoom",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5
        },
        "note": ""
      },
      {
        "to": "luloom",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 65,
          "minHpRatio": 0.5
        },
        "note": ""
      },
      {
        "to": "zumboom",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 15,
          "maxFood": 20,
          "maxHappiness": 30,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "luloom",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 16,
          "minFood": 28,
          "minHappiness": 40,
          "minHpRatio": 0.3
        },
        "note": ""
      }
    ],
    "nimbor": [
      {
        "to": "fluman",
        "kind": "dark",
        "priority": 70,
        "conditions": {
          "minLevel": 15,
          "minFood": 20,
          "minHpRatio": 0.5,
          "maxHappiness": 45,
          "minFaints": 2,
          "minDesperationTime": 8,
          "minCareMistakes": 2
        },
        "note": ""
      },
      {
        "to": "nimboom",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5,
          "minKillsAttribute": {
            "Pure": 8,
            "Feral": 8,
            "Plague": 8
          }
        },
        "note": ""
      },
      {
        "to": "nimbolm",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5,
          "mostFood": "berry"
        },
        "note": ""
      },
      {
        "to": "zimaro",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5,
          "mostFood": "fish"
        },
        "note": ""
      },
      {
        "to": "nimbaro",
        "kind": "standard",
        "priority": 52,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 65,
          "minHpRatio": 0.5
        },
        "note": "",
        "existingGate": true
      },
      {
        "to": "zumboom",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 15,
          "maxFood": 20,
          "maxHappiness": 30,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "nimbaro",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 16,
          "minFood": 28,
          "minHappiness": 40,
          "minHpRatio": 0.3
        },
        "note": ""
      }
    ],
    "pumor": [
      {
        "to": "shilard",
        "kind": "warden",
        "priority": 90,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 60,
          "minHpRatio": 0.4,
          "minBossesBeaten": 1,
          "item": "shellstone"
        },
        "note": ""
      },
      {
        "to": "porbolm",
        "kind": "fusion",
        "priority": 80,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 70,
          "minHpRatio": 0.5,
          "requiresPartner": "porbar"
        },
        "note": "",
        "partner": "porbar"
      },
      {
        "to": "gelolm",
        "kind": "dark",
        "priority": 70,
        "conditions": {
          "minLevel": 15,
          "minFood": 20,
          "minHpRatio": 0.5,
          "maxHappiness": 45,
          "minFaints": 2,
          "minDesperationTime": 8,
          "minCareMistakes": 2
        },
        "note": ""
      },
      {
        "to": "shiloom",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5,
          "mostFood": "berry",
          "minKillsAttribute": {
            "Plague": 12
          }
        },
        "note": ""
      },
      {
        "to": "marbaro",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5,
          "mostFood": "berry",
          "minKillsAttribute": {
            "Plague": 12
          }
        },
        "note": ""
      },
      {
        "to": "pumoom",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 65,
          "minHpRatio": 0.5
        },
        "note": ""
      },
      {
        "to": "zumboom",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 15,
          "maxFood": 20,
          "maxHappiness": 30,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "pumoom",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 16,
          "minFood": 28,
          "minHappiness": 40,
          "minHpRatio": 0.3
        },
        "note": ""
      }
    ],
    "pumum": [
      {
        "to": "bolboom",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5,
          "minKillsAttribute": {
            "Pure": 12
          }
        },
        "note": ""
      },
      {
        "to": "pumolm",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 65,
          "minHpRatio": 0.5
        },
        "note": ""
      },
      {
        "to": "zumboom",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 15,
          "maxFood": 20,
          "maxHappiness": 30,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "pumolm",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 16,
          "minFood": 28,
          "minHappiness": 40,
          "minHpRatio": 0.3
        },
        "note": ""
      }
    ],
    "mubor": [
      {
        "to": "belolm",
        "kind": "dark",
        "priority": 70,
        "conditions": {
          "minLevel": 15,
          "minFood": 20,
          "minHpRatio": 0.5,
          "maxHappiness": 45,
          "minFaints": 2,
          "minDesperationTime": 8,
          "minCareMistakes": 2
        },
        "note": ""
      },
      {
        "to": "zimoom",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5,
          "mostFood": "fish",
          "minKillsAttribute": {
            "Pure": 12
          }
        },
        "note": ""
      },
      {
        "to": "zimolm",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5,
          "mostFood": "fish",
          "minKillsAttribute": {
            "Pure": 12
          }
        },
        "note": ""
      },
      {
        "to": "embolm",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5,
          "minKillsAttribute": {
            "Pure": 12
          }
        },
        "note": ""
      },
      {
        "to": "muboom",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 65,
          "minHpRatio": 0.5
        },
        "note": ""
      },
      {
        "to": "zumboom",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 15,
          "maxFood": 20,
          "maxHappiness": 30,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "muboom",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 16,
          "minFood": 28,
          "minHappiness": 40,
          "minHpRatio": 0.3
        },
        "note": ""
      }
    ],
    "halmar": [
      {
        "to": "fluman",
        "kind": "dark",
        "priority": 70,
        "conditions": {
          "minLevel": 15,
          "minFood": 20,
          "minHpRatio": 0.5,
          "maxHappiness": 45,
          "minFaints": 2,
          "minDesperationTime": 8,
          "minCareMistakes": 2
        },
        "note": ""
      },
      {
        "to": "flumolm",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5
        },
        "note": ""
      },
      {
        "to": "halmolm",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 65,
          "minHpRatio": 0.5
        },
        "note": ""
      },
      {
        "to": "zumboom",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 15,
          "maxFood": 20,
          "maxHappiness": 30,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "halmolm",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 16,
          "minFood": 28,
          "minHappiness": 40,
          "minHpRatio": 0.3
        },
        "note": ""
      }
    ],
    "blimar": [
      {
        "to": "lumoom",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5,
          "minKillsAttribute": {
            "Pure": 12
          }
        },
        "note": ""
      },
      {
        "to": "pomolm",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5,
          "minKillsAttribute": {
            "Pure": 12
          }
        },
        "note": ""
      },
      {
        "to": "zimaro",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5,
          "mostFood": "fish",
          "minKillsAttribute": {
            "Pure": 12
          }
        },
        "note": ""
      },
      {
        "to": "nimbolm",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 65,
          "minHpRatio": 0.5
        },
        "note": ""
      },
      {
        "to": "zumboom",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 15,
          "maxFood": 20,
          "maxHappiness": 30,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "nimbolm",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 16,
          "minFood": 28,
          "minHappiness": 40,
          "minHpRatio": 0.3
        },
        "note": ""
      }
    ],
    "plubar": [
      {
        "to": "brimoom",
        "kind": "dark",
        "priority": 70,
        "conditions": {
          "minLevel": 15,
          "minFood": 20,
          "minHpRatio": 0.5,
          "maxHappiness": 45,
          "minFaints": 2,
          "minDesperationTime": 8,
          "minCareMistakes": 2
        },
        "note": ""
      },
      {
        "to": "brimorus",
        "kind": "dark",
        "priority": 70,
        "conditions": {
          "minLevel": 15,
          "minFood": 20,
          "minHpRatio": 0.5,
          "maxHappiness": 45,
          "minFaints": 2,
          "minDesperationTime": 8,
          "minCareMistakes": 2
        },
        "note": ""
      },
      {
        "to": "pomoom",
        "kind": "dark",
        "priority": 70,
        "conditions": {
          "minLevel": 15,
          "minFood": 20,
          "minHpRatio": 0.5,
          "maxHappiness": 45,
          "minFaints": 2,
          "minDesperationTime": 8,
          "minCareMistakes": 2
        },
        "note": ""
      },
      {
        "to": "nimboom",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5,
          "minKillsAttribute": {
            "Pure": 8,
            "Feral": 8,
            "Plague": 8
          }
        },
        "note": ""
      },
      {
        "to": "pomolm",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5,
          "minKillsAttribute": {
            "Pure": 12
          }
        },
        "note": ""
      },
      {
        "to": "pomaro",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5,
          "mostFood": "meat"
        },
        "note": ""
      },
      {
        "to": "pluboom",
        "kind": "standard",
        "priority": 52,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 65,
          "minHpRatio": 0.5
        },
        "note": "",
        "existingGate": true
      },
      {
        "to": "zumboom",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 15,
          "maxFood": 20,
          "maxHappiness": 30,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "pluboom",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 16,
          "minFood": 28,
          "minHappiness": 40,
          "minHpRatio": 0.3
        },
        "note": ""
      }
    ],
    "pomar": [
      {
        "to": "brimorus",
        "kind": "dark",
        "priority": 70,
        "conditions": {
          "minLevel": 15,
          "minFood": 20,
          "minHpRatio": 0.5,
          "maxHappiness": 45,
          "minFaints": 2,
          "minDesperationTime": 8,
          "minCareMistakes": 2
        },
        "note": ""
      },
      {
        "to": "pomoom",
        "kind": "dark",
        "priority": 70,
        "conditions": {
          "minLevel": 15,
          "minFood": 20,
          "minHpRatio": 0.5,
          "maxHappiness": 45,
          "minFaints": 2,
          "minDesperationTime": 8,
          "minCareMistakes": 2
        },
        "note": ""
      },
      {
        "to": "flumaro",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5,
          "mostFood": "meat"
        },
        "note": ""
      },
      {
        "to": "pluboom",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5,
          "mostFood": "meat"
        },
        "note": ""
      },
      {
        "to": "pomaro",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 65,
          "minHpRatio": 0.5
        },
        "note": ""
      },
      {
        "to": "zumboom",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 15,
          "maxFood": 20,
          "maxHappiness": 30,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "pomaro",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 16,
          "minFood": 28,
          "minHappiness": 40,
          "minHpRatio": 0.3
        },
        "note": ""
      }
    ],
    "blimor": [
      {
        "to": "whimoom",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5
        },
        "note": ""
      },
      {
        "to": "brimor",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5
        },
        "note": ""
      },
      {
        "to": "luloom",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5,
          "minKillsAttribute": {
            "Pure": 12
          }
        },
        "note": ""
      },
      {
        "to": "blimaro",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5
        },
        "note": ""
      },
      {
        "to": "blimoom",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 65,
          "minHpRatio": 0.5
        },
        "note": ""
      },
      {
        "to": "mubaro",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 15,
          "maxFood": 20,
          "maxHappiness": 30,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "blimoom",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 16,
          "minFood": 28,
          "minHappiness": 40,
          "minHpRatio": 0.3
        },
        "note": ""
      }
    ],
    "brimor": [
      {
        "to": "morbeld",
        "kind": "warden",
        "priority": 90,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 60,
          "minHpRatio": 0.4,
          "minBossesBeaten": 1,
          "item": "shellstone"
        },
        "note": ""
      },
      {
        "to": "flumolm",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5
        },
        "note": ""
      },
      {
        "to": "blimoom",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 65,
          "minHpRatio": 0.5
        },
        "note": ""
      },
      {
        "to": "zumboom",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 15,
          "maxFood": 20,
          "maxHappiness": 30,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "blimoom",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 16,
          "minFood": 28,
          "minHappiness": 40,
          "minHpRatio": 0.3
        },
        "note": ""
      }
    ],
    "lumar": [
      {
        "to": "blimaro",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 65,
          "minHpRatio": 0.5
        },
        "note": ""
      },
      {
        "to": "zumboom",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 15,
          "maxFood": 20,
          "maxHappiness": 30,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "blimaro",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 16,
          "minFood": 28,
          "minHappiness": 40,
          "minHpRatio": 0.3
        },
        "note": ""
      }
    ],
    "blimum": [
      {
        "to": "whimoom",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5
        },
        "note": ""
      },
      {
        "to": "whimolm",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5,
          "mostFood": "meat",
          "minKillsAttribute": {
            "Pure": 12
          }
        },
        "note": ""
      },
      {
        "to": "blimaro",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 65,
          "minHpRatio": 0.5
        },
        "note": ""
      },
      {
        "to": "zumboom",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 15,
          "maxFood": 20,
          "maxHappiness": 30,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "blimaro",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 16,
          "minFood": 28,
          "minHappiness": 40,
          "minHpRatio": 0.3
        },
        "note": ""
      }
    ],
    "gelum": [
      {
        "to": "marbaro",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5,
          "mostFood": "berry"
        },
        "note": ""
      },
      {
        "to": "marbolm",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 65,
          "minHpRatio": 0.5
        },
        "note": ""
      },
      {
        "to": "zumboom",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 15,
          "maxFood": 20,
          "maxHappiness": 30,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "marbolm",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 16,
          "minFood": 28,
          "minHappiness": 40,
          "minHpRatio": 0.3
        },
        "note": ""
      }
    ],
    "lumor": [
      {
        "to": "nimbolm",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5,
          "mostFood": "berry",
          "minKillsAttribute": {
            "Plague": 12
          }
        },
        "note": ""
      },
      {
        "to": "lumolm",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5,
          "mostFood": "fish",
          "minKillsAttribute": {
            "Plague": 12
          }
        },
        "note": ""
      },
      {
        "to": "zimaro",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5,
          "mostFood": "fish",
          "minKillsAttribute": {
            "Plague": 12
          }
        },
        "note": ""
      },
      {
        "to": "lumoom",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 65,
          "minHpRatio": 0.5
        },
        "note": ""
      },
      {
        "to": "zumboom",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 15,
          "maxFood": 20,
          "maxHappiness": 30,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "lumoom",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 16,
          "minFood": 28,
          "minHappiness": 40,
          "minHpRatio": 0.3
        },
        "note": ""
      }
    ],
    "zimor": [
      {
        "to": "muboom",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5,
          "mostFood": "fish",
          "minKillsAttribute": {
            "Plague": 12
          }
        },
        "note": ""
      },
      {
        "to": "nimbolm",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5,
          "mostFood": "berry"
        },
        "note": ""
      },
      {
        "to": "zimolm",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5,
          "mostFood": "fish",
          "minKillsAttribute": {
            "Plague": 12
          }
        },
        "note": ""
      },
      {
        "to": "zimaro",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 65,
          "minHpRatio": 0.5
        },
        "note": ""
      },
      {
        "to": "zumboom",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 15,
          "maxFood": 20,
          "maxHappiness": 30,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "zimaro",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 16,
          "minFood": 28,
          "minHappiness": 40,
          "minHpRatio": 0.3
        },
        "note": ""
      }
    ],
    "whimor": [
      {
        "to": "brimoom",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5,
          "mostFood": "meat",
          "minKillsAttribute": {
            "Plague": 12
          }
        },
        "note": ""
      },
      {
        "to": "blimaro",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5,
          "minKillsAttribute": {
            "Plague": 12
          }
        },
        "note": ""
      },
      {
        "to": "whimolm",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 65,
          "minHpRatio": 0.5
        },
        "note": ""
      },
      {
        "to": "zumboom",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 15,
          "maxFood": 20,
          "maxHappiness": 30,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "whimolm",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 16,
          "minFood": 28,
          "minHappiness": 40,
          "minHpRatio": 0.3
        },
        "note": ""
      }
    ],
    "zumbar": [
      {
        "to": "bolbaro",
        "kind": "dark",
        "priority": 70,
        "conditions": {
          "minLevel": 15,
          "minFood": 20,
          "minHpRatio": 0.5,
          "maxHappiness": 45,
          "minFaints": 2,
          "minDesperationTime": 8,
          "minCareMistakes": 2
        },
        "note": ""
      },
      {
        "to": "emboom",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5,
          "mostFood": "berry"
        },
        "note": ""
      },
      {
        "to": "nimboom",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5,
          "minKillsAttribute": {
            "Pure": 8,
            "Feral": 8,
            "Plague": 8
          }
        },
        "note": ""
      },
      {
        "to": "morbolm",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5,
          "minKillsAttribute": {
            "Plague": 12
          }
        },
        "note": ""
      },
      {
        "to": "zumbolm",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 65,
          "minHpRatio": 0.5
        },
        "note": ""
      },
      {
        "to": "zumboom",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 15,
          "maxFood": 20,
          "maxHappiness": 30,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "zumbolm",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 16,
          "minFood": 28,
          "minHappiness": 40,
          "minHpRatio": 0.3
        },
        "note": ""
      }
    ],
    "marbar": [
      {
        "to": "marboom",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5,
          "mostFood": "berry",
          "minKillsAttribute": {
            "Plague": 12
          }
        },
        "note": ""
      },
      {
        "to": "porboom",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5,
          "minKillsAttribute": {
            "Plague": 12
          }
        },
        "note": ""
      },
      {
        "to": "marbaro",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5,
          "mostFood": "berry"
        },
        "note": ""
      },
      {
        "to": "lomboom",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5,
          "minKillsAttribute": {
            "Plague": 12
          }
        },
        "note": ""
      },
      {
        "to": "morbolm",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5
        },
        "note": ""
      },
      {
        "to": "marbolm",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 65,
          "minHpRatio": 0.5
        },
        "note": ""
      },
      {
        "to": "zumboom",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 15,
          "maxFood": 20,
          "maxHappiness": 30,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "marbolm",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 16,
          "minFood": 28,
          "minHappiness": 40,
          "minHpRatio": 0.3
        },
        "note": ""
      }
    ],
    "lombar": [
      {
        "to": "lomboom",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5,
          "minKillsAttribute": {
            "Plague": 12
          }
        },
        "note": ""
      },
      {
        "to": "morbolm",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5
        },
        "note": ""
      },
      {
        "to": "bolboom",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 65,
          "minHpRatio": 0.5
        },
        "note": ""
      },
      {
        "to": "zumboom",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 15,
          "maxFood": 20,
          "maxHappiness": 30,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "bolboom",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 16,
          "minFood": 28,
          "minHappiness": 40,
          "minHpRatio": 0.3
        },
        "note": ""
      }
    ],
    "bolbum": [
      {
        "to": "geloom",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5
        },
        "note": ""
      },
      {
        "to": "nimboom",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5,
          "minKillsAttribute": {
            "Pure": 8,
            "Feral": 8,
            "Plague": 8
          }
        },
        "note": ""
      },
      {
        "to": "zumbolm",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5,
          "minKillsAttribute": {
            "Pure": 12
          }
        },
        "note": ""
      },
      {
        "to": "morbolm",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5,
          "minKillsAttribute": {
            "Pure": 12
          }
        },
        "note": ""
      },
      {
        "to": "bolbaro",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 65,
          "minHpRatio": 0.5
        },
        "note": ""
      },
      {
        "to": "zumboom",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 15,
          "maxFood": 20,
          "maxHappiness": 30,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "bolbaro",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 16,
          "minFood": 28,
          "minHappiness": 40,
          "minHpRatio": 0.3
        },
        "note": ""
      }
    ],
    "belor": [
      {
        "to": "gelolm",
        "kind": "dark",
        "priority": 70,
        "conditions": {
          "minLevel": 15,
          "minFood": 20,
          "minHpRatio": 0.5,
          "maxHappiness": 45,
          "minFaints": 2,
          "minDesperationTime": 8,
          "minCareMistakes": 2
        },
        "note": ""
      },
      {
        "to": "shiloom",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5,
          "mostFood": "berry",
          "minKillsAttribute": {
            "Plague": 12
          }
        },
        "note": ""
      },
      {
        "to": "pumaro",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 65,
          "minHpRatio": 0.5
        },
        "note": ""
      },
      {
        "to": "zumboom",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 15,
          "maxFood": 20,
          "maxHappiness": 30,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "pumaro",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 16,
          "minFood": 28,
          "minHappiness": 40,
          "minHpRatio": 0.3
        },
        "note": ""
      }
    ],
    "flumor": [
      {
        "to": "flumar",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5,
          "mostFood": "meat",
          "minKillsAttribute": {
            "Pure": 12
          }
        },
        "note": ""
      },
      {
        "to": "pluboom",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5,
          "mostFood": "meat"
        },
        "note": ""
      },
      {
        "to": "flumaro",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 65,
          "minHpRatio": 0.5
        },
        "note": ""
      },
      {
        "to": "zumboom",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 15,
          "maxFood": 20,
          "maxHappiness": 30,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "flumaro",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 16,
          "minFood": 28,
          "minHappiness": 40,
          "minHpRatio": 0.3
        },
        "note": ""
      }
    ],
    "halmor": [
      {
        "to": "brimum",
        "kind": "dark",
        "priority": 70,
        "conditions": {
          "minLevel": 15,
          "minFood": 20,
          "minHpRatio": 0.5,
          "maxHappiness": 45,
          "minFaints": 2,
          "minDesperationTime": 8,
          "minCareMistakes": 2
        },
        "note": ""
      },
      {
        "to": "halmoom",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5,
          "minKillsAttribute": {
            "Plague": 12
          }
        },
        "note": ""
      },
      {
        "to": "shiloom",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5,
          "mostFood": "berry",
          "minKillsAttribute": {
            "Plague": 12
          }
        },
        "note": ""
      },
      {
        "to": "nimbolm",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5,
          "mostFood": "berry"
        },
        "note": ""
      },
      {
        "to": "volmoom",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5
        },
        "note": ""
      },
      {
        "to": "nimbaro",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5,
          "mostFood": "berry"
        },
        "note": ""
      },
      {
        "to": "blimolm",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 65,
          "minHpRatio": 0.5
        },
        "note": ""
      },
      {
        "to": "zumboom",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 15,
          "maxFood": 20,
          "maxHappiness": 30,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "blimolm",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 16,
          "minFood": 28,
          "minHappiness": 40,
          "minHpRatio": 0.3
        },
        "note": ""
      }
    ],
    "bliman": [
      {
        "to": "brimoom",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5,
          "mostFood": "meat",
          "minKillsAttribute": {
            "Plague": 12
          }
        },
        "note": ""
      },
      {
        "to": "luloom",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5
        },
        "note": ""
      },
      {
        "to": "blimaro",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5,
          "minKillsAttribute": {
            "Plague": 12
          }
        },
        "note": ""
      },
      {
        "to": "blimolm",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 65,
          "minHpRatio": 0.5
        },
        "note": ""
      },
      {
        "to": "zumboom",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 15,
          "maxFood": 20,
          "maxHappiness": 30,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "blimolm",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 16,
          "minFood": 28,
          "minHappiness": 40,
          "minHpRatio": 0.3
        },
        "note": ""
      }
    ],
    "brimum": [
      {
        "to": "fluman",
        "kind": "dark",
        "priority": 70,
        "conditions": {
          "minLevel": 15,
          "minFood": 20,
          "minHpRatio": 0.5,
          "maxHappiness": 45,
          "minFaints": 2,
          "minDesperationTime": 8,
          "minCareMistakes": 2
        },
        "note": ""
      },
      {
        "to": "brimolm",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5
        },
        "note": ""
      },
      {
        "to": "nimbaro",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5,
          "mostFood": "berry",
          "minKillsAttribute": {
            "Pure": 12
          }
        },
        "note": ""
      },
      {
        "to": "blimolm",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 65,
          "minHpRatio": 0.5
        },
        "note": ""
      },
      {
        "to": "mubaro",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 15,
          "maxFood": 20,
          "maxHappiness": 30,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "blimolm",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 16,
          "minFood": 28,
          "minHappiness": 40,
          "minHpRatio": 0.3
        },
        "note": ""
      }
    ],
    "whimum": [
      {
        "to": "blimoom",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5,
          "minKillsAttribute": {
            "Pure": 12
          }
        },
        "note": ""
      },
      {
        "to": "brimoom",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5,
          "mostFood": "meat"
        },
        "note": ""
      },
      {
        "to": "whimolm",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5,
          "mostFood": "meat",
          "minKillsAttribute": {
            "Pure": 12
          }
        },
        "note": ""
      },
      {
        "to": "blimaro",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5
        },
        "note": ""
      },
      {
        "to": "whimoom",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 65,
          "minHpRatio": 0.5
        },
        "note": ""
      },
      {
        "to": "zumboom",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 15,
          "maxFood": 20,
          "maxHappiness": 30,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "whimoom",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 16,
          "minFood": 28,
          "minHappiness": 40,
          "minHpRatio": 0.3
        },
        "note": ""
      }
    ],
    "plubor": [
      {
        "to": "flumaro",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5,
          "mostFood": "meat",
          "minKillsAttribute": {
            "Plague": 12
          }
        },
        "note": ""
      },
      {
        "to": "pluboom",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5,
          "mostFood": "meat",
          "minKillsAttribute": {
            "Plague": 12
          }
        },
        "note": ""
      },
      {
        "to": "pomaro",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5,
          "mostFood": "meat",
          "minKillsAttribute": {
            "Plague": 12
          }
        },
        "note": ""
      },
      {
        "to": "flumoom",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 65,
          "minHpRatio": 0.5
        },
        "note": ""
      },
      {
        "to": "zumboom",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 15,
          "maxFood": 20,
          "maxHappiness": 30,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "flumoom",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 16,
          "minFood": 28,
          "minHappiness": 40,
          "minHpRatio": 0.3
        },
        "note": ""
      }
    ],
    "nimbum": [
      {
        "to": "halmoom",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5,
          "minKillsAttribute": {
            "Plague": 12
          }
        },
        "note": ""
      },
      {
        "to": "volmoom",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5
        },
        "note": ""
      },
      {
        "to": "morbolm",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5,
          "minKillsAttribute": {
            "Plague": 12
          }
        },
        "note": ""
      },
      {
        "to": "lumolm",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5,
          "mostFood": "fish"
        },
        "note": ""
      },
      {
        "to": "nimbolm",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 65,
          "minHpRatio": 0.5
        },
        "note": ""
      },
      {
        "to": "mubaro",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 15,
          "maxFood": 20,
          "maxHappiness": 30,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "nimbolm",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 16,
          "minFood": 28,
          "minHappiness": 40,
          "minHpRatio": 0.3
        },
        "note": ""
      }
    ],
    "lumum": [
      {
        "to": "pomoom",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5,
          "mostFood": "meat",
          "minKillsAttribute": {
            "Plague": 12
          }
        },
        "note": ""
      },
      {
        "to": "pluboom",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5,
          "mostFood": "meat",
          "minKillsAttribute": {
            "Plague": 12
          }
        },
        "note": ""
      },
      {
        "to": "lumoom",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5
        },
        "note": ""
      },
      {
        "to": "pomolm",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5
        },
        "note": ""
      },
      {
        "to": "bolboom",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 65,
          "minHpRatio": 0.5
        },
        "note": ""
      },
      {
        "to": "zumboom",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 15,
          "maxFood": 20,
          "maxHappiness": 30,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "bolboom",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 16,
          "minFood": 28,
          "minHappiness": 40,
          "minHpRatio": 0.3
        },
        "note": ""
      }
    ],
    "volmar": [
      {
        "to": "mubaro",
        "kind": "dark",
        "priority": 70,
        "conditions": {
          "minLevel": 15,
          "minFood": 20,
          "minHpRatio": 0.5,
          "maxHappiness": 45,
          "minFaints": 2,
          "minDesperationTime": 8,
          "minCareMistakes": 2
        },
        "note": ""
      },
      {
        "to": "bolboom",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5,
          "minKillsAttribute": {
            "Pure": 12
          }
        },
        "note": ""
      },
      {
        "to": "halmoom",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5
        },
        "note": ""
      },
      {
        "to": "plubar",
        "kind": "recover",
        "priority": 57,
        "conditions": {
          "minLevel": 10,
          "minFood": 22,
          "minHappiness": 70,
          "minHpRatio": 0.5
        },
        "note": "",
        "existingGate": true
      },
      {
        "to": "volmoom",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 65,
          "minHpRatio": 0.5
        },
        "note": ""
      },
      {
        "to": "zumboom",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 15,
          "maxFood": 20,
          "maxHappiness": 30,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "volmoom",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 16,
          "minFood": 28,
          "minHappiness": 40,
          "minHpRatio": 0.3
        },
        "note": ""
      }
    ],
    "belum": [
      {
        "to": "beloom",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5,
          "minKillsAttribute": {
            "Pure": 12
          }
        },
        "note": ""
      },
      {
        "to": "fluman",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5
        },
        "note": ""
      },
      {
        "to": "belaro",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 65,
          "minHpRatio": 0.5
        },
        "note": ""
      },
      {
        "to": "zumboom",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 15,
          "maxFood": 20,
          "maxHappiness": 30,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "belaro",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 16,
          "minFood": 28,
          "minHappiness": 40,
          "minHpRatio": 0.3
        },
        "note": ""
      }
    ],
    "zimum": [
      {
        "to": "muboom",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5,
          "mostFood": "fish",
          "minKillsAttribute": {
            "Pure": 12
          }
        },
        "note": ""
      },
      {
        "to": "zimoom",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5,
          "mostFood": "fish",
          "minKillsAttribute": {
            "Pure": 12
          }
        },
        "note": ""
      },
      {
        "to": "embolm",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5,
          "minKillsAttribute": {
            "Pure": 12
          }
        },
        "note": ""
      },
      {
        "to": "pumolm",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 65,
          "minHpRatio": 0.5
        },
        "note": ""
      },
      {
        "to": "zumboom",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 15,
          "maxFood": 20,
          "maxHappiness": 30,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "pumolm",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 16,
          "minFood": 28,
          "minHappiness": 40,
          "minHpRatio": 0.3
        },
        "note": ""
      }
    ],
    "belan": [
      {
        "to": "belaro",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5,
          "minKillsAttribute": {
            "Plague": 12
          }
        },
        "note": ""
      },
      {
        "to": "plubolm",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5,
          "mostFood": "berry"
        },
        "note": ""
      },
      {
        "to": "morbolm",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 65,
          "minHpRatio": 0.5
        },
        "note": ""
      },
      {
        "to": "zumboom",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 15,
          "maxFood": 20,
          "maxHappiness": 30,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "morbolm",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 16,
          "minFood": 28,
          "minHappiness": 40,
          "minHpRatio": 0.3
        },
        "note": ""
      }
    ],
    "mubum": [
      {
        "to": "fluman",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5
        },
        "note": ""
      },
      {
        "to": "mubaro",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 65,
          "minHpRatio": 0.5
        },
        "note": ""
      },
      {
        "to": "zumboom",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 15,
          "maxFood": 20,
          "maxHappiness": 30,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "mubaro",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 16,
          "minFood": 28,
          "minHappiness": 40,
          "minHpRatio": 0.3
        },
        "note": ""
      }
    ],
    "flumum": [
      {
        "to": "mubolm",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5
        },
        "note": ""
      },
      {
        "to": "zumboom",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 65,
          "minHpRatio": 0.5
        },
        "note": ""
      },
      {
        "to": "whimoom",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 15,
          "maxFood": 20,
          "maxHappiness": 30,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "mubaro",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 15,
          "maxFood": 20,
          "maxHappiness": 30,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "zumboom",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 16,
          "minFood": 28,
          "minHappiness": 40,
          "minHpRatio": 0.3
        },
        "note": ""
      }
    ],
    "marbor": [
      {
        "to": "emboom",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5,
          "mostFood": "berry",
          "minKillsAttribute": {
            "Pure": 12
          }
        },
        "note": ""
      },
      {
        "to": "marboom",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 65,
          "minHpRatio": 0.5
        },
        "note": ""
      },
      {
        "to": "zumboom",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 15,
          "maxFood": 20,
          "maxHappiness": 30,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "marboom",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 16,
          "minFood": 28,
          "minHappiness": 40,
          "minHpRatio": 0.3
        },
        "note": ""
      }
    ],
    "zumbor": [
      {
        "to": "bolbaro",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5
        },
        "note": ""
      },
      {
        "to": "zumboom",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 65,
          "minHpRatio": 0.5
        },
        "note": ""
      },
      {
        "to": "mubaro",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 15,
          "maxFood": 20,
          "maxHappiness": 30,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "zumboom",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 16,
          "minFood": 28,
          "minHappiness": 40,
          "minHpRatio": 0.3
        },
        "note": ""
      }
    ],
    "muban": [
      {
        "to": "muboom",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5,
          "mostFood": "fish"
        },
        "note": ""
      },
      {
        "to": "zimoom",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5,
          "mostFood": "fish"
        },
        "note": ""
      },
      {
        "to": "embolm",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5
        },
        "note": ""
      },
      {
        "to": "zimolm",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 65,
          "minHpRatio": 0.5
        },
        "note": ""
      },
      {
        "to": "zumboom",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 15,
          "maxFood": 20,
          "maxHappiness": 30,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "zimolm",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 16,
          "minFood": 28,
          "minHappiness": 40,
          "minHpRatio": 0.3
        },
        "note": ""
      }
    ],
    "embor": [
      {
        "to": "muboom",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5,
          "mostFood": "fish"
        },
        "note": ""
      },
      {
        "to": "zimoom",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5,
          "mostFood": "fish"
        },
        "note": ""
      },
      {
        "to": "zimolm",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5,
          "mostFood": "fish"
        },
        "note": ""
      },
      {
        "to": "embolm",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5
        },
        "note": ""
      },
      {
        "to": "zimaro",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5,
          "mostFood": "fish",
          "minKillsAttribute": {
            "Plague": 12
          }
        },
        "note": ""
      },
      {
        "to": "bolboom",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 65,
          "minHpRatio": 0.5
        },
        "note": ""
      },
      {
        "to": "zumboom",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 15,
          "maxFood": 20,
          "maxHappiness": 30,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "bolboom",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 16,
          "minFood": 28,
          "minHappiness": 40,
          "minHpRatio": 0.3
        },
        "note": ""
      }
    ],
    "puman": [
      {
        "to": "pumol",
        "kind": "mode",
        "priority": 75,
        "conditions": {
          "minLevel": 15,
          "minHappiness": 70,
          "minHpRatio": 0.5
        },
        "note": ""
      },
      {
        "to": "gelolm",
        "kind": "dark",
        "priority": 70,
        "conditions": {
          "minLevel": 15,
          "minFood": 20,
          "minHpRatio": 0.5,
          "maxHappiness": 45,
          "minFaints": 2,
          "minDesperationTime": 8,
          "minCareMistakes": 2
        },
        "note": ""
      },
      {
        "to": "pumoom",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5,
          "minKillsAttribute": {
            "Plague": 12
          }
        },
        "note": ""
      },
      {
        "to": "pumaro",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 65,
          "minHpRatio": 0.5
        },
        "note": ""
      },
      {
        "to": "zumboom",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 15,
          "maxFood": 20,
          "maxHappiness": 30,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "pumaro",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 16,
          "minFood": 28,
          "minHappiness": 40,
          "minHpRatio": 0.3
        },
        "note": ""
      }
    ],
    "pumol": [
      {
        "to": "puman",
        "kind": "mode",
        "priority": 75,
        "conditions": {
          "minLevel": 15,
          "minHappiness": 70,
          "minHpRatio": 0.5
        },
        "note": ""
      },
      {
        "to": "nimbaro",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5,
          "mostFood": "berry",
          "minKillsAttribute": {
            "Pure": 12
          }
        },
        "note": ""
      },
      {
        "to": "gelolm",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 65,
          "minHpRatio": 0.5
        },
        "note": ""
      },
      {
        "to": "zumboom",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 15,
          "maxFood": 20,
          "maxHappiness": 30,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "gelolm",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 16,
          "minFood": 28,
          "minHappiness": 40,
          "minHpRatio": 0.3
        },
        "note": ""
      }
    ],
    "fluman": [
      {
        "to": "halmolm",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5,
          "minKillsAttribute": {
            "Pure": 12
          }
        },
        "note": ""
      },
      {
        "to": "belaro",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 65,
          "minHpRatio": 0.5
        },
        "note": ""
      },
      {
        "to": "zumboom",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 15,
          "maxFood": 20,
          "maxHappiness": 30,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "belaro",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 16,
          "minFood": 28,
          "minHappiness": 40,
          "minHpRatio": 0.3
        },
        "note": ""
      }
    ],
    "luman": [
      {
        "to": "volmoom",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5,
          "minKillsAttribute": {
            "Plague": 12
          }
        },
        "note": ""
      },
      {
        "to": "morbolm",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5
        },
        "note": ""
      },
      {
        "to": "luloom",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5,
          "minKillsAttribute": {
            "Plague": 12
          }
        },
        "note": ""
      },
      {
        "to": "embaro",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5
        },
        "note": ""
      },
      {
        "to": "lumoom",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 65,
          "minHpRatio": 0.5
        },
        "note": ""
      },
      {
        "to": "mubaro",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 15,
          "maxFood": 20,
          "maxHappiness": 30,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "lumoom",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 16,
          "minFood": 28,
          "minHappiness": 40,
          "minHpRatio": 0.3
        },
        "note": ""
      }
    ],
    "gelan": [
      {
        "to": "geloom",
        "kind": "fusion",
        "priority": 80,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 70,
          "minHpRatio": 0.5,
          "requiresPartner": "morbar"
        },
        "note": "",
        "partner": "morbar"
      },
      {
        "to": "morboom",
        "kind": "fusion",
        "priority": 80,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 70,
          "minHpRatio": 0.5,
          "requiresPartner": "morbar"
        },
        "note": "",
        "partner": "morbar"
      },
      {
        "to": "bolbaro",
        "kind": "dark",
        "priority": 70,
        "conditions": {
          "minLevel": 15,
          "minFood": 20,
          "minHpRatio": 0.5,
          "maxHappiness": 45,
          "minFaints": 2,
          "minDesperationTime": 8,
          "minCareMistakes": 2
        },
        "note": ""
      },
      {
        "to": "geloom",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 65,
          "minHpRatio": 0.5
        },
        "note": ""
      },
      {
        "to": "zumboom",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 15,
          "maxFood": 20,
          "maxHappiness": 30,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "geloom",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 16,
          "minFood": 28,
          "minHappiness": 40,
          "minHpRatio": 0.3
        },
        "note": ""
      }
    ],
    "bolban": [
      {
        "to": "marboom",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5,
          "mostFood": "berry",
          "minKillsAttribute": {
            "Plague": 12
          }
        },
        "note": ""
      },
      {
        "to": "marbaro",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5,
          "mostFood": "berry"
        },
        "note": ""
      },
      {
        "to": "plubolm",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5,
          "mostFood": "berry"
        },
        "note": ""
      },
      {
        "to": "marbolm",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 65,
          "minHpRatio": 0.5
        },
        "note": ""
      },
      {
        "to": "zumboom",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 15,
          "maxFood": 20,
          "maxHappiness": 30,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "marbolm",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 16,
          "minFood": 28,
          "minHappiness": 40,
          "minHpRatio": 0.3
        },
        "note": ""
      }
    ],
    "whiman": [
      {
        "to": "blimoom",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5,
          "minKillsAttribute": {
            "Plague": 12
          }
        },
        "note": ""
      },
      {
        "to": "brimoom",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5,
          "mostFood": "meat",
          "minKillsAttribute": {
            "Plague": 12
          }
        },
        "note": ""
      },
      {
        "to": "pluboom",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5,
          "mostFood": "meat",
          "minKillsAttribute": {
            "Plague": 12
          }
        },
        "note": ""
      },
      {
        "to": "luloom",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5,
          "minKillsAttribute": {
            "Plague": 12
          }
        },
        "note": ""
      },
      {
        "to": "blimaro",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5,
          "minKillsAttribute": {
            "Plague": 12
          }
        },
        "note": ""
      },
      {
        "to": "lumaro",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 65,
          "minHpRatio": 0.5
        },
        "note": ""
      },
      {
        "to": "mubaro",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 15,
          "maxFood": 20,
          "maxHappiness": 30,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "lumaro",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 16,
          "minFood": 28,
          "minHappiness": 40,
          "minHpRatio": 0.3
        },
        "note": ""
      }
    ],
    "lumol": [
      {
        "to": "blimolm",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5,
          "minKillsAttribute": {
            "Plague": 12
          }
        },
        "note": ""
      },
      {
        "to": "lumaro",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 65,
          "minHpRatio": 0.5
        },
        "note": ""
      },
      {
        "to": "zumboom",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 15,
          "maxFood": 20,
          "maxHappiness": 30,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "lumaro",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 16,
          "minFood": 28,
          "minHappiness": 40,
          "minHpRatio": 0.3
        },
        "note": ""
      }
    ],
    "ziman": [
      {
        "to": "zimoom",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5,
          "mostFood": "fish",
          "minKillsAttribute": {
            "Plague": 12
          }
        },
        "note": ""
      },
      {
        "to": "zimolm",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5,
          "mostFood": "fish",
          "minKillsAttribute": {
            "Plague": 12
          }
        },
        "note": ""
      },
      {
        "to": "muboom",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 65,
          "minHpRatio": 0.5
        },
        "note": ""
      },
      {
        "to": "zumboom",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 15,
          "maxFood": 20,
          "maxHappiness": 30,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "muboom",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 16,
          "minFood": 28,
          "minHappiness": 40,
          "minHpRatio": 0.3
        },
        "note": ""
      }
    ],
    "marbum": [
      {
        "to": "marboom",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5,
          "mostFood": "berry",
          "minKillsAttribute": {
            "Plague": 12
          }
        },
        "note": ""
      },
      {
        "to": "emboom",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5,
          "mostFood": "berry",
          "minKillsAttribute": {
            "Plague": 12
          }
        },
        "note": ""
      },
      {
        "to": "marbolm",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5,
          "mostFood": "berry"
        },
        "note": ""
      },
      {
        "to": "morbolm",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5
        },
        "note": ""
      },
      {
        "to": "plubolm",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5,
          "mostFood": "berry"
        },
        "note": ""
      },
      {
        "to": "marbaro",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 65,
          "minHpRatio": 0.5
        },
        "note": ""
      },
      {
        "to": "zumboom",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 15,
          "maxFood": 20,
          "maxHappiness": 30,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "marbaro",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 16,
          "minFood": 28,
          "minHappiness": 40,
          "minHpRatio": 0.3
        },
        "note": ""
      }
    ],
    "embum": [
      {
        "to": "zumbolm",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5,
          "minKillsAttribute": {
            "Plague": 12
          }
        },
        "note": ""
      },
      {
        "to": "morbolm",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5,
          "minKillsAttribute": {
            "Plague": 12
          }
        },
        "note": ""
      },
      {
        "to": "embaro",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5
        },
        "note": ""
      },
      {
        "to": "pumolm",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5,
          "minKillsAttribute": {
            "Plague": 12
          }
        },
        "note": ""
      },
      {
        "to": "pomolm",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5,
          "minKillsAttribute": {
            "Plague": 12
          }
        },
        "note": ""
      },
      {
        "to": "zimaro",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5,
          "mostFood": "fish"
        },
        "note": ""
      },
      {
        "to": "emboom",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 65,
          "minHpRatio": 0.5
        },
        "note": ""
      },
      {
        "to": "zumboom",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 15,
          "maxFood": 20,
          "maxHappiness": 30,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "emboom",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 16,
          "minFood": 28,
          "minHappiness": 40,
          "minHpRatio": 0.3
        },
        "note": ""
      }
    ],
    "blimol": [
      {
        "to": "blimaro",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 65,
          "minHpRatio": 0.5
        },
        "note": ""
      },
      {
        "to": "mubaro",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 15,
          "maxFood": 20,
          "maxHappiness": 30,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "blimaro",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 16,
          "minFood": 28,
          "minHappiness": 40,
          "minHpRatio": 0.3
        },
        "note": ""
      }
    ],
    "pomor": [
      {
        "to": "nimbolm",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5,
          "mostFood": "berry",
          "minKillsAttribute": {
            "Pure": 12
          }
        },
        "note": ""
      },
      {
        "to": "pluboom",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5,
          "mostFood": "meat"
        },
        "note": ""
      },
      {
        "to": "pomolm",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5,
          "minKillsAttribute": {
            "Pure": 12
          }
        },
        "note": ""
      },
      {
        "to": "pomaro",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5,
          "mostFood": "meat"
        },
        "note": ""
      },
      {
        "to": "pomoom",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 65,
          "minHpRatio": 0.5
        },
        "note": ""
      },
      {
        "to": "zumboom",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 15,
          "maxFood": 20,
          "maxHappiness": 30,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "pomoom",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 16,
          "minFood": 28,
          "minHappiness": 40,
          "minHpRatio": 0.3
        },
        "note": ""
      }
    ],
    "morbor": [
      {
        "to": "pomoom",
        "kind": "dark",
        "priority": 70,
        "conditions": {
          "minLevel": 15,
          "minFood": 20,
          "minHpRatio": 0.5,
          "maxHappiness": 45,
          "minFaints": 2,
          "minDesperationTime": 8,
          "minCareMistakes": 2
        },
        "note": ""
      },
      {
        "to": "flumaro",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5,
          "mostFood": "meat",
          "minKillsAttribute": {
            "Plague": 12
          }
        },
        "note": ""
      },
      {
        "to": "pluboom",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5,
          "mostFood": "meat",
          "minKillsAttribute": {
            "Plague": 12
          }
        },
        "note": ""
      },
      {
        "to": "pomolm",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5
        },
        "note": ""
      },
      {
        "to": "pomaro",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5,
          "mostFood": "meat",
          "minKillsAttribute": {
            "Plague": 12
          }
        },
        "note": ""
      },
      {
        "to": "morbolm",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 65,
          "minHpRatio": 0.5
        },
        "note": ""
      },
      {
        "to": "zumboom",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 15,
          "maxFood": 20,
          "maxHappiness": 30,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "morbolm",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 16,
          "minFood": 28,
          "minHappiness": 40,
          "minHpRatio": 0.3
        },
        "note": ""
      }
    ],
    "melum": [
      {
        "to": "bolbolm",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5,
          "mostFood": "berry",
          "minKillsAttribute": {
            "Plague": 12
          }
        },
        "note": ""
      },
      {
        "to": "nimbolm",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5,
          "mostFood": "berry"
        },
        "note": ""
      },
      {
        "to": "morbolm",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5,
          "minKillsAttribute": {
            "Plague": 12
          }
        },
        "note": ""
      },
      {
        "to": "embaro",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5
        },
        "note": ""
      },
      {
        "to": "melolm",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 65,
          "minHpRatio": 0.5
        },
        "note": ""
      },
      {
        "to": "zumboom",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 15,
          "maxFood": 20,
          "maxHappiness": 30,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "melolm",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 16,
          "minFood": 28,
          "minHappiness": 40,
          "minHpRatio": 0.3
        },
        "note": ""
      }
    ],
    "mubol": [
      {
        "to": "gelolm",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5
        },
        "note": ""
      },
      {
        "to": "belolm",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5
        },
        "note": ""
      },
      {
        "to": "belaro",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5
        },
        "note": ""
      },
      {
        "to": "belomar",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5
        },
        "note": ""
      },
      {
        "to": "mubolm",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 65,
          "minHpRatio": 0.5
        },
        "note": ""
      },
      {
        "to": "mubaro",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 15,
          "maxFood": 20,
          "maxHappiness": 30,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "mubolm",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 16,
          "minFood": 28,
          "minHappiness": 40,
          "minHpRatio": 0.3
        },
        "note": ""
      }
    ],
    "plubum": [
      {
        "to": "emboom",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5,
          "mostFood": "berry",
          "minKillsAttribute": {
            "Pure": 12
          }
        },
        "note": ""
      },
      {
        "to": "plubolm",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5,
          "mostFood": "berry",
          "minKillsAttribute": {
            "Pure": 12
          }
        },
        "note": ""
      },
      {
        "to": "marboom",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 65,
          "minHpRatio": 0.5
        },
        "note": ""
      },
      {
        "to": "zumboom",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 15,
          "maxFood": 20,
          "maxHappiness": 30,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "marboom",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 16,
          "minFood": 28,
          "minHappiness": 40,
          "minHpRatio": 0.3
        },
        "note": ""
      }
    ],
    "marban": [
      {
        "to": "plubolm",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5,
          "mostFood": "berry",
          "minKillsAttribute": {
            "Plague": 12
          }
        },
        "note": ""
      },
      {
        "to": "emboom",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 65,
          "minHpRatio": 0.5
        },
        "note": ""
      },
      {
        "to": "zumboom",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 15,
          "maxFood": 20,
          "maxHappiness": 30,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "emboom",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 16,
          "minFood": 28,
          "minHappiness": 40,
          "minHpRatio": 0.3
        },
        "note": ""
      }
    ],
    "belol": [
      {
        "to": "shiloom",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5,
          "mostFood": "berry",
          "minKillsAttribute": {
            "Plague": 12
          }
        },
        "note": ""
      },
      {
        "to": "gelolm",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 55,
          "minHpRatio": 0.5,
          "minKillsAttribute": {
            "Plague": 12
          }
        },
        "note": ""
      },
      {
        "to": "pumaro",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 65,
          "minHpRatio": 0.5
        },
        "note": ""
      },
      {
        "to": "zumboom",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 15,
          "maxFood": 20,
          "maxHappiness": 30,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "pumaro",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 16,
          "minFood": 28,
          "minHappiness": 40,
          "minHpRatio": 0.3
        },
        "note": ""
      }
    ],
    "flumol": [
      {
        "to": "flumolm",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 15,
          "minFood": 40,
          "minHappiness": 65,
          "minHpRatio": 0.5
        },
        "note": ""
      },
      {
        "to": "zumboom",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 15,
          "maxFood": 20,
          "maxHappiness": 30,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "flumolm",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 16,
          "minFood": 28,
          "minHappiness": 40,
          "minHpRatio": 0.3
        },
        "note": ""
      }
    ],
    "phemorus": [],
    "melorus": [],
    "pumorus": [],
    "pluborus": [],
    "lumorus": [],
    "muborus": [
      {
        "to": "mubogon",
        "kind": "mode",
        "priority": 75,
        "conditions": {
          "minLevel": 28,
          "minHappiness": 70,
          "minHpRatio": 0.5
        },
        "note": ""
      },
      {
        "to": "mubogon",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 28,
          "minFood": 100,
          "minHappiness": 85,
          "minHpRatio": 0.7
        },
        "note": ""
      },
      {
        "to": "mubogon",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 24,
          "maxFood": 50,
          "maxHappiness": 40,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "mubogon",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 26,
          "minFood": 70,
          "minHappiness": 60,
          "minHpRatio": 0.45
        },
        "note": ""
      }
    ],
    "pumomar": [],
    "flumorus": [],
    "pomorus": [],
    "blimorus": [],
    "bolborus": [],
    "blimomar": [],
    "marborus": [],
    "gelorus": [
      {
        "to": "gelogon",
        "kind": "mode",
        "priority": 75,
        "conditions": {
          "minLevel": 28,
          "minHappiness": 70,
          "minHpRatio": 0.5
        },
        "note": ""
      },
      {
        "to": "gelogon",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 28,
          "minFood": 100,
          "minHappiness": 85,
          "minHpRatio": 0.7
        },
        "note": ""
      },
      {
        "to": "mubogon",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 24,
          "maxFood": 50,
          "maxHappiness": 40,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "gelogon",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 26,
          "minFood": 70,
          "minHappiness": 60,
          "minHpRatio": 0.45
        },
        "note": ""
      }
    ],
    "oldglop": [],
    "brimorus": [
      {
        "to": "phemorus",
        "kind": "fusion",
        "priority": 80,
        "conditions": {
          "minLevel": 28,
          "minFood": 100,
          "minHappiness": 70,
          "minHpRatio": 0.7,
          "requiresPartner": "emborus+belomar+zumborus"
        },
        "note": "",
        "partner": "emborus+belomar+zumborus"
      },
      {
        "to": "mubogon",
        "kind": "dark",
        "priority": 70,
        "conditions": {
          "minLevel": 28,
          "minFood": 50,
          "minHpRatio": 0.7,
          "maxHappiness": 45,
          "minFaints": 2,
          "minDesperationTime": 8,
          "minCareMistakes": 2
        },
        "note": ""
      },
      {
        "to": "phemorus",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 28,
          "minFood": 100,
          "minHappiness": 85,
          "minHpRatio": 0.7
        },
        "note": ""
      },
      {
        "to": "mubogon",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 24,
          "maxFood": 50,
          "maxHappiness": 40,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "phemorus",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 26,
          "minFood": 70,
          "minHappiness": 60,
          "minHpRatio": 0.45
        },
        "note": ""
      }
    ],
    "bolbomar": [],
    "belorus": [],
    "lulorus": [],
    "nimborus": [],
    "emborus": [
      {
        "to": "phemorus",
        "kind": "fusion",
        "priority": 80,
        "conditions": {
          "minLevel": 28,
          "minFood": 100,
          "minHappiness": 70,
          "minHpRatio": 0.7,
          "requiresPartner": "brimorus+belomar+zumborus"
        },
        "note": "",
        "partner": "brimorus+belomar+zumborus"
      },
      {
        "to": "phemorus",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 28,
          "minFood": 100,
          "minHappiness": 85,
          "minHpRatio": 0.7
        },
        "note": ""
      },
      {
        "to": "mubogon",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 24,
          "maxFood": 50,
          "maxHappiness": 40,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "phemorus",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 26,
          "minFood": 70,
          "minHappiness": 60,
          "minHpRatio": 0.45
        },
        "note": ""
      }
    ],
    "brimomar": [],
    "lomborus": [],
    "belomar": [
      {
        "to": "phemorus",
        "kind": "fusion",
        "priority": 80,
        "conditions": {
          "minLevel": 28,
          "minFood": 100,
          "minHappiness": 70,
          "minHpRatio": 0.7,
          "requiresPartner": "brimorus+emborus+zumborus"
        },
        "note": "",
        "partner": "brimorus+emborus+zumborus"
      },
      {
        "to": "phemorus",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 28,
          "minFood": 100,
          "minHappiness": 85,
          "minHpRatio": 0.7
        },
        "note": ""
      },
      {
        "to": "mubogon",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 24,
          "maxFood": 50,
          "maxHappiness": 40,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "phemorus",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 26,
          "minFood": 70,
          "minHappiness": 60,
          "minHpRatio": 0.45
        },
        "note": ""
      }
    ],
    "zumborus": [
      {
        "to": "phemorus",
        "kind": "fusion",
        "priority": 80,
        "conditions": {
          "minLevel": 28,
          "minFood": 100,
          "minHappiness": 70,
          "minHpRatio": 0.7,
          "requiresPartner": "brimorus+emborus+belomar"
        },
        "note": "",
        "partner": "brimorus+emborus+belomar"
      },
      {
        "to": "phemorus",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 28,
          "minFood": 100,
          "minHappiness": 85,
          "minHpRatio": 0.7
        },
        "note": ""
      },
      {
        "to": "mubogon",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 24,
          "maxFood": 50,
          "maxHappiness": 40,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "phemorus",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 26,
          "minFood": 70,
          "minHappiness": 60,
          "minHpRatio": 0.45
        },
        "note": ""
      }
    ],
    "embomar": [],
    "shilorus": [],
    "melomar": [],
    "lumomar": [],
    "halmomar": [],
    "porborus": [],
    "zimorus": [],
    "plubomar": [],
    "mubogon": [],
    "gelogon": [],
    "plub": [
      {
        "to": "pluborus",
        "kind": "warp",
        "priority": 100,
        "conditions": {
          "minLevel": 22,
          "minFood": 75,
          "minHappiness": 90,
          "minHpRatio": 0.7,
          "minBossesBeaten": 1,
          "minFaints": 1,
          "minDesperationTime": 6
        },
        "note": ""
      },
      {
        "to": "plubomar",
        "kind": "warp",
        "priority": 100,
        "conditions": {
          "minLevel": 22,
          "minFood": 75,
          "minHappiness": 90,
          "minHpRatio": 0.7,
          "minBossesBeaten": 1
        },
        "note": ""
      },
      {
        "to": "brimar",
        "kind": "dark",
        "priority": 70,
        "conditions": {
          "minLevel": 8,
          "minFood": 7,
          "minHpRatio": 0.4,
          "maxHappiness": 45,
          "minFaints": 2,
          "minDesperationTime": 8,
          "minCareMistakes": 2
        },
        "note": ""
      },
      {
        "to": "flumar",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 45,
          "minHpRatio": 0.4,
          "mostFood": "meat",
          "minKillsAttribute": {
            "Plague": 12
          }
        },
        "note": ""
      },
      {
        "to": "plubor",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 45,
          "minHpRatio": 0.4,
          "mostFood": "meat",
          "minKillsAttribute": {
            "Plague": 12
          }
        },
        "note": ""
      },
      {
        "to": "lumum",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 45,
          "minHpRatio": 0.4,
          "mostFood": "meat",
          "minKillsAttribute": {
            "Plague": 12
          }
        },
        "note": ""
      },
      {
        "to": "pomor",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 45,
          "minHpRatio": 0.4,
          "mostFood": "meat",
          "minKillsAttribute": {
            "Plague": 12
          }
        },
        "note": ""
      },
      {
        "to": "morbor",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 45,
          "minHpRatio": 0.4,
          "mostFood": "meat",
          "minKillsAttribute": {
            "Plague": 12
          }
        },
        "note": ""
      },
      {
        "to": "plubar",
        "kind": "standard",
        "priority": 52,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 55,
          "minHpRatio": 0.4
        },
        "note": "",
        "existingGate": true
      },
      {
        "to": "volmar",
        "kind": "neglect",
        "priority": 37,
        "conditions": {
          "minLevel": 8,
          "maxFood": 7,
          "maxHappiness": 25,
          "minHpRatio": 0
        },
        "note": "",
        "existingGate": true
      },
      {
        "to": "belar",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 8,
          "maxFood": 7,
          "maxHappiness": 25,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "plubar",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 10,
          "minFood": 10,
          "minHappiness": 35,
          "minHpRatio": 0.25
        },
        "note": ""
      }
    ],
    "emb": [
      {
        "to": "embard",
        "kind": "warden",
        "priority": 90,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 60,
          "minHpRatio": 0.4,
          "minBossesBeaten": 1,
          "item": "shellstone"
        },
        "note": ""
      },
      {
        "to": "blimar",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 45,
          "minHpRatio": 0.4
        },
        "note": ""
      },
      {
        "to": "lumum",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 45,
          "minHpRatio": 0.4,
          "mostFood": "meat"
        },
        "note": ""
      },
      {
        "to": "embor",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 45,
          "minHpRatio": 0.4,
          "mostFood": "fish"
        },
        "note": ""
      },
      {
        "to": "embum",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 45,
          "minHpRatio": 0.4,
          "mostFood": "meat"
        },
        "note": ""
      },
      {
        "to": "embar",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 55,
          "minHpRatio": 0.4
        },
        "note": ""
      },
      {
        "to": "volmar",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 8,
          "maxFood": 7,
          "maxHappiness": 25,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "embar",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 10,
          "minFood": 10,
          "minHappiness": 35,
          "minHpRatio": 0.25
        },
        "note": ""
      }
    ],
    "bolb": [
      {
        "to": "lombar",
        "kind": "dark",
        "priority": 70,
        "conditions": {
          "minLevel": 8,
          "minFood": 7,
          "minHpRatio": 0.4,
          "maxHappiness": 45,
          "minFaints": 2,
          "minDesperationTime": 8,
          "minCareMistakes": 2
        },
        "note": ""
      },
      {
        "to": "bolbar",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 45,
          "minHpRatio": 0.4,
          "minKillsAttribute": {
            "Plague": 12
          }
        },
        "note": ""
      },
      {
        "to": "porbar",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 45,
          "minHpRatio": 0.4
        },
        "note": ""
      },
      {
        "to": "marbar",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 45,
          "minHpRatio": 0.4,
          "mostFood": "berry",
          "minKillsAttribute": {
            "Plague": 12
          }
        },
        "note": ""
      },
      {
        "to": "melum",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 45,
          "minHpRatio": 0.4,
          "mostFood": "berry"
        },
        "note": ""
      },
      {
        "to": "bolbor",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 55,
          "minHpRatio": 0.4
        },
        "note": ""
      },
      {
        "to": "belar",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 8,
          "maxFood": 7,
          "maxHappiness": 25,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "volmar",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 8,
          "maxFood": 7,
          "maxHappiness": 25,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "bolbor",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 10,
          "minFood": 10,
          "minHappiness": 35,
          "minHpRatio": 0.25
        },
        "note": ""
      }
    ],
    "pluba": [
      {
        "to": "mubar",
        "kind": "dark",
        "priority": 70,
        "conditions": {
          "minLevel": 8,
          "minFood": 7,
          "minHpRatio": 0.4,
          "maxHappiness": 45,
          "minFaints": 2,
          "minDesperationTime": 8,
          "minCareMistakes": 2
        },
        "note": ""
      },
      {
        "to": "belar",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 45,
          "minHpRatio": 0.4,
          "minKillsAttribute": {
            "Plague": 12
          }
        },
        "note": ""
      },
      {
        "to": "whimar",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 45,
          "minHpRatio": 0.4
        },
        "note": ""
      },
      {
        "to": "flumar",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 45,
          "minHpRatio": 0.4,
          "mostFood": "meat"
        },
        "note": ""
      },
      {
        "to": "plubum",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 45,
          "minHpRatio": 0.4,
          "mostFood": "berry",
          "minKillsAttribute": {
            "Plague": 12
          }
        },
        "note": ""
      },
      {
        "to": "plubor",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 55,
          "minHpRatio": 0.4
        },
        "note": ""
      },
      {
        "to": "flumum",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 8,
          "maxFood": 7,
          "maxHappiness": 25,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "plubor",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 10,
          "minFood": 10,
          "minHappiness": 35,
          "minHpRatio": 0.25
        },
        "note": ""
      }
    ],
    "volm": [
      {
        "to": "belar",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 45,
          "minHpRatio": 0.4
        },
        "note": ""
      },
      {
        "to": "mubar",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 55,
          "minHpRatio": 0.4
        },
        "note": ""
      },
      {
        "to": "volmar",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 8,
          "maxFood": 7,
          "maxHappiness": 25,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "mubar",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 10,
          "minFood": 10,
          "minHappiness": 35,
          "minHpRatio": 0.25
        },
        "note": ""
      }
    ],
    "zim": [
      {
        "to": "mubor",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 45,
          "minHpRatio": 0.4,
          "mostFood": "fish",
          "minKillsAttribute": {
            "Plague": 12
          }
        },
        "note": ""
      },
      {
        "to": "muban",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 45,
          "minHpRatio": 0.4,
          "mostFood": "fish"
        },
        "note": ""
      },
      {
        "to": "embor",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 45,
          "minHpRatio": 0.4,
          "mostFood": "fish"
        },
        "note": ""
      },
      {
        "to": "zimar",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 55,
          "minHpRatio": 0.4
        },
        "note": ""
      },
      {
        "to": "volmar",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 8,
          "maxFood": 7,
          "maxHappiness": 25,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "flumum",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 8,
          "maxFood": 7,
          "maxHappiness": 25,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "zimar",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 10,
          "minFood": 10,
          "minHappiness": 35,
          "minHpRatio": 0.25
        },
        "note": ""
      }
    ],
    "bel": [
      {
        "to": "belar",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 45,
          "minHpRatio": 0.4
        },
        "note": ""
      },
      {
        "to": "brimar",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 45,
          "minHpRatio": 0.4,
          "mostFood": "meat"
        },
        "note": ""
      },
      {
        "to": "gelar",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 45,
          "minHpRatio": 0.4
        },
        "note": ""
      },
      {
        "to": "fluman",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 45,
          "minHpRatio": 0.4
        },
        "note": ""
      },
      {
        "to": "mubol",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 45,
          "minHpRatio": 0.4
        },
        "note": ""
      },
      {
        "to": "mubar",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 55,
          "minHpRatio": 0.4
        },
        "note": ""
      },
      {
        "to": "volmar",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 8,
          "maxFood": 7,
          "maxHappiness": 25,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "flumum",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 8,
          "maxFood": 7,
          "maxHappiness": 25,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "mubar",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 10,
          "minFood": 10,
          "minHappiness": 35,
          "minHpRatio": 0.25
        },
        "note": ""
      }
    ],
    "mub": [
      {
        "to": "belar",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 45,
          "minHpRatio": 0.4
        },
        "note": ""
      },
      {
        "to": "brimar",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 45,
          "minHpRatio": 0.4,
          "mostFood": "meat"
        },
        "note": ""
      },
      {
        "to": "mubum",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 45,
          "minHpRatio": 0.4
        },
        "note": ""
      },
      {
        "to": "mubol",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 45,
          "minHpRatio": 0.4
        },
        "note": ""
      },
      {
        "to": "belol",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 45,
          "minHpRatio": 0.4,
          "mostFood": "berry",
          "minKillsAttribute": {
            "Pure": 12
          }
        },
        "note": ""
      },
      {
        "to": "mubar",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 55,
          "minHpRatio": 0.4
        },
        "note": ""
      },
      {
        "to": "flumum",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 8,
          "maxFood": 7,
          "maxHappiness": 25,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "mubar",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 10,
          "minFood": 10,
          "minHappiness": 35,
          "minHpRatio": 0.25
        },
        "note": ""
      }
    ],
    "blim": [
      {
        "to": "blimor",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 45,
          "minHpRatio": 0.4
        },
        "note": ""
      },
      {
        "to": "whimum",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 45,
          "minHpRatio": 0.4
        },
        "note": ""
      },
      {
        "to": "blimum",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 55,
          "minHpRatio": 0.4
        },
        "note": ""
      },
      {
        "to": "volmar",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 8,
          "maxFood": 7,
          "maxHappiness": 25,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "blimum",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 10,
          "minFood": 10,
          "minHappiness": 35,
          "minHpRatio": 0.25
        },
        "note": ""
      }
    ],
    "nimb": [
      {
        "to": "nimborus",
        "kind": "warp",
        "priority": 100,
        "conditions": {
          "minLevel": 22,
          "minFood": 75,
          "minHappiness": 90,
          "minHpRatio": 0.7,
          "minBossesBeaten": 1
        },
        "note": ""
      },
      {
        "to": "nimbar",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 45,
          "minHpRatio": 0.4,
          "mostFood": "fish",
          "minKillsAttribute": {
            "Plague": 12
          }
        },
        "note": ""
      },
      {
        "to": "halmor",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 45,
          "minHpRatio": 0.4,
          "mostFood": "berry",
          "minKillsAttribute": {
            "Plague": 12
          }
        },
        "note": ""
      },
      {
        "to": "nimbum",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 45,
          "minHpRatio": 0.4,
          "mostFood": "berry",
          "minKillsAttribute": {
            "Plague": 12
          }
        },
        "note": ""
      },
      {
        "to": "lumum",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 45,
          "minHpRatio": 0.4,
          "mostFood": "meat"
        },
        "note": ""
      },
      {
        "to": "melum",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 45,
          "minHpRatio": 0.4,
          "mostFood": "berry",
          "minKillsAttribute": {
            "Plague": 12
          }
        },
        "note": ""
      },
      {
        "to": "nimbor",
        "kind": "standard",
        "priority": 52,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 55,
          "minHpRatio": 0.4
        },
        "note": "",
        "existingGate": true
      },
      {
        "to": "volmar",
        "kind": "neglect",
        "priority": 37,
        "conditions": {
          "minLevel": 8,
          "maxFood": 7,
          "maxHappiness": 25,
          "minHpRatio": 0
        },
        "note": "",
        "existingGate": true
      },
      {
        "to": "nimbor",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 10,
          "minFood": 10,
          "minHappiness": 35,
          "minHpRatio": 0.25
        },
        "note": ""
      }
    ],
    "brim": [
      {
        "to": "brimum",
        "kind": "dark",
        "priority": 70,
        "conditions": {
          "minLevel": 8,
          "minFood": 7,
          "minHpRatio": 0.4,
          "maxHappiness": 45,
          "minFaints": 2,
          "minDesperationTime": 8,
          "minCareMistakes": 2
        },
        "note": ""
      },
      {
        "to": "mubar",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 45,
          "minHpRatio": 0.4
        },
        "note": ""
      },
      {
        "to": "nimbor",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 45,
          "minHpRatio": 0.4,
          "mostFood": "berry",
          "minKillsAttribute": {
            "Pure": 12
          }
        },
        "note": ""
      },
      {
        "to": "halmor",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 45,
          "minHpRatio": 0.4,
          "mostFood": "berry",
          "minKillsAttribute": {
            "Pure": 12
          }
        },
        "note": ""
      },
      {
        "to": "mubum",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 45,
          "minHpRatio": 0.4
        },
        "note": ""
      },
      {
        "to": "pomor",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 45,
          "minHpRatio": 0.4,
          "mostFood": "meat"
        },
        "note": ""
      },
      {
        "to": "mubol",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 45,
          "minHpRatio": 0.4
        },
        "note": ""
      },
      {
        "to": "brimar",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 55,
          "minHpRatio": 0.4
        },
        "note": ""
      },
      {
        "to": "volmar",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 8,
          "maxFood": 7,
          "maxHappiness": 25,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "flumum",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 8,
          "maxFood": 7,
          "maxHappiness": 25,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "brimar",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 10,
          "minFood": 10,
          "minHappiness": 35,
          "minHpRatio": 0.25
        },
        "note": ""
      }
    ],
    "pum": [
      {
        "to": "pumorus",
        "kind": "warp",
        "priority": 100,
        "conditions": {
          "minLevel": 22,
          "minFood": 75,
          "minHappiness": 90,
          "minHpRatio": 0.7,
          "minBossesBeaten": 1
        },
        "note": ""
      },
      {
        "to": "beloom",
        "kind": "warp",
        "priority": 100,
        "conditions": {
          "minLevel": 22,
          "minFood": 75,
          "minHappiness": 90,
          "minHpRatio": 0.7,
          "minBossesBeaten": 1
        },
        "note": ""
      },
      {
        "to": "pumum",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 55,
          "minHpRatio": 0.4
        },
        "note": ""
      },
      {
        "to": "volmar",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 8,
          "maxFood": 7,
          "maxHappiness": 25,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "pumum",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 10,
          "minFood": 10,
          "minHappiness": 35,
          "minHpRatio": 0.25
        },
        "note": ""
      }
    ],
    "bela": [
      {
        "to": "belum",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 45,
          "minHpRatio": 0.4,
          "minKillsAttribute": {
            "Plague": 12
          }
        },
        "note": ""
      },
      {
        "to": "belan",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 45,
          "minHpRatio": 0.4
        },
        "note": ""
      },
      {
        "to": "belar",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 55,
          "minHpRatio": 0.4
        },
        "note": ""
      },
      {
        "to": "volmar",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 8,
          "maxFood": 7,
          "maxHappiness": 25,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "belar",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 10,
          "minFood": 10,
          "minHappiness": 35,
          "minHpRatio": 0.25
        },
        "note": ""
      }
    ],
    "muba": [
      {
        "to": "brimar",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 45,
          "minHpRatio": 0.4,
          "mostFood": "meat"
        },
        "note": ""
      },
      {
        "to": "zimar",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 45,
          "minHpRatio": 0.4,
          "mostFood": "fish",
          "minKillsAttribute": {
            "Pure": 12
          }
        },
        "note": ""
      },
      {
        "to": "muban",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 45,
          "minHpRatio": 0.4,
          "mostFood": "fish",
          "minKillsAttribute": {
            "Pure": 12
          }
        },
        "note": ""
      },
      {
        "to": "pomor",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 45,
          "minHpRatio": 0.4,
          "mostFood": "meat"
        },
        "note": ""
      },
      {
        "to": "morbor",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 45,
          "minHpRatio": 0.4,
          "mostFood": "meat",
          "minKillsAttribute": {
            "Pure": 12
          }
        },
        "note": ""
      },
      {
        "to": "mubor",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 55,
          "minHpRatio": 0.4
        },
        "note": ""
      },
      {
        "to": "volmar",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 8,
          "maxFood": 7,
          "maxHappiness": 25,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "flumum",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 8,
          "maxFood": 7,
          "maxHappiness": 25,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "mubor",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 10,
          "minFood": 10,
          "minHappiness": 35,
          "minHpRatio": 0.25
        },
        "note": ""
      }
    ],
    "zima": [
      {
        "to": "embar",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 45,
          "minHpRatio": 0.4,
          "mostFood": "meat"
        },
        "note": ""
      },
      {
        "to": "nimbar",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 45,
          "minHpRatio": 0.4,
          "mostFood": "fish"
        },
        "note": ""
      },
      {
        "to": "mubor",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 45,
          "minHpRatio": 0.4,
          "mostFood": "fish",
          "minKillsAttribute": {
            "Plague": 12
          }
        },
        "note": ""
      },
      {
        "to": "nimbum",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 45,
          "minHpRatio": 0.4,
          "mostFood": "berry"
        },
        "note": ""
      },
      {
        "to": "muban",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 45,
          "minHpRatio": 0.4,
          "mostFood": "fish",
          "minKillsAttribute": {
            "Plague": 12
          }
        },
        "note": ""
      },
      {
        "to": "embor",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 45,
          "minHpRatio": 0.4,
          "mostFood": "fish",
          "minKillsAttribute": {
            "Plague": 12
          }
        },
        "note": ""
      },
      {
        "to": "embum",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 45,
          "minHpRatio": 0.4,
          "mostFood": "meat"
        },
        "note": ""
      },
      {
        "to": "zimor",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 55,
          "minHpRatio": 0.4
        },
        "note": ""
      },
      {
        "to": "belar",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 8,
          "maxFood": 7,
          "maxHappiness": 25,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "volmar",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 8,
          "maxFood": 7,
          "maxHappiness": 25,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "zimor",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 10,
          "minFood": 10,
          "minHappiness": 35,
          "minHpRatio": 0.25
        },
        "note": ""
      }
    ],
    "lum": [
      {
        "to": "embar",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 45,
          "minHpRatio": 0.4,
          "mostFood": "meat"
        },
        "note": ""
      },
      {
        "to": "halmar",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 45,
          "minHpRatio": 0.4,
          "minKillsAttribute": {
            "Plague": 12
          }
        },
        "note": ""
      },
      {
        "to": "blimar",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 45,
          "minHpRatio": 0.4,
          "minKillsAttribute": {
            "Plague": 12
          }
        },
        "note": ""
      },
      {
        "to": "lumor",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 45,
          "minHpRatio": 0.4,
          "mostFood": "fish"
        },
        "note": ""
      },
      {
        "to": "luman",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 45,
          "minHpRatio": 0.4
        },
        "note": ""
      },
      {
        "to": "whiman",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 45,
          "minHpRatio": 0.4
        },
        "note": ""
      },
      {
        "to": "embum",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 45,
          "minHpRatio": 0.4,
          "mostFood": "meat",
          "minKillsAttribute": {
            "Plague": 12
          }
        },
        "note": ""
      },
      {
        "to": "lumum",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 55,
          "minHpRatio": 0.4
        },
        "note": ""
      },
      {
        "to": "volmar",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 8,
          "maxFood": 7,
          "maxHappiness": 25,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "lumum",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 10,
          "minFood": 10,
          "minHappiness": 35,
          "minHpRatio": 0.25
        },
        "note": ""
      }
    ],
    "pom": [
      {
        "to": "pomorus",
        "kind": "warp",
        "priority": 100,
        "conditions": {
          "minLevel": 22,
          "minFood": 75,
          "minHappiness": 90,
          "minHpRatio": 0.7,
          "minBossesBeaten": 1
        },
        "note": ""
      },
      {
        "to": "brimar",
        "kind": "dark",
        "priority": 70,
        "conditions": {
          "minLevel": 8,
          "minFood": 7,
          "minHpRatio": 0.4,
          "maxHappiness": 45,
          "minFaints": 2,
          "minDesperationTime": 8,
          "minCareMistakes": 2
        },
        "note": ""
      },
      {
        "to": "flumar",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 45,
          "minHpRatio": 0.4,
          "mostFood": "meat",
          "minKillsAttribute": {
            "Pure": 12
          }
        },
        "note": ""
      },
      {
        "to": "flumor",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 45,
          "minHpRatio": 0.4,
          "mostFood": "meat"
        },
        "note": ""
      },
      {
        "to": "plubor",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 45,
          "minHpRatio": 0.4,
          "mostFood": "meat",
          "minKillsAttribute": {
            "Pure": 12
          }
        },
        "note": ""
      },
      {
        "to": "pomor",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 45,
          "minHpRatio": 0.4,
          "mostFood": "meat"
        },
        "note": ""
      },
      {
        "to": "morbor",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 45,
          "minHpRatio": 0.4,
          "mostFood": "meat",
          "minKillsAttribute": {
            "Pure": 12
          }
        },
        "note": ""
      },
      {
        "to": "pomar",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 55,
          "minHpRatio": 0.4
        },
        "note": ""
      },
      {
        "to": "volmar",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 8,
          "maxFood": 7,
          "maxHappiness": 25,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "pomar",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 10,
          "minFood": 10,
          "minHappiness": 35,
          "minHpRatio": 0.25
        },
        "note": ""
      }
    ],
    "blima": [
      {
        "to": "whimar",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 45,
          "minHpRatio": 0.4,
          "minKillsAttribute": {
            "Pure": 12
          }
        },
        "note": ""
      },
      {
        "to": "halmar",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 45,
          "minHpRatio": 0.4,
          "minKillsAttribute": {
            "Pure": 12
          }
        },
        "note": ""
      },
      {
        "to": "blimar",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 45,
          "minHpRatio": 0.4
        },
        "note": ""
      },
      {
        "to": "lumar",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 45,
          "minHpRatio": 0.4
        },
        "note": ""
      },
      {
        "to": "whimor",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 45,
          "minHpRatio": 0.4,
          "mostFood": "meat",
          "minKillsAttribute": {
            "Pure": 12
          }
        },
        "note": ""
      },
      {
        "to": "bliman",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 45,
          "minHpRatio": 0.4,
          "minKillsAttribute": {
            "Pure": 12
          }
        },
        "note": ""
      },
      {
        "to": "whimum",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 45,
          "minHpRatio": 0.4
        },
        "note": ""
      },
      {
        "to": "luman",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 45,
          "minHpRatio": 0.4,
          "minKillsAttribute": {
            "Pure": 12
          }
        },
        "note": ""
      },
      {
        "to": "whiman",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 45,
          "minHpRatio": 0.4,
          "minKillsAttribute": {
            "Pure": 12
          }
        },
        "note": ""
      },
      {
        "to": "blimol",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 45,
          "minHpRatio": 0.4,
          "minKillsAttribute": {
            "Pure": 12
          }
        },
        "note": ""
      },
      {
        "to": "blimor",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 55,
          "minHpRatio": 0.4
        },
        "note": ""
      },
      {
        "to": "volmar",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 8,
          "maxFood": 7,
          "maxHappiness": 25,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "flumum",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 8,
          "maxFood": 7,
          "maxHappiness": 25,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "blimor",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 10,
          "minFood": 10,
          "minHappiness": 35,
          "minHpRatio": 0.25
        },
        "note": ""
      }
    ],
    "porb": [
      {
        "to": "porbard",
        "kind": "warden",
        "priority": 90,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 60,
          "minHpRatio": 0.4,
          "minBossesBeaten": 1,
          "item": "shellstone"
        },
        "note": ""
      },
      {
        "to": "lombar",
        "kind": "dark",
        "priority": 70,
        "conditions": {
          "minLevel": 8,
          "minFood": 7,
          "minHpRatio": 0.4,
          "maxHappiness": 45,
          "minFaints": 2,
          "minDesperationTime": 8,
          "minCareMistakes": 2
        },
        "note": ""
      },
      {
        "to": "bolbar",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 45,
          "minHpRatio": 0.4
        },
        "note": ""
      },
      {
        "to": "bolbor",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 45,
          "minHpRatio": 0.4,
          "mostFood": "meat"
        },
        "note": ""
      },
      {
        "to": "marbar",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 45,
          "minHpRatio": 0.4,
          "mostFood": "berry"
        },
        "note": ""
      },
      {
        "to": "porbar",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 55,
          "minHpRatio": 0.4
        },
        "note": ""
      },
      {
        "to": "volmar",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 8,
          "maxFood": 7,
          "maxHappiness": 25,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "porbar",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 10,
          "minFood": 10,
          "minHappiness": 35,
          "minHpRatio": 0.25
        },
        "note": ""
      }
    ],
    "mubus": [
      {
        "to": "mubolm",
        "kind": "warp",
        "priority": 100,
        "conditions": {
          "minLevel": 22,
          "minFood": 75,
          "minHappiness": 90,
          "minHpRatio": 0.7,
          "minBossesBeaten": 1
        },
        "note": ""
      },
      {
        "to": "mubol",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 55,
          "minHpRatio": 0.4
        },
        "note": ""
      },
      {
        "to": "flumum",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 8,
          "maxFood": 7,
          "maxHappiness": 25,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "zumbor",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 8,
          "maxFood": 7,
          "maxHappiness": 25,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "mubol",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 10,
          "minFood": 10,
          "minHappiness": 35,
          "minHpRatio": 0.25
        },
        "note": ""
      }
    ],
    "gell": [
      {
        "to": "zumbar",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 45,
          "minHpRatio": 0.4,
          "minKillsAttribute": {
            "Pure": 12
          }
        },
        "note": ""
      },
      {
        "to": "bolbum",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 45,
          "minHpRatio": 0.4
        },
        "note": ""
      },
      {
        "to": "embum",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 45,
          "minHpRatio": 0.4,
          "mostFood": "meat",
          "minKillsAttribute": {
            "Pure": 12
          }
        },
        "note": ""
      },
      {
        "to": "gelor",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 55,
          "minHpRatio": 0.4
        },
        "note": ""
      },
      {
        "to": "volmar",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 8,
          "maxFood": 7,
          "maxHappiness": 25,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "zumbor",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 8,
          "maxFood": 7,
          "maxHappiness": 25,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "gelor",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 10,
          "minFood": 10,
          "minHappiness": 35,
          "minHpRatio": 0.25
        },
        "note": ""
      }
    ],
    "whim": [
      {
        "to": "blimor",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 45,
          "minHpRatio": 0.4,
          "minKillsAttribute": {
            "Plague": 12
          }
        },
        "note": ""
      },
      {
        "to": "whimor",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 45,
          "minHpRatio": 0.4,
          "mostFood": "meat"
        },
        "note": ""
      },
      {
        "to": "zumbar",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 45,
          "minHpRatio": 0.4,
          "minKillsAttribute": {
            "Plague": 12
          }
        },
        "note": ""
      },
      {
        "to": "bolbum",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 45,
          "minHpRatio": 0.4,
          "minKillsAttribute": {
            "Plague": 12
          }
        },
        "note": ""
      },
      {
        "to": "whimum",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 45,
          "minHpRatio": 0.4,
          "minKillsAttribute": {
            "Plague": 12
          }
        },
        "note": ""
      },
      {
        "to": "whiman",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 45,
          "minHpRatio": 0.4
        },
        "note": ""
      },
      {
        "to": "whimar",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 55,
          "minHpRatio": 0.4
        },
        "note": ""
      },
      {
        "to": "volmar",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 8,
          "maxFood": 7,
          "maxHappiness": 25,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "zumbor",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 8,
          "maxFood": 7,
          "maxHappiness": 25,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "whimar",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 10,
          "minFood": 10,
          "minHappiness": 35,
          "minHpRatio": 0.25
        },
        "note": ""
      }
    ],
    "bolba": [
      {
        "to": "marbar",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 45,
          "minHpRatio": 0.4,
          "mostFood": "berry"
        },
        "note": ""
      },
      {
        "to": "marbum",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 45,
          "minHpRatio": 0.4,
          "mostFood": "berry"
        },
        "note": ""
      },
      {
        "to": "plubum",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 45,
          "minHpRatio": 0.4,
          "mostFood": "berry",
          "minKillsAttribute": {
            "Plague": 12
          }
        },
        "note": ""
      },
      {
        "to": "marban",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 45,
          "minHpRatio": 0.4,
          "mostFood": "berry",
          "minKillsAttribute": {
            "Plague": 12
          }
        },
        "note": ""
      },
      {
        "to": "bolban",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 55,
          "minHpRatio": 0.4
        },
        "note": ""
      },
      {
        "to": "volmar",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 8,
          "maxFood": 7,
          "maxHappiness": 25,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "marbor",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 8,
          "maxFood": 7,
          "maxHappiness": 25,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "bolban",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 10,
          "minFood": 10,
          "minHappiness": 35,
          "minHpRatio": 0.25
        },
        "note": ""
      }
    ],
    "luma": [
      {
        "to": "lumar",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 45,
          "minHpRatio": 0.4,
          "minKillsAttribute": {
            "Plague": 12
          }
        },
        "note": ""
      },
      {
        "to": "whiman",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 45,
          "minHpRatio": 0.4
        },
        "note": ""
      },
      {
        "to": "lumol",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 55,
          "minHpRatio": 0.4
        },
        "note": ""
      },
      {
        "to": "volmar",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 8,
          "maxFood": 7,
          "maxHappiness": 25,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "lumol",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 10,
          "minFood": 10,
          "minHappiness": 35,
          "minHpRatio": 0.25
        },
        "note": ""
      }
    ],
    "bolber": [
      {
        "to": "marbar",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 45,
          "minHpRatio": 0.4,
          "mostFood": "berry",
          "minKillsAttribute": {
            "Pure": 12
          }
        },
        "note": ""
      },
      {
        "to": "bolban",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 45,
          "minHpRatio": 0.4,
          "mostFood": "berry",
          "minKillsAttribute": {
            "Pure": 12
          }
        },
        "note": ""
      },
      {
        "to": "marbum",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 45,
          "minHpRatio": 0.4,
          "mostFood": "berry",
          "minKillsAttribute": {
            "Pure": 12
          }
        },
        "note": ""
      },
      {
        "to": "plubum",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 45,
          "minHpRatio": 0.4,
          "mostFood": "berry"
        },
        "note": ""
      },
      {
        "to": "marban",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 45,
          "minHpRatio": 0.4,
          "mostFood": "berry",
          "minKillsAttribute": {
            "Pure": 12
          }
        },
        "note": ""
      },
      {
        "to": "bolbum",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 55,
          "minHpRatio": 0.4
        },
        "note": ""
      },
      {
        "to": "volmar",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 8,
          "maxFood": 7,
          "maxHappiness": 25,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "marbor",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 8,
          "maxFood": 7,
          "maxHappiness": 25,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "bolbum",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 10,
          "minFood": 10,
          "minHappiness": 35,
          "minHpRatio": 0.25
        },
        "note": ""
      }
    ],
    "zimus": [
      {
        "to": "mubor",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 45,
          "minHpRatio": 0.4,
          "mostFood": "fish"
        },
        "note": ""
      },
      {
        "to": "zimum",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 45,
          "minHpRatio": 0.4,
          "mostFood": "fish"
        },
        "note": ""
      },
      {
        "to": "muban",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 45,
          "minHpRatio": 0.4,
          "mostFood": "fish",
          "minKillsAttribute": {
            "Pure": 12
          }
        },
        "note": ""
      },
      {
        "to": "embor",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 45,
          "minHpRatio": 0.4,
          "mostFood": "fish",
          "minKillsAttribute": {
            "Pure": 12
          }
        },
        "note": ""
      },
      {
        "to": "pumum",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 55,
          "minHpRatio": 0.4
        },
        "note": ""
      },
      {
        "to": "volmar",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 8,
          "maxFood": 7,
          "maxHappiness": 25,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "flumum",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 8,
          "maxFood": 7,
          "maxHappiness": 25,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "pumum",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 10,
          "minFood": 10,
          "minHappiness": 35,
          "minHpRatio": 0.25
        },
        "note": ""
      }
    ],
    "marb": [
      {
        "to": "bolbum",
        "kind": "dark",
        "priority": 70,
        "conditions": {
          "minLevel": 8,
          "minFood": 7,
          "minHpRatio": 0.4,
          "maxHappiness": 45,
          "minFaints": 2,
          "minDesperationTime": 8,
          "minCareMistakes": 2
        },
        "note": ""
      },
      {
        "to": "marbar",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 45,
          "minHpRatio": 0.4,
          "mostFood": "berry"
        },
        "note": ""
      },
      {
        "to": "bolban",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 45,
          "minHpRatio": 0.4,
          "mostFood": "berry"
        },
        "note": ""
      },
      {
        "to": "plubum",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 45,
          "minHpRatio": 0.4,
          "mostFood": "berry",
          "minKillsAttribute": {
            "Plague": 12
          }
        },
        "note": ""
      },
      {
        "to": "marban",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 45,
          "minHpRatio": 0.4,
          "mostFood": "berry",
          "minKillsAttribute": {
            "Plague": 12
          }
        },
        "note": ""
      },
      {
        "to": "marbum",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 55,
          "minHpRatio": 0.4
        },
        "note": ""
      },
      {
        "to": "belar",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 8,
          "maxFood": 7,
          "maxHappiness": 25,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "volmar",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 8,
          "maxFood": 7,
          "maxHappiness": 25,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "marbor",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 8,
          "maxFood": 7,
          "maxHappiness": 25,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "marbum",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 10,
          "minFood": 10,
          "minHappiness": 35,
          "minHpRatio": 0.25
        },
        "note": ""
      }
    ],
    "mell": [
      {
        "to": "melard",
        "kind": "warden",
        "priority": 90,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 60,
          "minHpRatio": 0.4,
          "minBossesBeaten": 1,
          "item": "shellstone"
        },
        "note": ""
      },
      {
        "to": "mubar",
        "kind": "dark",
        "priority": 70,
        "conditions": {
          "minLevel": 8,
          "minFood": 7,
          "minHpRatio": 0.4,
          "maxHappiness": 45,
          "minFaints": 2,
          "minDesperationTime": 8,
          "minCareMistakes": 2
        },
        "note": ""
      },
      {
        "to": "melar",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 45,
          "minHpRatio": 0.4
        },
        "note": ""
      },
      {
        "to": "pumor",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 45,
          "minHpRatio": 0.4,
          "mostFood": "berry",
          "minKillsAttribute": {
            "Plague": 12
          }
        },
        "note": ""
      },
      {
        "to": "halmor",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 45,
          "minHpRatio": 0.4,
          "mostFood": "berry",
          "minKillsAttribute": {
            "Plague": 12
          }
        },
        "note": ""
      },
      {
        "to": "melum",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 45,
          "minHpRatio": 0.4,
          "mostFood": "berry",
          "minKillsAttribute": {
            "Plague": 12
          }
        },
        "note": ""
      },
      {
        "to": "melor",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 55,
          "minHpRatio": 0.4
        },
        "note": ""
      },
      {
        "to": "belar",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 8,
          "maxFood": 7,
          "maxHappiness": 25,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "volmar",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 8,
          "maxFood": 7,
          "maxHappiness": 25,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "melor",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 10,
          "minFood": 10,
          "minHappiness": 35,
          "minHpRatio": 0.25
        },
        "note": ""
      }
    ],
    "halm": [
      {
        "to": "halmor",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 45,
          "minHpRatio": 0.4
        },
        "note": ""
      },
      {
        "to": "halmar",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 55,
          "minHpRatio": 0.4
        },
        "note": ""
      },
      {
        "to": "volmar",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 8,
          "maxFood": 7,
          "maxHappiness": 25,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "halmar",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 10,
          "minFood": 10,
          "minHappiness": 35,
          "minHpRatio": 0.25
        },
        "note": ""
      }
    ],
    "belus": [
      {
        "to": "shilorus",
        "kind": "warp",
        "priority": 100,
        "conditions": {
          "minLevel": 22,
          "minFood": 75,
          "minHappiness": 90,
          "minHpRatio": 0.7,
          "minBossesBeaten": 1
        },
        "note": ""
      },
      {
        "to": "belol",
        "kind": "dark",
        "priority": 70,
        "conditions": {
          "minLevel": 8,
          "minFood": 7,
          "minHpRatio": 0.4,
          "maxHappiness": 45,
          "minFaints": 2,
          "minDesperationTime": 8,
          "minCareMistakes": 2
        },
        "note": ""
      },
      {
        "to": "belor",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 55,
          "minHpRatio": 0.4
        },
        "note": ""
      },
      {
        "to": "volmar",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 8,
          "maxFood": 7,
          "maxHappiness": 25,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "belor",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 10,
          "minFood": 10,
          "minHappiness": 35,
          "minHpRatio": 0.25
        },
        "note": ""
      }
    ],
    "puma": [
      {
        "to": "pumol",
        "kind": "dark",
        "priority": 70,
        "conditions": {
          "minLevel": 8,
          "minFood": 7,
          "minHpRatio": 0.4,
          "maxHappiness": 45,
          "minFaints": 2,
          "minDesperationTime": 8,
          "minCareMistakes": 2
        },
        "note": ""
      },
      {
        "to": "melar",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 45,
          "minHpRatio": 0.4
        },
        "note": ""
      },
      {
        "to": "melor",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 45,
          "minHpRatio": 0.4
        },
        "note": ""
      },
      {
        "to": "nimbar",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 45,
          "minHpRatio": 0.4,
          "mostFood": "fish"
        },
        "note": ""
      },
      {
        "to": "nimbor",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 45,
          "minHpRatio": 0.4,
          "mostFood": "berry"
        },
        "note": ""
      },
      {
        "to": "nimbum",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 45,
          "minHpRatio": 0.4,
          "mostFood": "berry"
        },
        "note": ""
      },
      {
        "to": "puman",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 45,
          "minHpRatio": 0.4,
          "minKillsAttribute": {
            "Plague": 12
          }
        },
        "note": ""
      },
      {
        "to": "melum",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 45,
          "minHpRatio": 0.4,
          "mostFood": "berry"
        },
        "note": ""
      },
      {
        "to": "pumor",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 55,
          "minHpRatio": 0.4
        },
        "note": ""
      },
      {
        "to": "volmar",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 8,
          "maxFood": 7,
          "maxHappiness": 25,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "pumor",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 10,
          "minFood": 10,
          "minHappiness": 35,
          "minHpRatio": 0.25
        },
        "note": ""
      }
    ],
    "zimer": [
      {
        "to": "muban",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 45,
          "minHpRatio": 0.4,
          "mostFood": "fish"
        },
        "note": ""
      },
      {
        "to": "embor",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 45,
          "minHpRatio": 0.4,
          "mostFood": "fish"
        },
        "note": ""
      },
      {
        "to": "ziman",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 45,
          "minHpRatio": 0.4,
          "mostFood": "fish",
          "minKillsAttribute": {
            "Plague": 12
          }
        },
        "note": ""
      },
      {
        "to": "zimar",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 55,
          "minHpRatio": 0.4
        },
        "note": ""
      },
      {
        "to": "volmar",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 8,
          "maxFood": 7,
          "maxHappiness": 25,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "flumum",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 8,
          "maxFood": 7,
          "maxHappiness": 25,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "zimar",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 10,
          "minFood": 10,
          "minHappiness": 35,
          "minHpRatio": 0.25
        },
        "note": ""
      }
    ],
    "brima": [
      {
        "to": "pomar",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 45,
          "minHpRatio": 0.4,
          "mostFood": "meat"
        },
        "note": ""
      },
      {
        "to": "brimor",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 45,
          "minHpRatio": 0.4
        },
        "note": ""
      },
      {
        "to": "plubar",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 55,
          "minHpRatio": 0.4
        },
        "note": ""
      },
      {
        "to": "volmar",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 8,
          "maxFood": 7,
          "maxHappiness": 25,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "plubar",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 10,
          "minFood": 10,
          "minHappiness": 35,
          "minHpRatio": 0.25
        },
        "note": ""
      }
    ],
    "flum": [
      {
        "to": "whimar",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 45,
          "minHpRatio": 0.4,
          "minKillsAttribute": {
            "Plague": 12
          }
        },
        "note": ""
      },
      {
        "to": "flumar",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 45,
          "minHpRatio": 0.4,
          "mostFood": "meat",
          "minKillsAttribute": {
            "Plague": 12
          }
        },
        "note": ""
      },
      {
        "to": "halmar",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 45,
          "minHpRatio": 0.4
        },
        "note": ""
      },
      {
        "to": "brimor",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 45,
          "minHpRatio": 0.4
        },
        "note": ""
      },
      {
        "to": "flumor",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 45,
          "minHpRatio": 0.4,
          "mostFood": "meat",
          "minKillsAttribute": {
            "Plague": 12
          }
        },
        "note": ""
      },
      {
        "to": "plubor",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 45,
          "minHpRatio": 0.4,
          "mostFood": "meat",
          "minKillsAttribute": {
            "Plague": 12
          }
        },
        "note": ""
      },
      {
        "to": "luman",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 45,
          "minHpRatio": 0.4,
          "minKillsAttribute": {
            "Plague": 12
          }
        },
        "note": ""
      },
      {
        "to": "whiman",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 45,
          "minHpRatio": 0.4,
          "minKillsAttribute": {
            "Plague": 12
          }
        },
        "note": ""
      },
      {
        "to": "blimor",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 55,
          "minHpRatio": 0.4
        },
        "note": ""
      },
      {
        "to": "volmar",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 8,
          "maxFood": 7,
          "maxHappiness": 25,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "flumum",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 8,
          "maxFood": 7,
          "maxHappiness": 25,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "blimor",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 10,
          "minFood": 10,
          "minHappiness": 35,
          "minHpRatio": 0.25
        },
        "note": ""
      }
    ],
    "zimo": [
      {
        "to": "zimar",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 45,
          "minHpRatio": 0.4,
          "mostFood": "fish",
          "minKillsAttribute": {
            "Pure": 12
          }
        },
        "note": ""
      },
      {
        "to": "zimum",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 45,
          "minHpRatio": 0.4,
          "mostFood": "fish"
        },
        "note": ""
      },
      {
        "to": "muban",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 45,
          "minHpRatio": 0.4,
          "mostFood": "fish",
          "minKillsAttribute": {
            "Pure": 12
          }
        },
        "note": ""
      },
      {
        "to": "embor",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 45,
          "minHpRatio": 0.4,
          "mostFood": "fish",
          "minKillsAttribute": {
            "Pure": 12
          }
        },
        "note": ""
      },
      {
        "to": "mubor",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 55,
          "minHpRatio": 0.4
        },
        "note": ""
      },
      {
        "to": "volmar",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 8,
          "maxFood": 7,
          "maxHappiness": 25,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "flumum",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 8,
          "maxFood": 7,
          "maxHappiness": 25,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "mubor",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 10,
          "minFood": 10,
          "minHappiness": 35,
          "minHpRatio": 0.25
        },
        "note": ""
      }
    ],
    "zumb": [
      {
        "to": "gelar",
        "kind": "dark",
        "priority": 70,
        "conditions": {
          "minLevel": 8,
          "minFood": 7,
          "minHpRatio": 0.4,
          "maxHappiness": 45,
          "minFaints": 2,
          "minDesperationTime": 8,
          "minCareMistakes": 2
        },
        "note": ""
      },
      {
        "to": "bolbum",
        "kind": "dark",
        "priority": 70,
        "conditions": {
          "minLevel": 8,
          "minFood": 7,
          "minHpRatio": 0.4,
          "maxHappiness": 45,
          "minFaints": 2,
          "minDesperationTime": 8,
          "minCareMistakes": 2
        },
        "note": ""
      },
      {
        "to": "gelor",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 45,
          "minHpRatio": 0.4,
          "minKillsAttribute": {
            "Plague": 12
          }
        },
        "note": ""
      },
      {
        "to": "gelan",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 45,
          "minHpRatio": 0.4
        },
        "note": ""
      },
      {
        "to": "zumbar",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 55,
          "minHpRatio": 0.4
        },
        "note": ""
      },
      {
        "to": "belar",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 8,
          "maxFood": 7,
          "maxHappiness": 25,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "volmar",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 8,
          "maxFood": 7,
          "maxHappiness": 25,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "zumbor",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 8,
          "maxFood": 7,
          "maxHappiness": 25,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "zumbar",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 10,
          "minFood": 10,
          "minHappiness": 35,
          "minHpRatio": 0.25
        },
        "note": ""
      }
    ],
    "lull": [
      {
        "to": "lulorus",
        "kind": "warp",
        "priority": 100,
        "conditions": {
          "minLevel": 22,
          "minFood": 75,
          "minHappiness": 90,
          "minHpRatio": 0.7,
          "minBossesBeaten": 1
        },
        "note": ""
      },
      {
        "to": "lular",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 55,
          "minHpRatio": 0.4
        },
        "note": ""
      },
      {
        "to": "volmar",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 8,
          "maxFood": 7,
          "maxHappiness": 25,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "lular",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 10,
          "minFood": 10,
          "minHappiness": 35,
          "minHpRatio": 0.25
        },
        "note": ""
      }
    ],
    "morb": [
      {
        "to": "morbard",
        "kind": "warden",
        "priority": 90,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 60,
          "minHpRatio": 0.4,
          "minBossesBeaten": 1,
          "item": "shellstone"
        },
        "note": ""
      },
      {
        "to": "morbeld",
        "kind": "warden",
        "priority": 90,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 60,
          "minHpRatio": 0.4,
          "minBossesBeaten": 1,
          "item": "shellstone"
        },
        "note": ""
      },
      {
        "to": "morbor",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 45,
          "minHpRatio": 0.4,
          "mostFood": "meat"
        },
        "note": ""
      },
      {
        "to": "morbar",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 55,
          "minHpRatio": 0.4
        },
        "note": ""
      },
      {
        "to": "volmar",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 8,
          "maxFood": 7,
          "maxHappiness": 25,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "morbar",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 10,
          "minFood": 10,
          "minHappiness": 35,
          "minHpRatio": 0.25
        },
        "note": ""
      }
    ],
    "gela": [
      {
        "to": "gelar",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 45,
          "minHpRatio": 0.4
        },
        "note": ""
      },
      {
        "to": "gelor",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 45,
          "minHpRatio": 0.4
        },
        "note": ""
      },
      {
        "to": "gelum",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 45,
          "minHpRatio": 0.4,
          "mostFood": "berry"
        },
        "note": ""
      },
      {
        "to": "bolbum",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 45,
          "minHpRatio": 0.4
        },
        "note": ""
      },
      {
        "to": "plubum",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 45,
          "minHpRatio": 0.4,
          "mostFood": "berry"
        },
        "note": ""
      },
      {
        "to": "gelan",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 55,
          "minHpRatio": 0.4
        },
        "note": ""
      },
      {
        "to": "volmar",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 8,
          "maxFood": 7,
          "maxHappiness": 25,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "flumum",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 8,
          "maxFood": 7,
          "maxHappiness": 25,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "zumbor",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 8,
          "maxFood": 7,
          "maxHappiness": 25,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "gelan",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 10,
          "minFood": 10,
          "minHappiness": 35,
          "minHpRatio": 0.25
        },
        "note": ""
      }
    ],
    "fluma": [
      {
        "to": "fluman",
        "kind": "dark",
        "priority": 70,
        "conditions": {
          "minLevel": 8,
          "minFood": 7,
          "minHpRatio": 0.4,
          "maxHappiness": 45,
          "minFaints": 2,
          "minDesperationTime": 8,
          "minCareMistakes": 2
        },
        "note": ""
      },
      {
        "to": "halmar",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 45,
          "minHpRatio": 0.4
        },
        "note": ""
      },
      {
        "to": "brimor",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 45,
          "minHpRatio": 0.4
        },
        "note": ""
      },
      {
        "to": "lumol",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 45,
          "minHpRatio": 0.4,
          "minKillsAttribute": {
            "Plague": 12
          }
        },
        "note": ""
      },
      {
        "to": "flumol",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 8,
          "minFood": 15,
          "minHappiness": 55,
          "minHpRatio": 0.4
        },
        "note": ""
      },
      {
        "to": "volmar",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 8,
          "maxFood": 7,
          "maxHappiness": 25,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "flumol",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 10,
          "minFood": 10,
          "minHappiness": 35,
          "minHpRatio": 0.25
        },
        "note": ""
      }
    ],
    "meloom": [
      {
        "to": "melorus",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 22,
          "minFood": 75,
          "minHappiness": 75,
          "minHpRatio": 0.6
        },
        "note": ""
      },
      {
        "to": "oldglop",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 20,
          "maxFood": 35,
          "maxHappiness": 35,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "melorus",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 22,
          "minFood": 50,
          "minHappiness": 50,
          "minHpRatio": 0.4
        },
        "note": ""
      }
    ],
    "blimoom": [
      {
        "to": "brimorus",
        "kind": "dark",
        "priority": 70,
        "conditions": {
          "minLevel": 22,
          "minFood": 37,
          "minHpRatio": 0.6,
          "maxHappiness": 45,
          "minFaints": 2,
          "minDesperationTime": 8,
          "minCareMistakes": 2
        },
        "note": ""
      },
      {
        "to": "blimomar",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 22,
          "minFood": 75,
          "minHappiness": 75,
          "minHpRatio": 0.6
        },
        "note": ""
      },
      {
        "to": "oldglop",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 20,
          "maxFood": 35,
          "maxHappiness": 35,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "blimomar",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 22,
          "minFood": 50,
          "minHappiness": 50,
          "minHpRatio": 0.4
        },
        "note": ""
      }
    ],
    "pumoom": [
      {
        "to": "gelolm",
        "kind": "dark",
        "priority": 70,
        "conditions": {
          "minLevel": 22,
          "minFood": 37,
          "minHpRatio": 0.6,
          "maxHappiness": 45,
          "minFaints": 2,
          "minDesperationTime": 8,
          "minCareMistakes": 2
        },
        "note": ""
      },
      {
        "to": "embomar",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 22,
          "minFood": 75,
          "minHappiness": 65,
          "minHpRatio": 0.6,
          "minKillsAttribute": {
            "Plague": 12
          }
        },
        "note": ""
      },
      {
        "to": "melomar",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 22,
          "minFood": 75,
          "minHappiness": 65,
          "minHpRatio": 0.6
        },
        "note": ""
      },
      {
        "to": "porborus",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 22,
          "minFood": 75,
          "minHappiness": 65,
          "minHpRatio": 0.6
        },
        "note": ""
      },
      {
        "to": "bolbomar",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 22,
          "minFood": 75,
          "minHappiness": 75,
          "minHpRatio": 0.6
        },
        "note": ""
      },
      {
        "to": "oldglop",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 20,
          "maxFood": 35,
          "maxHappiness": 35,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "bolbomar",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 22,
          "minFood": 50,
          "minHappiness": 50,
          "minHpRatio": 0.4
        },
        "note": ""
      }
    ],
    "flumoom": [
      {
        "to": "melorus",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 22,
          "minFood": 75,
          "minHappiness": 65,
          "minHpRatio": 0.6
        },
        "note": ""
      },
      {
        "to": "belomar",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 22,
          "minFood": 75,
          "minHappiness": 65,
          "minHpRatio": 0.6
        },
        "note": ""
      },
      {
        "to": "brimorus",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 22,
          "minFood": 75,
          "minHappiness": 75,
          "minHpRatio": 0.6
        },
        "note": ""
      },
      {
        "to": "oldglop",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 20,
          "maxFood": 35,
          "maxHappiness": 35,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "brimorus",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 22,
          "minFood": 50,
          "minHappiness": 50,
          "minHpRatio": 0.4
        },
        "note": ""
      }
    ],
    "marboom": [
      {
        "to": "marborus",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 22,
          "minFood": 75,
          "minHappiness": 65,
          "minHpRatio": 0.6,
          "mostFood": "berry"
        },
        "note": ""
      },
      {
        "to": "oldglop",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 22,
          "minFood": 75,
          "minHappiness": 65,
          "minHpRatio": 0.6,
          "minKillsAttribute": {
            "Pure": 12
          }
        },
        "note": ""
      },
      {
        "to": "zumborus",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 22,
          "minFood": 75,
          "minHappiness": 65,
          "minHpRatio": 0.6
        },
        "note": ""
      },
      {
        "to": "embomar",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 22,
          "minFood": 75,
          "minHappiness": 75,
          "minHpRatio": 0.6
        },
        "note": ""
      },
      {
        "to": "oldglop",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 20,
          "maxFood": 35,
          "maxHappiness": 35,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "embomar",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 22,
          "minFood": 50,
          "minHappiness": 50,
          "minHpRatio": 0.4
        },
        "note": ""
      }
    ],
    "whimoom": [
      {
        "to": "muborus",
        "kind": "dark",
        "priority": 70,
        "conditions": {
          "minLevel": 22,
          "minFood": 37,
          "minHpRatio": 0.6,
          "maxHappiness": 45,
          "minFaints": 2,
          "minDesperationTime": 8,
          "minCareMistakes": 2
        },
        "note": ""
      },
      {
        "to": "blimomar",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 22,
          "minFood": 75,
          "minHappiness": 65,
          "minHpRatio": 0.6,
          "minKillsAttribute": {
            "Pure": 12
          }
        },
        "note": ""
      },
      {
        "to": "brimorus",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 22,
          "minFood": 75,
          "minHappiness": 75,
          "minHpRatio": 0.6
        },
        "note": ""
      },
      {
        "to": "oldglop",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 20,
          "maxFood": 35,
          "maxHappiness": 35,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "brimorus",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 22,
          "minFood": 50,
          "minHappiness": 50,
          "minHpRatio": 0.4
        },
        "note": ""
      }
    ],
    "bolboom": [
      {
        "to": "belomar",
        "kind": "dark",
        "priority": 70,
        "conditions": {
          "minLevel": 22,
          "minFood": 37,
          "minHpRatio": 0.6,
          "maxHappiness": 45,
          "minFaints": 2,
          "minDesperationTime": 8,
          "minCareMistakes": 2
        },
        "note": ""
      },
      {
        "to": "brimomar",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 22,
          "minFood": 75,
          "minHappiness": 65,
          "minHpRatio": 0.6
        },
        "note": ""
      },
      {
        "to": "embomar",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 22,
          "minFood": 75,
          "minHappiness": 65,
          "minHpRatio": 0.6
        },
        "note": ""
      },
      {
        "to": "oldglop",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 22,
          "minFood": 75,
          "minHappiness": 75,
          "minHpRatio": 0.6
        },
        "note": ""
      },
      {
        "to": "oldglop",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 20,
          "maxFood": 35,
          "maxHappiness": 35,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "oldglop",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 22,
          "minFood": 50,
          "minHappiness": 50,
          "minHpRatio": 0.4
        },
        "note": ""
      }
    ],
    "geloom": [
      {
        "to": "bolborus",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 22,
          "minFood": 75,
          "minHappiness": 65,
          "minHpRatio": 0.6
        },
        "note": ""
      },
      {
        "to": "gelorus",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 22,
          "minFood": 75,
          "minHappiness": 75,
          "minHpRatio": 0.6
        },
        "note": ""
      },
      {
        "to": "oldglop",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 20,
          "maxFood": 35,
          "maxHappiness": 35,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "gelorus",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 22,
          "minFood": 50,
          "minHappiness": 50,
          "minHpRatio": 0.4
        },
        "note": ""
      }
    ],
    "muboom": [
      {
        "to": "zimorus",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 22,
          "minFood": 75,
          "minHappiness": 65,
          "minHpRatio": 0.6,
          "mostFood": "berry"
        },
        "note": ""
      },
      {
        "to": "zimaro",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 22,
          "minFood": 75,
          "minHappiness": 65,
          "minHpRatio": 0.6,
          "mostFood": "fish",
          "minKillsAttribute": {
            "Plague": 12
          }
        },
        "note": ""
      },
      {
        "to": "emborus",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 22,
          "minFood": 75,
          "minHappiness": 75,
          "minHpRatio": 0.6
        },
        "note": ""
      },
      {
        "to": "oldglop",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 20,
          "maxFood": 35,
          "maxHappiness": 35,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "emborus",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 22,
          "minFood": 50,
          "minHappiness": 50,
          "minHpRatio": 0.4
        },
        "note": ""
      }
    ],
    "flumolm": [
      {
        "to": "pomorus",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 22,
          "minFood": 75,
          "minHappiness": 65,
          "minHpRatio": 0.6,
          "mostFood": "berry",
          "minKillsAttribute": {
            "Plague": 12
          }
        },
        "note": ""
      },
      {
        "to": "halmomar",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 22,
          "minFood": 75,
          "minHappiness": 65,
          "minHpRatio": 0.6
        },
        "note": ""
      },
      {
        "to": "flumorus",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 22,
          "minFood": 75,
          "minHappiness": 75,
          "minHpRatio": 0.6
        },
        "note": ""
      },
      {
        "to": "oldglop",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 20,
          "maxFood": 35,
          "maxHappiness": 35,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "flumorus",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 22,
          "minFood": 50,
          "minHappiness": 50,
          "minHpRatio": 0.4
        },
        "note": ""
      }
    ],
    "halmoom": [
      {
        "to": "brimorus",
        "kind": "dark",
        "priority": 70,
        "conditions": {
          "minLevel": 22,
          "minFood": 37,
          "minHpRatio": 0.6,
          "maxHappiness": 45,
          "minFaints": 2,
          "minDesperationTime": 8,
          "minCareMistakes": 2
        },
        "note": ""
      },
      {
        "to": "belomar",
        "kind": "dark",
        "priority": 70,
        "conditions": {
          "minLevel": 22,
          "minFood": 37,
          "minHpRatio": 0.6,
          "maxHappiness": 45,
          "minFaints": 2,
          "minDesperationTime": 8,
          "minCareMistakes": 2
        },
        "note": ""
      },
      {
        "to": "oldglop",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 22,
          "minFood": 75,
          "minHappiness": 75,
          "minHpRatio": 0.6
        },
        "note": ""
      },
      {
        "to": "oldglop",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 20,
          "maxFood": 35,
          "maxHappiness": 35,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "oldglop",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 22,
          "minFood": 50,
          "minHappiness": 50,
          "minHpRatio": 0.4
        },
        "note": ""
      }
    ],
    "beloom": [
      {
        "to": "halmomar",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 22,
          "minFood": 75,
          "minHappiness": 65,
          "minHpRatio": 0.6,
          "minKillsAttribute": {
            "Plague": 12
          }
        },
        "note": ""
      },
      {
        "to": "shilorus",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 22,
          "minFood": 75,
          "minHappiness": 75,
          "minHpRatio": 0.6
        },
        "note": ""
      },
      {
        "to": "oldglop",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 20,
          "maxFood": 35,
          "maxHappiness": 35,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "shilorus",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 22,
          "minFood": 50,
          "minHappiness": 50,
          "minHpRatio": 0.4
        },
        "note": ""
      }
    ],
    "zumboom": [
      {
        "to": "brimorus",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 22,
          "minFood": 75,
          "minHappiness": 65,
          "minHpRatio": 0.6
        },
        "note": ""
      },
      {
        "to": "belomar",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 22,
          "minFood": 75,
          "minHappiness": 65,
          "minHpRatio": 0.6
        },
        "note": ""
      },
      {
        "to": "zumborus",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 22,
          "minFood": 75,
          "minHappiness": 65,
          "minHpRatio": 0.6
        },
        "note": ""
      },
      {
        "to": "oldglop",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 22,
          "minFood": 75,
          "minHappiness": 75,
          "minHpRatio": 0.6
        },
        "note": ""
      },
      {
        "to": "oldglop",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 20,
          "maxFood": 35,
          "maxHappiness": 35,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "oldglop",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 22,
          "minFood": 50,
          "minHappiness": 50,
          "minHpRatio": 0.4
        },
        "note": ""
      }
    ],
    "porboom": [
      {
        "to": "porborus",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 22,
          "minFood": 75,
          "minHappiness": 65,
          "minHpRatio": 0.6
        },
        "note": ""
      },
      {
        "to": "lomborus",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 22,
          "minFood": 75,
          "minHappiness": 75,
          "minHpRatio": 0.6
        },
        "note": ""
      },
      {
        "to": "oldglop",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 20,
          "maxFood": 35,
          "maxHappiness": 35,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "lomborus",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 22,
          "minFood": 50,
          "minHappiness": 50,
          "minHpRatio": 0.4
        },
        "note": ""
      }
    ],
    "brimoom": [
      {
        "to": "emborus",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 22,
          "minFood": 75,
          "minHappiness": 65,
          "minHpRatio": 0.6,
          "mostFood": "fish",
          "minKillsAttribute": {
            "Pure": 12
          }
        },
        "note": ""
      },
      {
        "to": "plubomar",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 22,
          "minFood": 75,
          "minHappiness": 65,
          "minHpRatio": 0.6,
          "mostFood": "meat",
          "minKillsAttribute": {
            "Pure": 12
          }
        },
        "note": ""
      },
      {
        "to": "brimorus",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 22,
          "minFood": 75,
          "minHappiness": 75,
          "minHpRatio": 0.6
        },
        "note": ""
      },
      {
        "to": "oldglop",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 20,
          "maxFood": 35,
          "maxHappiness": 35,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "brimorus",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 22,
          "minFood": 50,
          "minHappiness": 50,
          "minHpRatio": 0.4
        },
        "note": ""
      }
    ],
    "bolbolm": [
      {
        "to": "lomborus",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 22,
          "minFood": 75,
          "minHappiness": 65,
          "minHpRatio": 0.6,
          "mostFood": "berry",
          "minKillsAttribute": {
            "Plague": 12
          }
        },
        "note": ""
      },
      {
        "to": "porborus",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 22,
          "minFood": 75,
          "minHappiness": 65,
          "minHpRatio": 0.6
        },
        "note": ""
      },
      {
        "to": "bolbomar",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 22,
          "minFood": 75,
          "minHappiness": 75,
          "minHpRatio": 0.6
        },
        "note": ""
      },
      {
        "to": "oldglop",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 20,
          "maxFood": 35,
          "maxHappiness": 35,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "bolbomar",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 22,
          "minFood": 50,
          "minHappiness": 50,
          "minHpRatio": 0.4
        },
        "note": ""
      }
    ],
    "mubolm": [
      {
        "to": "mubogon",
        "kind": "dark",
        "priority": 70,
        "conditions": {
          "minLevel": 22,
          "minFood": 37,
          "minHpRatio": 0.6,
          "maxHappiness": 45,
          "minFaints": 2,
          "minDesperationTime": 8,
          "minCareMistakes": 2
        },
        "note": ""
      },
      {
        "to": "belorus",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 22,
          "minFood": 75,
          "minHappiness": 65,
          "minHpRatio": 0.6
        },
        "note": ""
      },
      {
        "to": "muborus",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 22,
          "minFood": 75,
          "minHappiness": 75,
          "minHpRatio": 0.6
        },
        "note": ""
      },
      {
        "to": "oldglop",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 20,
          "maxFood": 35,
          "maxHappiness": 35,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "muborus",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 22,
          "minFood": 50,
          "minHappiness": 50,
          "minHpRatio": 0.4
        },
        "note": ""
      }
    ],
    "emboom": [
      {
        "to": "zumborus",
        "kind": "dark",
        "priority": 70,
        "conditions": {
          "minLevel": 22,
          "minFood": 37,
          "minHpRatio": 0.6,
          "maxHappiness": 45,
          "minFaints": 2,
          "minDesperationTime": 8,
          "minCareMistakes": 2
        },
        "note": ""
      },
      {
        "to": "oldglop",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 22,
          "minFood": 75,
          "minHappiness": 65,
          "minHpRatio": 0.6
        },
        "note": ""
      },
      {
        "to": "zimorus",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 22,
          "minFood": 75,
          "minHappiness": 65,
          "minHpRatio": 0.6,
          "mostFood": "berry"
        },
        "note": ""
      },
      {
        "to": "embomar",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 22,
          "minFood": 75,
          "minHappiness": 75,
          "minHpRatio": 0.6
        },
        "note": ""
      },
      {
        "to": "oldglop",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 20,
          "maxFood": 35,
          "maxHappiness": 35,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "embomar",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 22,
          "minFood": 50,
          "minHappiness": 50,
          "minHpRatio": 0.4
        },
        "note": ""
      }
    ],
    "whimolm": [
      {
        "to": "brimorus",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 22,
          "minFood": 75,
          "minHappiness": 75,
          "minHpRatio": 0.6
        },
        "note": ""
      },
      {
        "to": "oldglop",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 20,
          "maxFood": 35,
          "maxHappiness": 35,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "brimorus",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 22,
          "minFood": 50,
          "minHappiness": 50,
          "minHpRatio": 0.4
        },
        "note": ""
      }
    ],
    "nimboom": [
      {
        "to": "brimorus",
        "kind": "dark",
        "priority": 70,
        "conditions": {
          "minLevel": 22,
          "minFood": 37,
          "minHpRatio": 0.6,
          "maxHappiness": 45,
          "minFaints": 2,
          "minDesperationTime": 8,
          "minCareMistakes": 2
        },
        "note": ""
      },
      {
        "to": "mubogon",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 22,
          "minFood": 75,
          "minHappiness": 75,
          "minHpRatio": 0.6
        },
        "note": ""
      },
      {
        "to": "oldglop",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 20,
          "maxFood": 35,
          "maxHappiness": 35,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "mubogon",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 22,
          "minFood": 50,
          "minHappiness": 50,
          "minHpRatio": 0.4
        },
        "note": ""
      }
    ],
    "halmolm": [
      {
        "to": "flumorus",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 22,
          "minFood": 75,
          "minHappiness": 65,
          "minHpRatio": 0.6,
          "mostFood": "berry",
          "minKillsAttribute": {
            "Plague": 12
          }
        },
        "note": ""
      },
      {
        "to": "pomorus",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 22,
          "minFood": 75,
          "minHappiness": 65,
          "minHpRatio": 0.6,
          "mostFood": "berry",
          "minKillsAttribute": {
            "Plague": 12
          }
        },
        "note": ""
      },
      {
        "to": "blimomar",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 22,
          "minFood": 75,
          "minHappiness": 65,
          "minHpRatio": 0.6,
          "minKillsAttribute": {
            "Plague": 12
          }
        },
        "note": ""
      },
      {
        "to": "brimomar",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 22,
          "minFood": 75,
          "minHappiness": 65,
          "minHpRatio": 0.6
        },
        "note": ""
      },
      {
        "to": "melomar",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 22,
          "minFood": 75,
          "minHappiness": 65,
          "minHpRatio": 0.6,
          "minKillsAttribute": {
            "Plague": 12
          }
        },
        "note": ""
      },
      {
        "to": "halmomar",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 22,
          "minFood": 75,
          "minHappiness": 75,
          "minHpRatio": 0.6
        },
        "note": ""
      },
      {
        "to": "oldglop",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 20,
          "maxFood": 35,
          "maxHappiness": 35,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "halmomar",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 22,
          "minFood": 50,
          "minHappiness": 50,
          "minHpRatio": 0.4
        },
        "note": ""
      }
    ],
    "shiloom": [
      {
        "to": "halmomar",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 22,
          "minFood": 75,
          "minHappiness": 65,
          "minHpRatio": 0.6,
          "minKillsAttribute": {
            "Pure": 12
          }
        },
        "note": ""
      },
      {
        "to": "porborus",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 22,
          "minFood": 75,
          "minHappiness": 65,
          "minHpRatio": 0.6
        },
        "note": ""
      },
      {
        "to": "shilorus",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 22,
          "minFood": 75,
          "minHappiness": 75,
          "minHpRatio": 0.6
        },
        "note": ""
      },
      {
        "to": "oldglop",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 20,
          "maxFood": 35,
          "maxHappiness": 35,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "shilorus",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 22,
          "minFood": 50,
          "minHappiness": 50,
          "minHpRatio": 0.4
        },
        "note": ""
      }
    ],
    "gelolm": [
      {
        "to": "embomar",
        "kind": "dark",
        "priority": 70,
        "conditions": {
          "minLevel": 22,
          "minFood": 37,
          "minHpRatio": 0.6,
          "maxHappiness": 45,
          "minFaints": 2,
          "minDesperationTime": 8,
          "minCareMistakes": 2
        },
        "note": ""
      },
      {
        "to": "brimomar",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 22,
          "minFood": 75,
          "minHappiness": 65,
          "minHpRatio": 0.6
        },
        "note": ""
      },
      {
        "to": "belomar",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 22,
          "minFood": 75,
          "minHappiness": 75,
          "minHpRatio": 0.6
        },
        "note": ""
      },
      {
        "to": "oldglop",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 20,
          "maxFood": 35,
          "maxHappiness": 35,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "belomar",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 22,
          "minFood": 50,
          "minHappiness": 50,
          "minHpRatio": 0.4
        },
        "note": ""
      }
    ],
    "flumaro": [
      {
        "to": "brimorus",
        "kind": "dark",
        "priority": 70,
        "conditions": {
          "minLevel": 22,
          "minFood": 37,
          "minHpRatio": 0.6,
          "maxHappiness": 45,
          "minFaints": 2,
          "minDesperationTime": 8,
          "minCareMistakes": 2
        },
        "note": ""
      },
      {
        "to": "melorus",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 22,
          "minFood": 75,
          "minHappiness": 65,
          "minHpRatio": 0.6
        },
        "note": ""
      },
      {
        "to": "plubomar",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 22,
          "minFood": 75,
          "minHappiness": 65,
          "minHpRatio": 0.6,
          "mostFood": "meat",
          "minKillsAttribute": {
            "Pure": 12
          }
        },
        "note": ""
      },
      {
        "to": "lomborus",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 22,
          "minFood": 75,
          "minHappiness": 75,
          "minHpRatio": 0.6
        },
        "note": ""
      },
      {
        "to": "oldglop",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 20,
          "maxFood": 35,
          "maxHappiness": 35,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "lomborus",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 22,
          "minFood": 50,
          "minHappiness": 50,
          "minHpRatio": 0.4
        },
        "note": ""
      }
    ],
    "marbolm": [
      {
        "to": "marborus",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 22,
          "minFood": 75,
          "minHappiness": 65,
          "minHpRatio": 0.6,
          "mostFood": "berry",
          "minKillsAttribute": {
            "Plague": 12
          }
        },
        "note": ""
      },
      {
        "to": "brimomar",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 22,
          "minFood": 75,
          "minHappiness": 65,
          "minHpRatio": 0.6
        },
        "note": ""
      },
      {
        "to": "embomar",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 22,
          "minFood": 75,
          "minHappiness": 75,
          "minHpRatio": 0.6
        },
        "note": ""
      },
      {
        "to": "oldglop",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 20,
          "maxFood": 35,
          "maxHappiness": 35,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "embomar",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 22,
          "minFood": 50,
          "minHappiness": 50,
          "minHpRatio": 0.4
        },
        "note": ""
      }
    ],
    "marbaro": [
      {
        "to": "marborus",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 22,
          "minFood": 75,
          "minHappiness": 65,
          "minHpRatio": 0.6,
          "mostFood": "berry",
          "minKillsAttribute": {
            "Plague": 12
          }
        },
        "note": ""
      },
      {
        "to": "bolbomar",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 22,
          "minFood": 75,
          "minHappiness": 65,
          "minHpRatio": 0.6,
          "mostFood": "meat",
          "minKillsAttribute": {
            "Plague": 12
          }
        },
        "note": ""
      },
      {
        "to": "brimomar",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 22,
          "minFood": 75,
          "minHappiness": 65,
          "minHpRatio": 0.6
        },
        "note": ""
      },
      {
        "to": "embomar",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 22,
          "minFood": 75,
          "minHappiness": 75,
          "minHpRatio": 0.6
        },
        "note": ""
      },
      {
        "to": "oldglop",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 20,
          "maxFood": 35,
          "maxHappiness": 35,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "embomar",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 22,
          "minFood": 50,
          "minHappiness": 50,
          "minHpRatio": 0.4
        },
        "note": ""
      }
    ],
    "blimolm": [
      {
        "to": "brimorus",
        "kind": "dark",
        "priority": 70,
        "conditions": {
          "minLevel": 22,
          "minFood": 37,
          "minHpRatio": 0.6,
          "maxHappiness": 45,
          "minFaints": 2,
          "minDesperationTime": 8,
          "minCareMistakes": 2
        },
        "note": ""
      },
      {
        "to": "zimorus",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 22,
          "minFood": 75,
          "minHappiness": 65,
          "minHpRatio": 0.6,
          "mostFood": "berry"
        },
        "note": ""
      },
      {
        "to": "blimorus",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 22,
          "minFood": 75,
          "minHappiness": 75,
          "minHpRatio": 0.6
        },
        "note": ""
      },
      {
        "to": "oldglop",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 20,
          "maxFood": 35,
          "maxHappiness": 35,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "blimorus",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 22,
          "minFood": 50,
          "minHappiness": 50,
          "minHpRatio": 0.4
        },
        "note": ""
      }
    ],
    "melolm": [
      {
        "to": "pomorus",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 22,
          "minFood": 75,
          "minHappiness": 65,
          "minHpRatio": 0.6,
          "mostFood": "berry",
          "minKillsAttribute": {
            "Plague": 12
          }
        },
        "note": ""
      },
      {
        "to": "bolbomar",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 22,
          "minFood": 75,
          "minHappiness": 65,
          "minHpRatio": 0.6,
          "mostFood": "meat"
        },
        "note": ""
      },
      {
        "to": "halmomar",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 22,
          "minFood": 75,
          "minHappiness": 65,
          "minHpRatio": 0.6
        },
        "note": ""
      },
      {
        "to": "porborus",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 22,
          "minFood": 75,
          "minHappiness": 65,
          "minHpRatio": 0.6
        },
        "note": ""
      },
      {
        "to": "melomar",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 22,
          "minFood": 75,
          "minHappiness": 75,
          "minHpRatio": 0.6
        },
        "note": ""
      },
      {
        "to": "oldglop",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 20,
          "maxFood": 35,
          "maxHappiness": 35,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "melomar",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 22,
          "minFood": 50,
          "minHappiness": 50,
          "minHpRatio": 0.4
        },
        "note": ""
      }
    ],
    "nimbolm": [
      {
        "to": "nimborus",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 22,
          "minFood": 75,
          "minHappiness": 65,
          "minHpRatio": 0.6,
          "minKillsAttribute": {
            "Plague": 12
          }
        },
        "note": ""
      },
      {
        "to": "zimorus",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 22,
          "minFood": 75,
          "minHappiness": 65,
          "minHpRatio": 0.6,
          "mostFood": "berry"
        },
        "note": ""
      },
      {
        "to": "lumomar",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 22,
          "minFood": 75,
          "minHappiness": 75,
          "minHpRatio": 0.6
        },
        "note": ""
      },
      {
        "to": "oldglop",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 20,
          "maxFood": 35,
          "maxHappiness": 35,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "lumomar",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 22,
          "minFood": 50,
          "minHappiness": 50,
          "minHpRatio": 0.4
        },
        "note": ""
      }
    ],
    "zimoom": [
      {
        "to": "zimorus",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 22,
          "minFood": 75,
          "minHappiness": 65,
          "minHpRatio": 0.6,
          "mostFood": "berry"
        },
        "note": ""
      },
      {
        "to": "emborus",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 22,
          "minFood": 75,
          "minHappiness": 75,
          "minHpRatio": 0.6
        },
        "note": ""
      },
      {
        "to": "oldglop",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 20,
          "maxFood": 35,
          "maxHappiness": 35,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "emborus",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 22,
          "minFood": 50,
          "minHappiness": 50,
          "minHpRatio": 0.4
        },
        "note": ""
      }
    ],
    "pomoom": [
      {
        "to": "pluborus",
        "kind": "dark",
        "priority": 70,
        "conditions": {
          "minLevel": 22,
          "minFood": 37,
          "minHpRatio": 0.6,
          "maxHappiness": 45,
          "minFaints": 2,
          "minDesperationTime": 8,
          "minCareMistakes": 2
        },
        "note": ""
      },
      {
        "to": "gelorus",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 22,
          "minFood": 75,
          "minHappiness": 65,
          "minHpRatio": 0.6,
          "mostFood": "meat"
        },
        "note": ""
      },
      {
        "to": "plubomar",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 22,
          "minFood": 75,
          "minHappiness": 65,
          "minHpRatio": 0.6,
          "mostFood": "meat",
          "minKillsAttribute": {
            "Pure": 12
          }
        },
        "note": ""
      },
      {
        "to": "brimorus",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 22,
          "minFood": 75,
          "minHappiness": 75,
          "minHpRatio": 0.6
        },
        "note": ""
      },
      {
        "to": "oldglop",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 20,
          "maxFood": 35,
          "maxHappiness": 35,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "brimorus",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 22,
          "minFood": 50,
          "minHappiness": 50,
          "minHpRatio": 0.4
        },
        "note": ""
      }
    ],
    "zumbolm": [
      {
        "to": "bolborus",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 22,
          "minFood": 75,
          "minHappiness": 75,
          "minHpRatio": 0.6
        },
        "note": ""
      },
      {
        "to": "oldglop",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 20,
          "maxFood": 35,
          "maxHappiness": 35,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "bolborus",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 22,
          "minFood": 50,
          "minHappiness": 50,
          "minHpRatio": 0.4
        },
        "note": ""
      }
    ],
    "zimolm": [
      {
        "to": "zimorus",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 22,
          "minFood": 75,
          "minHappiness": 65,
          "minHpRatio": 0.6,
          "mostFood": "berry"
        },
        "note": ""
      },
      {
        "to": "emborus",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 22,
          "minFood": 75,
          "minHappiness": 75,
          "minHpRatio": 0.6
        },
        "note": ""
      },
      {
        "to": "oldglop",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 20,
          "maxFood": 35,
          "maxHappiness": 35,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "emborus",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 22,
          "minFood": 50,
          "minHappiness": 50,
          "minHpRatio": 0.4
        },
        "note": ""
      }
    ],
    "pluboom": [
      {
        "to": "pluborus",
        "kind": "dark",
        "priority": 70,
        "conditions": {
          "minLevel": 22,
          "minFood": 37,
          "minHpRatio": 0.6,
          "maxHappiness": 45,
          "minFaints": 2,
          "minDesperationTime": 8,
          "minCareMistakes": 2
        },
        "note": ""
      },
      {
        "to": "brimorus",
        "kind": "dark",
        "priority": 70,
        "conditions": {
          "minLevel": 22,
          "minFood": 37,
          "minHpRatio": 0.6,
          "maxHappiness": 45,
          "minFaints": 2,
          "minDesperationTime": 8,
          "minCareMistakes": 2
        },
        "note": ""
      },
      {
        "to": "plubomar",
        "kind": "standard",
        "priority": 52,
        "conditions": {
          "minLevel": 22,
          "minFood": 75,
          "minHappiness": 75,
          "minHpRatio": 0.6
        },
        "note": "",
        "existingGate": true
      },
      {
        "to": "oldglop",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 20,
          "maxFood": 35,
          "maxHappiness": 35,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "plubomar",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 22,
          "minFood": 50,
          "minHappiness": 50,
          "minHpRatio": 0.4
        },
        "note": ""
      }
    ],
    "lumoom": [
      {
        "to": "brimorus",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 22,
          "minFood": 75,
          "minHappiness": 65,
          "minHpRatio": 0.6,
          "minKillsAttribute": {
            "Plague": 12
          }
        },
        "note": ""
      },
      {
        "to": "belomar",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 22,
          "minFood": 75,
          "minHappiness": 65,
          "minHpRatio": 0.6,
          "minKillsAttribute": {
            "Plague": 12
          }
        },
        "note": ""
      },
      {
        "to": "zimorus",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 22,
          "minFood": 75,
          "minHappiness": 65,
          "minHpRatio": 0.6,
          "mostFood": "berry"
        },
        "note": ""
      },
      {
        "to": "nimborus",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 22,
          "minFood": 75,
          "minHappiness": 75,
          "minHpRatio": 0.6
        },
        "note": ""
      },
      {
        "to": "oldglop",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 20,
          "maxFood": 35,
          "maxHappiness": 35,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "nimborus",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 22,
          "minFood": 50,
          "minHappiness": 50,
          "minHpRatio": 0.4
        },
        "note": ""
      }
    ],
    "volmoom": [
      {
        "to": "mubaro",
        "kind": "dark",
        "priority": 70,
        "conditions": {
          "minLevel": 22,
          "minFood": 37,
          "minHpRatio": 0.6,
          "maxHappiness": 45,
          "minFaints": 2,
          "minDesperationTime": 8,
          "minCareMistakes": 2
        },
        "note": ""
      },
      {
        "to": "brimomar",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 22,
          "minFood": 75,
          "minHappiness": 65,
          "minHpRatio": 0.6
        },
        "note": ""
      },
      {
        "to": "shilorus",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 22,
          "minFood": 75,
          "minHappiness": 65,
          "minHpRatio": 0.6,
          "minKillsAttribute": {
            "Plague": 12
          }
        },
        "note": ""
      },
      {
        "to": "melomar",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 22,
          "minFood": 75,
          "minHappiness": 65,
          "minHpRatio": 0.6
        },
        "note": ""
      },
      {
        "to": "zimorus",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 22,
          "minFood": 75,
          "minHappiness": 65,
          "minHpRatio": 0.6,
          "mostFood": "berry"
        },
        "note": ""
      },
      {
        "to": "oldglop",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 22,
          "minFood": 75,
          "minHappiness": 75,
          "minHpRatio": 0.6
        },
        "note": ""
      },
      {
        "to": "oldglop",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 20,
          "maxFood": 35,
          "maxHappiness": 35,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "oldglop",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 22,
          "minFood": 50,
          "minHappiness": 50,
          "minHpRatio": 0.4
        },
        "note": ""
      }
    ],
    "brimolm": [
      {
        "to": "blimorus",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 22,
          "minFood": 75,
          "minHappiness": 65,
          "minHpRatio": 0.6
        },
        "note": ""
      },
      {
        "to": "brimomar",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 22,
          "minFood": 75,
          "minHappiness": 75,
          "minHpRatio": 0.6
        },
        "note": ""
      },
      {
        "to": "oldglop",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 20,
          "maxFood": 35,
          "maxHappiness": 35,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "brimomar",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 22,
          "minFood": 50,
          "minHappiness": 50,
          "minHpRatio": 0.4
        },
        "note": ""
      }
    ],
    "belolm": [
      {
        "to": "belorus",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 22,
          "minFood": 75,
          "minHappiness": 65,
          "minHpRatio": 0.6
        },
        "note": ""
      },
      {
        "to": "belomar",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 22,
          "minFood": 75,
          "minHappiness": 75,
          "minHpRatio": 0.6
        },
        "note": ""
      },
      {
        "to": "oldglop",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 20,
          "maxFood": 35,
          "maxHappiness": 35,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "belomar",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 22,
          "minFood": 50,
          "minHappiness": 50,
          "minHpRatio": 0.4
        },
        "note": ""
      }
    ],
    "bolbaro": [
      {
        "to": "embomar",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 22,
          "minFood": 75,
          "minHappiness": 65,
          "minHpRatio": 0.6,
          "minKillsAttribute": {
            "Pure": 12
          }
        },
        "note": ""
      },
      {
        "to": "bolborus",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 22,
          "minFood": 75,
          "minHappiness": 75,
          "minHpRatio": 0.6
        },
        "note": ""
      },
      {
        "to": "oldglop",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 20,
          "maxFood": 35,
          "maxHappiness": 35,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "bolborus",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 22,
          "minFood": 50,
          "minHappiness": 50,
          "minHpRatio": 0.4
        },
        "note": ""
      }
    ],
    "morboom": [
      {
        "to": "plubomar",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 22,
          "minFood": 75,
          "minHappiness": 65,
          "minHpRatio": 0.6,
          "mostFood": "meat"
        },
        "note": ""
      },
      {
        "to": "gelorus",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 22,
          "minFood": 75,
          "minHappiness": 75,
          "minHpRatio": 0.6
        },
        "note": ""
      },
      {
        "to": "oldglop",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 20,
          "maxFood": 35,
          "maxHappiness": 35,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "gelorus",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 22,
          "minFood": 50,
          "minHappiness": 50,
          "minHpRatio": 0.4
        },
        "note": ""
      }
    ],
    "lomboom": [
      {
        "to": "porborus",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 22,
          "minFood": 75,
          "minHappiness": 65,
          "minHpRatio": 0.6
        },
        "note": ""
      },
      {
        "to": "lomborus",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 22,
          "minFood": 75,
          "minHappiness": 75,
          "minHpRatio": 0.6
        },
        "note": ""
      },
      {
        "to": "oldglop",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 20,
          "maxFood": 35,
          "maxHappiness": 35,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "lomborus",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 22,
          "minFood": 50,
          "minHappiness": 50,
          "minHpRatio": 0.4
        },
        "note": ""
      }
    ],
    "belaro": [
      {
        "to": "belomar",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 22,
          "minFood": 75,
          "minHappiness": 75,
          "minHpRatio": 0.6
        },
        "note": ""
      },
      {
        "to": "oldglop",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 20,
          "maxFood": 35,
          "maxHappiness": 35,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "belomar",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 22,
          "minFood": 50,
          "minHappiness": 50,
          "minHpRatio": 0.4
        },
        "note": ""
      }
    ],
    "morbolm": [
      {
        "to": "embomar",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 22,
          "minFood": 75,
          "minHappiness": 65,
          "minHpRatio": 0.6
        },
        "note": ""
      },
      {
        "to": "porborus",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 22,
          "minFood": 75,
          "minHappiness": 65,
          "minHpRatio": 0.6
        },
        "note": ""
      },
      {
        "to": "zimorus",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 22,
          "minFood": 75,
          "minHappiness": 65,
          "minHpRatio": 0.6,
          "mostFood": "berry"
        },
        "note": ""
      },
      {
        "to": "oldglop",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 22,
          "minFood": 75,
          "minHappiness": 75,
          "minHpRatio": 0.6
        },
        "note": ""
      },
      {
        "to": "oldglop",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 20,
          "maxFood": 35,
          "maxHappiness": 35,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "oldglop",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 22,
          "minFood": 50,
          "minHappiness": 50,
          "minHpRatio": 0.4
        },
        "note": ""
      }
    ],
    "lumolm": [
      {
        "to": "nimborus",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 22,
          "minFood": 75,
          "minHappiness": 65,
          "minHpRatio": 0.6,
          "minKillsAttribute": {
            "Plague": 12
          }
        },
        "note": ""
      },
      {
        "to": "zimorus",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 22,
          "minFood": 75,
          "minHappiness": 65,
          "minHpRatio": 0.6,
          "mostFood": "berry"
        },
        "note": ""
      },
      {
        "to": "lumomar",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 22,
          "minFood": 75,
          "minHappiness": 75,
          "minHpRatio": 0.6
        },
        "note": ""
      },
      {
        "to": "oldglop",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 20,
          "maxFood": 35,
          "maxHappiness": 35,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "lumomar",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 22,
          "minFood": 50,
          "minHappiness": 50,
          "minHpRatio": 0.4
        },
        "note": ""
      }
    ],
    "plubolm": [
      {
        "to": "belomar",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 22,
          "minFood": 75,
          "minHappiness": 65,
          "minHpRatio": 0.6,
          "minKillsAttribute": {
            "Plague": 12
          }
        },
        "note": ""
      },
      {
        "to": "zumborus",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 22,
          "minFood": 75,
          "minHappiness": 65,
          "minHpRatio": 0.6,
          "minKillsAttribute": {
            "Plague": 12
          }
        },
        "note": ""
      },
      {
        "to": "embomar",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 22,
          "minFood": 75,
          "minHappiness": 75,
          "minHpRatio": 0.6
        },
        "note": ""
      },
      {
        "to": "oldglop",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 20,
          "maxFood": 35,
          "maxHappiness": 35,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "embomar",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 22,
          "minFood": 50,
          "minHappiness": 50,
          "minHpRatio": 0.4
        },
        "note": ""
      }
    ],
    "lumaro": [
      {
        "to": "blimorus",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 22,
          "minFood": 75,
          "minHappiness": 65,
          "minHpRatio": 0.6,
          "mostFood": "berry",
          "minKillsAttribute": {
            "Plague": 12
          }
        },
        "note": ""
      },
      {
        "to": "blimomar",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 22,
          "minFood": 75,
          "minHappiness": 65,
          "minHpRatio": 0.6,
          "minKillsAttribute": {
            "Plague": 12
          }
        },
        "note": ""
      },
      {
        "to": "halmomar",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 22,
          "minFood": 75,
          "minHappiness": 65,
          "minHpRatio": 0.6,
          "minKillsAttribute": {
            "Plague": 12
          }
        },
        "note": ""
      },
      {
        "to": "lumorus",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 22,
          "minFood": 75,
          "minHappiness": 75,
          "minHpRatio": 0.6
        },
        "note": ""
      },
      {
        "to": "oldglop",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 20,
          "maxFood": 35,
          "maxHappiness": 35,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "lumorus",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 22,
          "minFood": 50,
          "minHappiness": 50,
          "minHpRatio": 0.4
        },
        "note": ""
      }
    ],
    "luloom": [
      {
        "to": "brimorus",
        "kind": "dark",
        "priority": 70,
        "conditions": {
          "minLevel": 22,
          "minFood": 37,
          "minHpRatio": 0.6,
          "maxHappiness": 45,
          "minFaints": 2,
          "minDesperationTime": 8,
          "minCareMistakes": 2
        },
        "note": ""
      },
      {
        "to": "blimomar",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 22,
          "minFood": 75,
          "minHappiness": 65,
          "minHpRatio": 0.6
        },
        "note": ""
      },
      {
        "to": "halmomar",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 22,
          "minFood": 75,
          "minHappiness": 65,
          "minHpRatio": 0.6
        },
        "note": ""
      },
      {
        "to": "lulorus",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 22,
          "minFood": 75,
          "minHappiness": 75,
          "minHpRatio": 0.6
        },
        "note": ""
      },
      {
        "to": "oldglop",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 20,
          "maxFood": 35,
          "maxHappiness": 35,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "lulorus",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 22,
          "minFood": 50,
          "minHappiness": 50,
          "minHpRatio": 0.4
        },
        "note": ""
      }
    ],
    "embolm": [
      {
        "to": "zimorus",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 22,
          "minFood": 75,
          "minHappiness": 65,
          "minHpRatio": 0.6,
          "mostFood": "berry"
        },
        "note": ""
      },
      {
        "to": "emborus",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 22,
          "minFood": 75,
          "minHappiness": 75,
          "minHpRatio": 0.6
        },
        "note": ""
      },
      {
        "to": "oldglop",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 20,
          "maxFood": 35,
          "maxHappiness": 35,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "emborus",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 22,
          "minFood": 50,
          "minHappiness": 50,
          "minHpRatio": 0.4
        },
        "note": ""
      }
    ],
    "embaro": [
      {
        "to": "lomborus",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 22,
          "minFood": 75,
          "minHappiness": 65,
          "minHpRatio": 0.6,
          "mostFood": "berry"
        },
        "note": ""
      },
      {
        "to": "melomar",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 22,
          "minFood": 75,
          "minHappiness": 65,
          "minHpRatio": 0.6
        },
        "note": ""
      },
      {
        "to": "halmomar",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 22,
          "minFood": 75,
          "minHappiness": 65,
          "minHpRatio": 0.6
        },
        "note": ""
      },
      {
        "to": "zimorus",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 22,
          "minFood": 75,
          "minHappiness": 75,
          "minHpRatio": 0.6
        },
        "note": ""
      },
      {
        "to": "oldglop",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 20,
          "maxFood": 35,
          "maxHappiness": 35,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "zimorus",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 22,
          "minFood": 50,
          "minHappiness": 50,
          "minHpRatio": 0.4
        },
        "note": ""
      }
    ],
    "pumolm": [
      {
        "to": "belomar",
        "kind": "dark",
        "priority": 70,
        "conditions": {
          "minLevel": 22,
          "minFood": 37,
          "minHpRatio": 0.6,
          "maxHappiness": 45,
          "minFaints": 2,
          "minDesperationTime": 8,
          "minCareMistakes": 2
        },
        "note": ""
      },
      {
        "to": "emborus",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 22,
          "minFood": 75,
          "minHappiness": 65,
          "minHpRatio": 0.6,
          "mostFood": "fish",
          "minKillsAttribute": {
            "Pure": 12
          }
        },
        "note": ""
      },
      {
        "to": "zimorus",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 22,
          "minFood": 75,
          "minHappiness": 75,
          "minHpRatio": 0.6
        },
        "note": ""
      },
      {
        "to": "oldglop",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 20,
          "maxFood": 35,
          "maxHappiness": 35,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "zimorus",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 22,
          "minFood": 50,
          "minHappiness": 50,
          "minHpRatio": 0.4
        },
        "note": ""
      }
    ],
    "porbolm": [
      {
        "to": "lomborus",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 22,
          "minFood": 75,
          "minHappiness": 65,
          "minHpRatio": 0.6,
          "mostFood": "berry"
        },
        "note": ""
      },
      {
        "to": "embomar",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 22,
          "minFood": 75,
          "minHappiness": 65,
          "minHpRatio": 0.6
        },
        "note": ""
      },
      {
        "to": "shilorus",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 22,
          "minFood": 75,
          "minHappiness": 65,
          "minHpRatio": 0.6
        },
        "note": ""
      },
      {
        "to": "halmomar",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 22,
          "minFood": 75,
          "minHappiness": 65,
          "minHpRatio": 0.6
        },
        "note": ""
      },
      {
        "to": "porborus",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 22,
          "minFood": 75,
          "minHappiness": 75,
          "minHpRatio": 0.6
        },
        "note": ""
      },
      {
        "to": "oldglop",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 20,
          "maxFood": 35,
          "maxHappiness": 35,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "porborus",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 22,
          "minFood": 50,
          "minHappiness": 50,
          "minHpRatio": 0.4
        },
        "note": ""
      }
    ],
    "blimaro": [
      {
        "to": "blimomar",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 22,
          "minFood": 75,
          "minHappiness": 65,
          "minHpRatio": 0.6,
          "minKillsAttribute": {
            "Pure": 12
          }
        },
        "note": ""
      },
      {
        "to": "brimorus",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 22,
          "minFood": 75,
          "minHappiness": 75,
          "minHpRatio": 0.6
        },
        "note": ""
      },
      {
        "to": "oldglop",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 20,
          "maxFood": 35,
          "maxHappiness": 35,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "brimorus",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 22,
          "minFood": 50,
          "minHappiness": 50,
          "minHpRatio": 0.4
        },
        "note": ""
      }
    ],
    "pumaro": [
      {
        "to": "pumomar",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 22,
          "minFood": 75,
          "minHappiness": 65,
          "minHpRatio": 0.6
        },
        "note": ""
      },
      {
        "to": "shilorus",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 22,
          "minFood": 75,
          "minHappiness": 75,
          "minHpRatio": 0.6
        },
        "note": ""
      },
      {
        "to": "oldglop",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 20,
          "maxFood": 35,
          "maxHappiness": 35,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "shilorus",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 22,
          "minFood": 50,
          "minHappiness": 50,
          "minHpRatio": 0.4
        },
        "note": ""
      }
    ],
    "pomolm": [
      {
        "to": "plubomar",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 22,
          "minFood": 75,
          "minHappiness": 65,
          "minHpRatio": 0.6,
          "mostFood": "meat",
          "minKillsAttribute": {
            "Plague": 12
          }
        },
        "note": ""
      },
      {
        "to": "zimorus",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 22,
          "minFood": 75,
          "minHappiness": 75,
          "minHpRatio": 0.6
        },
        "note": ""
      },
      {
        "to": "oldglop",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 20,
          "maxFood": 35,
          "maxHappiness": 35,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "zimorus",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 22,
          "minFood": 50,
          "minHappiness": 50,
          "minHpRatio": 0.4
        },
        "note": ""
      }
    ],
    "pomaro": [
      {
        "to": "brimorus",
        "kind": "dark",
        "priority": 70,
        "conditions": {
          "minLevel": 22,
          "minFood": 37,
          "minHpRatio": 0.6,
          "maxHappiness": 45,
          "minFaints": 2,
          "minDesperationTime": 8,
          "minCareMistakes": 2
        },
        "note": ""
      },
      {
        "to": "pluborus",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 22,
          "minFood": 75,
          "minHappiness": 65,
          "minHpRatio": 0.6
        },
        "note": ""
      },
      {
        "to": "plubomar",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 22,
          "minFood": 75,
          "minHappiness": 65,
          "minHpRatio": 0.6,
          "mostFood": "meat",
          "minKillsAttribute": {
            "Pure": 12
          }
        },
        "note": ""
      },
      {
        "to": "pomorus",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 22,
          "minFood": 75,
          "minHappiness": 75,
          "minHpRatio": 0.6
        },
        "note": ""
      },
      {
        "to": "oldglop",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 20,
          "maxFood": 35,
          "maxHappiness": 35,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "pomorus",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 22,
          "minFood": 50,
          "minHappiness": 50,
          "minHpRatio": 0.4
        },
        "note": ""
      }
    ],
    "mubaro": [
      {
        "to": "belomar",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 22,
          "minFood": 75,
          "minHappiness": 65,
          "minHpRatio": 0.6
        },
        "note": ""
      },
      {
        "to": "zumborus",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 22,
          "minFood": 75,
          "minHappiness": 65,
          "minHpRatio": 0.6
        },
        "note": ""
      },
      {
        "to": "brimorus",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 22,
          "minFood": 75,
          "minHappiness": 75,
          "minHpRatio": 0.6
        },
        "note": ""
      },
      {
        "to": "oldglop",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 20,
          "maxFood": 35,
          "maxHappiness": 35,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "brimorus",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 22,
          "minFood": 50,
          "minHappiness": 50,
          "minHpRatio": 0.4
        },
        "note": ""
      }
    ],
    "nimbaro": [
      {
        "to": "bolbomar",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 22,
          "minFood": 75,
          "minHappiness": 65,
          "minHpRatio": 0.6,
          "mostFood": "meat"
        },
        "note": ""
      },
      {
        "to": "brimolm",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 22,
          "minFood": 75,
          "minHappiness": 65,
          "minHpRatio": 0.6
        },
        "note": ""
      },
      {
        "to": "nimborus",
        "kind": "standard",
        "priority": 52,
        "conditions": {
          "minLevel": 22,
          "minFood": 75,
          "minHappiness": 75,
          "minHpRatio": 0.6
        },
        "note": "",
        "existingGate": true
      },
      {
        "to": "oldglop",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 20,
          "maxFood": 35,
          "maxHappiness": 35,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "nimborus",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 22,
          "minFood": 50,
          "minHappiness": 50,
          "minHpRatio": 0.4
        },
        "note": ""
      }
    ],
    "morbaro": [
      {
        "to": "plubomar",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 22,
          "minFood": 75,
          "minHappiness": 65,
          "minHpRatio": 0.6,
          "mostFood": "meat"
        },
        "note": ""
      },
      {
        "to": "gelorus",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 22,
          "minFood": 75,
          "minHappiness": 75,
          "minHpRatio": 0.6
        },
        "note": ""
      },
      {
        "to": "oldglop",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 20,
          "maxFood": 35,
          "maxHappiness": 35,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "gelorus",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 22,
          "minFood": 50,
          "minHappiness": 50,
          "minHpRatio": 0.4
        },
        "note": ""
      }
    ],
    "zimaro": [
      {
        "to": "nimborus",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 22,
          "minFood": 75,
          "minHappiness": 65,
          "minHpRatio": 0.6,
          "minKillsAttribute": {
            "Plague": 12
          }
        },
        "note": ""
      },
      {
        "to": "emborus",
        "kind": "special",
        "priority": 60,
        "conditions": {
          "minLevel": 22,
          "minFood": 75,
          "minHappiness": 65,
          "minHpRatio": 0.6,
          "mostFood": "fish",
          "minKillsAttribute": {
            "Plague": 12
          }
        },
        "note": ""
      },
      {
        "to": "zimorus",
        "kind": "standard",
        "priority": 50,
        "conditions": {
          "minLevel": 22,
          "minFood": 75,
          "minHappiness": 75,
          "minHpRatio": 0.6
        },
        "note": ""
      },
      {
        "to": "oldglop",
        "kind": "neglect",
        "priority": 35,
        "conditions": {
          "minLevel": 20,
          "maxFood": 35,
          "maxHappiness": 35,
          "minHpRatio": 0
        },
        "note": ""
      },
      {
        "to": "zimorus",
        "kind": "fallback",
        "priority": 20,
        "conditions": {
          "minLevel": 22,
          "minFood": 50,
          "minHappiness": 50,
          "minHpRatio": 0.4
        },
        "note": ""
      }
    ]
  },
  "enemies": {
    "Seedling I": [
      {
        "id": "plubi",
        "name": "Plubi",
        "attribute": "None",
        "role": "swarm"
      },
      {
        "id": "morbi",
        "name": "Morbi",
        "attribute": "None",
        "role": "swarm"
      },
      {
        "id": "blimi",
        "name": "Blimi",
        "attribute": "None",
        "role": "swarm"
      },
      {
        "id": "lumi",
        "name": "Lumi",
        "attribute": "None",
        "role": "swarm"
      },
      {
        "id": "pomi",
        "name": "Pomi",
        "attribute": "None",
        "role": "swarm"
      },
      {
        "id": "mubi",
        "name": "Mubi",
        "attribute": "None",
        "role": "swarm"
      },
      {
        "id": "geli",
        "name": "Geli",
        "attribute": "None",
        "role": "swarm"
      },
      {
        "id": "bolbi",
        "name": "Bolbi",
        "attribute": "None",
        "role": "swarm"
      },
      {
        "id": "whimi",
        "name": "Whimi",
        "attribute": "None",
        "role": "swarm"
      },
      {
        "id": "zimi",
        "name": "Zimi",
        "attribute": "None",
        "role": "swarm"
      },
      {
        "id": "brimi",
        "name": "Brimi",
        "attribute": "None",
        "role": "swarm"
      },
      {
        "id": "nimbi",
        "name": "Nimbi",
        "attribute": "None",
        "role": "swarm"
      },
      {
        "id": "slumi",
        "name": "Slumi",
        "attribute": "None",
        "role": "swarm"
      },
      {
        "id": "porbi",
        "name": "Porbi",
        "attribute": "None",
        "role": "swarm"
      },
      {
        "id": "meli",
        "name": "Meli",
        "attribute": "None",
        "role": "swarm"
      },
      {
        "id": "lombi",
        "name": "Lombi",
        "attribute": "None",
        "role": "swarm"
      },
      {
        "id": "beli",
        "name": "Beli",
        "attribute": "None",
        "role": "swarm"
      },
      {
        "id": "flumi",
        "name": "Flumi",
        "attribute": "None",
        "role": "swarm"
      },
      {
        "id": "embi",
        "name": "Embi",
        "attribute": "None",
        "role": "swarm"
      },
      {
        "id": "pumi",
        "name": "Pumi",
        "attribute": "None",
        "role": "swarm"
      },
      {
        "id": "marbi",
        "name": "Marbi",
        "attribute": "None",
        "role": "swarm"
      },
      {
        "id": "luli",
        "name": "Luli",
        "attribute": "None",
        "role": "swarm"
      }
    ],
    "Seedling II (Squire)": [
      {
        "id": "bolbin",
        "name": "Bolbin",
        "attribute": "None",
        "role": "swarm"
      },
      {
        "id": "zimin",
        "name": "Zimin",
        "attribute": "None",
        "role": "swarm"
      },
      {
        "id": "melin",
        "name": "Melin",
        "attribute": "None",
        "role": "swarm"
      },
      {
        "id": "plubin",
        "name": "Plubin",
        "attribute": "None",
        "role": "swarm"
      },
      {
        "id": "morbin",
        "name": "Morbin",
        "attribute": "None",
        "role": "swarm"
      },
      {
        "id": "pomin",
        "name": "Pomin",
        "attribute": "None",
        "role": "swarm"
      },
      {
        "id": "lulin",
        "name": "Lulin",
        "attribute": "None",
        "role": "swarm"
      },
      {
        "id": "lumin",
        "name": "Lumin",
        "attribute": "None",
        "role": "swarm"
      },
      {
        "id": "zumbin",
        "name": "Zumbin",
        "attribute": "Plague",
        "role": "swarm"
      },
      {
        "id": "plubel",
        "name": "Plubel",
        "attribute": "None",
        "role": "swarm"
      },
      {
        "id": "gelin",
        "name": "Gelin",
        "attribute": "None",
        "role": "swarm"
      },
      {
        "id": "blimin",
        "name": "Blimin",
        "attribute": "None",
        "role": "swarm"
      },
      {
        "id": "whimin",
        "name": "Whimin",
        "attribute": "None",
        "role": "swarm"
      },
      {
        "id": "pumin",
        "name": "Pumin",
        "attribute": "None",
        "role": "swarm"
      },
      {
        "id": "belin",
        "name": "Belin",
        "attribute": "None",
        "role": "swarm",
        "note": ""
      },
      {
        "id": "lombin",
        "name": "Lombin",
        "attribute": "None",
        "role": "swarm"
      },
      {
        "id": "porbin",
        "name": "Porbin",
        "attribute": "None",
        "role": "swarm"
      },
      {
        "id": "flumin",
        "name": "Flumin",
        "attribute": "None",
        "role": "swarm"
      },
      {
        "id": "marbin",
        "name": "Marbin",
        "attribute": "None",
        "role": "swarm"
      },
      {
        "id": "brimin",
        "name": "Brimin",
        "attribute": "None",
        "role": "swarm"
      },
      {
        "id": "mubin",
        "name": "Mubin",
        "attribute": "None",
        "role": "swarm"
      },
      {
        "id": "nimbin",
        "name": "Nimbin",
        "attribute": "None",
        "role": "swarm"
      },
      {
        "id": "lumel",
        "name": "Lumel",
        "attribute": "None",
        "role": "swarm"
      },
      {
        "id": "embin",
        "name": "Embin",
        "attribute": "None",
        "role": "swarm"
      },
      {
        "id": "belel",
        "name": "Belel",
        "attribute": "None",
        "role": "swarm"
      },
      {
        "id": "bolbel",
        "name": "Bolbel",
        "attribute": "None",
        "role": "swarm"
      }
    ],
    "Young (Knight)": [
      {
        "id": "plub",
        "name": "Plub",
        "attribute": "Pure",
        "role": "swarm"
      },
      {
        "id": "emb",
        "name": "Emb",
        "attribute": "Free",
        "role": "fast"
      },
      {
        "id": "bolb",
        "name": "Bolb",
        "attribute": "Pure",
        "role": "fast"
      },
      {
        "id": "pluba",
        "name": "Pluba",
        "attribute": "Feral",
        "role": "swarm"
      },
      {
        "id": "volm",
        "name": "Volm",
        "attribute": "Plague",
        "role": "fast"
      },
      {
        "id": "zim",
        "name": "Zim",
        "attribute": "Feral",
        "role": "swarm"
      },
      {
        "id": "bel",
        "name": "Bel",
        "attribute": "Plague",
        "role": "fast",
        "note": ""
      },
      {
        "id": "mub",
        "name": "Mub",
        "attribute": "Plague",
        "role": "swarm"
      },
      {
        "id": "blim",
        "name": "Blim",
        "attribute": "Plague",
        "role": "bruiser"
      },
      {
        "id": "nimb",
        "name": "Nimb",
        "attribute": "Feral",
        "role": "swarm"
      },
      {
        "id": "brim",
        "name": "Brim",
        "attribute": "Plague",
        "role": "bruiser",
        "note": ""
      },
      {
        "id": "pum",
        "name": "Pum",
        "attribute": "Feral",
        "role": "swarm"
      },
      {
        "id": "bela",
        "name": "Bela",
        "attribute": "Feral",
        "role": "swarm"
      },
      {
        "id": "muba",
        "name": "Muba",
        "attribute": "Plague",
        "role": "swarm"
      },
      {
        "id": "zima",
        "name": "Zima",
        "attribute": "Pure",
        "role": "bruiser"
      },
      {
        "id": "lum",
        "name": "Lum",
        "attribute": "Feral",
        "role": "swarm"
      },
      {
        "id": "pom",
        "name": "Pom",
        "attribute": "Plague",
        "role": "swarm"
      },
      {
        "id": "blima",
        "name": "Blima",
        "attribute": "Plague",
        "role": "bruiser"
      },
      {
        "id": "porb",
        "name": "Porb",
        "attribute": "Free",
        "role": "fast"
      },
      {
        "id": "mubus",
        "name": "Mubus",
        "attribute": "Unknown",
        "role": "swarm"
      },
      {
        "id": "gell",
        "name": "Gell",
        "attribute": "Plague",
        "role": "fast"
      },
      {
        "id": "whim",
        "name": "Whim",
        "attribute": "Feral",
        "role": "bruiser"
      },
      {
        "id": "bolba",
        "name": "Bolba",
        "attribute": "Feral",
        "role": "swarm"
      },
      {
        "id": "luma",
        "name": "Luma",
        "attribute": "Feral",
        "role": "swarm"
      },
      {
        "id": "bolber",
        "name": "Bolber",
        "attribute": "Plague",
        "role": "swarm"
      },
      {
        "id": "zimus",
        "name": "Zimus",
        "attribute": "Plague",
        "role": "swarm"
      },
      {
        "id": "marb",
        "name": "Marb",
        "attribute": "Feral",
        "role": "swarm"
      },
      {
        "id": "mell",
        "name": "Mell",
        "attribute": "Feral",
        "role": "fast"
      },
      {
        "id": "halm",
        "name": "Halm",
        "attribute": "Pure",
        "role": "swarm"
      },
      {
        "id": "belus",
        "name": "Belus",
        "attribute": "Feral",
        "role": "bruiser"
      },
      {
        "id": "puma",
        "name": "Puma",
        "attribute": "Pure",
        "role": "fast"
      },
      {
        "id": "zimer",
        "name": "Zimer",
        "attribute": "Feral",
        "role": "swarm"
      },
      {
        "id": "brima",
        "name": "Brima",
        "attribute": "Feral",
        "role": "bruiser"
      },
      {
        "id": "flum",
        "name": "Flum",
        "attribute": "Pure",
        "role": "bruiser"
      },
      {
        "id": "zimo",
        "name": "Zimo",
        "attribute": "Plague",
        "role": "swarm"
      },
      {
        "id": "zumb",
        "name": "Zumb",
        "attribute": "Pure",
        "role": "fast"
      },
      {
        "id": "lull",
        "name": "Lull",
        "attribute": "Pure",
        "role": "bruiser"
      },
      {
        "id": "morb",
        "name": "Morb",
        "attribute": "Free",
        "role": "bruiser"
      },
      {
        "id": "gela",
        "name": "Gela",
        "attribute": "Free",
        "role": "swarm"
      },
      {
        "id": "fluma",
        "name": "Fluma",
        "attribute": "Pure",
        "role": "swarm"
      }
    ],
    "Grown (Baron)": [
      {
        "id": "melar",
        "name": "Melar",
        "attribute": "Pure",
        "role": "bruiser"
      },
      {
        "id": "bolbar",
        "name": "Bolbar",
        "attribute": "Feral",
        "role": "fast"
      },
      {
        "id": "melor",
        "name": "Melor",
        "attribute": "Pure",
        "role": "bruiser"
      },
      {
        "id": "embar",
        "name": "Embar",
        "attribute": "Free",
        "role": "bruiser"
      },
      {
        "id": "porbar",
        "name": "Porbar",
        "attribute": "Free",
        "role": "fast"
      },
      {
        "id": "belar",
        "name": "Belar",
        "attribute": "Plague",
        "role": "bruiser"
      },
      {
        "id": "bolbor",
        "name": "Bolbor",
        "attribute": "Pure",
        "role": "fast"
      },
      {
        "id": "whimar",
        "name": "Whimar",
        "attribute": "Feral",
        "role": "bruiser"
      },
      {
        "id": "brimar",
        "name": "Brimar",
        "attribute": "Plague",
        "role": "bruiser"
      },
      {
        "id": "mubar",
        "name": "Mubar",
        "attribute": "Plague",
        "role": "bruiser"
      },
      {
        "id": "gelar",
        "name": "Gelar",
        "attribute": "Plague",
        "role": "fast"
      },
      {
        "id": "zimar",
        "name": "Zimar",
        "attribute": "Feral",
        "role": "bruiser"
      },
      {
        "id": "morbar",
        "name": "Morbar",
        "attribute": "Free",
        "role": "bruiser"
      },
      {
        "id": "flumar",
        "name": "Flumar",
        "attribute": "Feral",
        "role": "bruiser"
      },
      {
        "id": "gelor",
        "name": "Gelor",
        "attribute": "Plague",
        "role": "fast"
      },
      {
        "id": "nimbar",
        "name": "Nimbar",
        "attribute": "Pure",
        "role": "bruiser"
      },
      {
        "id": "lular",
        "name": "Lular",
        "attribute": "Free",
        "role": "bruiser"
      },
      {
        "id": "nimbor",
        "name": "Nimbor",
        "attribute": "Pure",
        "role": "bruiser"
      },
      {
        "id": "pumor",
        "name": "Pumor",
        "attribute": "Pure",
        "role": "fast"
      },
      {
        "id": "pumum",
        "name": "Pumum",
        "attribute": "Plague",
        "role": "bruiser"
      },
      {
        "id": "mubor",
        "name": "Mubor",
        "attribute": "Plague",
        "role": "bruiser"
      },
      {
        "id": "halmar",
        "name": "Halmar",
        "attribute": "Pure",
        "role": "bruiser"
      },
      {
        "id": "blimar",
        "name": "Blimar",
        "attribute": "Plague",
        "role": "bruiser"
      },
      {
        "id": "plubar",
        "name": "Plubar",
        "attribute": "Plague",
        "role": "bruiser"
      },
      {
        "id": "pomar",
        "name": "Pomar",
        "attribute": "Plague",
        "role": "bruiser"
      },
      {
        "id": "blimor",
        "name": "Blimor",
        "attribute": "Plague",
        "role": "bruiser"
      },
      {
        "id": "brimor",
        "name": "Brimor",
        "attribute": "Free",
        "role": "bruiser"
      },
      {
        "id": "lumar",
        "name": "Lumar",
        "attribute": "Plague",
        "role": "bruiser"
      },
      {
        "id": "blimum",
        "name": "Blimum",
        "attribute": "Plague",
        "role": "bruiser"
      },
      {
        "id": "gelum",
        "name": "Gelum",
        "attribute": "Free",
        "role": "fast"
      },
      {
        "id": "lumor",
        "name": "Lumor",
        "attribute": "Feral",
        "role": "bruiser"
      },
      {
        "id": "zimor",
        "name": "Zimor",
        "attribute": "Pure",
        "role": "bruiser"
      },
      {
        "id": "whimor",
        "name": "Whimor",
        "attribute": "Feral",
        "role": "bruiser"
      },
      {
        "id": "zumbar",
        "name": "Zumbar",
        "attribute": "Pure",
        "role": "fast"
      },
      {
        "id": "marbar",
        "name": "Marbar",
        "attribute": "Feral",
        "role": "fast"
      },
      {
        "id": "lombar",
        "name": "Lombar",
        "attribute": "Feral",
        "role": "fast"
      },
      {
        "id": "bolbum",
        "name": "Bolbum",
        "attribute": "Plague",
        "role": "boss",
        "note": ""
      },
      {
        "id": "belor",
        "name": "Belor",
        "attribute": "Feral",
        "role": "bruiser"
      },
      {
        "id": "flumor",
        "name": "Flumor",
        "attribute": "Plague",
        "role": "bruiser"
      },
      {
        "id": "halmor",
        "name": "Halmor",
        "attribute": "Pure",
        "role": "bruiser"
      },
      {
        "id": "bliman",
        "name": "Bliman",
        "attribute": "Pure",
        "role": "bruiser"
      },
      {
        "id": "brimum",
        "name": "Brimum",
        "attribute": "Plague",
        "role": "bruiser"
      },
      {
        "id": "whimum",
        "name": "Whimum",
        "attribute": "Plague",
        "role": "bruiser"
      },
      {
        "id": "plubor",
        "name": "Plubor",
        "attribute": "Feral",
        "role": "bruiser"
      },
      {
        "id": "nimbum",
        "name": "Nimbum",
        "attribute": "Pure",
        "role": "bruiser"
      },
      {
        "id": "lumum",
        "name": "Lumum",
        "attribute": "Feral",
        "role": "bruiser"
      },
      {
        "id": "volmar",
        "name": "Volmar",
        "attribute": "Plague",
        "role": "bruiser"
      },
      {
        "id": "belum",
        "name": "Belum",
        "attribute": "Plague",
        "role": "bruiser"
      },
      {
        "id": "zimum",
        "name": "Zimum",
        "attribute": "Plague",
        "role": "bruiser"
      },
      {
        "id": "belan",
        "name": "Belan",
        "attribute": "Feral",
        "role": "bruiser"
      },
      {
        "id": "mubum",
        "name": "Mubum",
        "attribute": "Plague",
        "role": "bruiser"
      },
      {
        "id": "flumum",
        "name": "Flumum",
        "attribute": "Plague",
        "role": "bruiser"
      },
      {
        "id": "marbor",
        "name": "Marbor",
        "attribute": "Plague",
        "role": "bruiser"
      },
      {
        "id": "zumbor",
        "name": "Zumbor",
        "attribute": "Plague",
        "role": "fast"
      },
      {
        "id": "muban",
        "name": "Muban",
        "attribute": "Feral",
        "role": "bruiser"
      },
      {
        "id": "embor",
        "name": "Embor",
        "attribute": "Feral",
        "role": "bruiser"
      },
      {
        "id": "puman",
        "name": "Puman",
        "attribute": "Feral",
        "role": "bruiser"
      },
      {
        "id": "pumol",
        "name": "Pumol",
        "attribute": "Plague",
        "role": "bruiser"
      },
      {
        "id": "fluman",
        "name": "Fluman",
        "attribute": "Plague",
        "role": "bruiser"
      },
      {
        "id": "luman",
        "name": "Luman",
        "attribute": "Feral",
        "role": "bruiser"
      },
      {
        "id": "gelan",
        "name": "Gelan",
        "attribute": "Free",
        "role": "fast"
      },
      {
        "id": "bolban",
        "name": "Bolban",
        "attribute": "Feral",
        "role": "bruiser"
      },
      {
        "id": "whiman",
        "name": "Whiman",
        "attribute": "Feral",
        "role": "bruiser"
      },
      {
        "id": "lumol",
        "name": "Lumol",
        "attribute": "Feral",
        "role": "bruiser"
      },
      {
        "id": "ziman",
        "name": "Ziman",
        "attribute": "Pure",
        "role": "bruiser"
      },
      {
        "id": "marbum",
        "name": "Marbum",
        "attribute": "Feral",
        "role": "bruiser"
      },
      {
        "id": "embum",
        "name": "Embum",
        "attribute": "Pure",
        "role": "bruiser"
      },
      {
        "id": "blimol",
        "name": "Blimol",
        "attribute": "Feral",
        "role": "bruiser"
      },
      {
        "id": "pomor",
        "name": "Pomor",
        "attribute": "Plague",
        "role": "bruiser"
      },
      {
        "id": "morbor",
        "name": "Morbor",
        "attribute": "Feral",
        "role": "bruiser"
      },
      {
        "id": "melum",
        "name": "Melum",
        "attribute": "Pure",
        "role": "bruiser"
      },
      {
        "id": "mubol",
        "name": "Mubol",
        "attribute": "Plague",
        "role": "bruiser"
      },
      {
        "id": "plubum",
        "name": "Plubum",
        "attribute": "Plague",
        "role": "bruiser"
      },
      {
        "id": "marban",
        "name": "Marban",
        "attribute": "Pure",
        "role": "bruiser"
      },
      {
        "id": "belol",
        "name": "Belol",
        "attribute": "Feral",
        "role": "bruiser"
      },
      {
        "id": "flumol",
        "name": "Flumol",
        "attribute": "Pure",
        "role": "bruiser"
      }
    ],
    "Warden": [
      {
        "id": "embard",
        "name": "Embard",
        "attribute": "Free",
        "role": "elite"
      },
      {
        "id": "morbard",
        "name": "Morbard",
        "attribute": "Free",
        "role": "elite"
      },
      {
        "id": "porbard",
        "name": "Porbard",
        "attribute": "Free",
        "role": "elite"
      },
      {
        "id": "morbeld",
        "name": "Morbeld",
        "attribute": "Free",
        "role": "elite"
      },
      {
        "id": "shilard",
        "name": "Shilard",
        "attribute": "Free",
        "role": "elite"
      },
      {
        "id": "melard",
        "name": "Melard",
        "attribute": "Free",
        "role": "elite"
      }
    ],
    "Full (King)": [
      {
        "id": "meloom",
        "name": "Meloom",
        "attribute": "Pure",
        "role": "elite"
      },
      {
        "id": "blimoom",
        "name": "Blimoom",
        "attribute": "Pure",
        "role": "elite"
      },
      {
        "id": "pumoom",
        "name": "Pumoom",
        "attribute": "Pure",
        "role": "elite"
      },
      {
        "id": "flumoom",
        "name": "Flumoom",
        "attribute": "Plague",
        "role": "elite"
      },
      {
        "id": "marboom",
        "name": "Marboom",
        "attribute": "Plague",
        "role": "elite"
      },
      {
        "id": "whimoom",
        "name": "Whimoom",
        "attribute": "Plague",
        "role": "elite"
      },
      {
        "id": "bolboom",
        "name": "Bolboom",
        "attribute": "Feral",
        "role": "elite"
      },
      {
        "id": "geloom",
        "name": "Geloom",
        "attribute": "Free",
        "role": "elite"
      },
      {
        "id": "muboom",
        "name": "Muboom",
        "attribute": "Feral",
        "role": "elite"
      },
      {
        "id": "flumolm",
        "name": "Flumolm",
        "attribute": "Pure",
        "role": "elite"
      },
      {
        "id": "halmoom",
        "name": "Halmoom",
        "attribute": "Plague",
        "role": "elite"
      },
      {
        "id": "beloom",
        "name": "Beloom",
        "attribute": "Feral",
        "role": "elite"
      },
      {
        "id": "zumboom",
        "name": "Zumboom",
        "attribute": "Plague",
        "role": "elite"
      },
      {
        "id": "porboom",
        "name": "Porboom",
        "attribute": "Pure",
        "role": "elite"
      },
      {
        "id": "brimoom",
        "name": "Brimoom",
        "attribute": "Plague",
        "role": "elite"
      },
      {
        "id": "bolbolm",
        "name": "Bolbolm",
        "attribute": "Feral",
        "role": "elite"
      },
      {
        "id": "mubolm",
        "name": "Mubolm",
        "attribute": "Unknown",
        "role": "elite"
      },
      {
        "id": "emboom",
        "name": "Emboom",
        "attribute": "Pure",
        "role": "elite"
      },
      {
        "id": "whimolm",
        "name": "Whimolm",
        "attribute": "Feral",
        "role": "elite"
      },
      {
        "id": "nimboom",
        "name": "Nimboom",
        "attribute": "Feral",
        "role": "elite"
      },
      {
        "id": "halmolm",
        "name": "Halmolm",
        "attribute": "Feral",
        "role": "elite"
      },
      {
        "id": "shiloom",
        "name": "Shiloom",
        "attribute": "Plague",
        "role": "elite"
      },
      {
        "id": "gelolm",
        "name": "Gelolm",
        "attribute": "Plague",
        "role": "elite"
      },
      {
        "id": "flumaro",
        "name": "Flumaro",
        "attribute": "Plague",
        "role": "elite"
      },
      {
        "id": "marbolm",
        "name": "Marbolm",
        "attribute": "Feral",
        "role": "elite"
      },
      {
        "id": "marbaro",
        "name": "Marbaro",
        "attribute": "Feral",
        "role": "elite"
      },
      {
        "id": "blimolm",
        "name": "Blimolm",
        "attribute": "Pure",
        "role": "elite"
      },
      {
        "id": "melolm",
        "name": "Melolm",
        "attribute": "Pure",
        "role": "elite"
      },
      {
        "id": "nimbolm",
        "name": "Nimbolm",
        "attribute": "Pure",
        "role": "elite"
      },
      {
        "id": "zimoom",
        "name": "Zimoom",
        "attribute": "Feral",
        "role": "elite"
      },
      {
        "id": "zumbolm",
        "name": "Zumbolm",
        "attribute": "Feral",
        "role": "elite"
      },
      {
        "id": "zimolm",
        "name": "Zimolm",
        "attribute": "Feral",
        "role": "elite"
      },
      {
        "id": "pomoom",
        "name": "Pomoom",
        "attribute": "Plague",
        "role": "elite"
      },
      {
        "id": "pluboom",
        "name": "Pluboom",
        "attribute": "Plague",
        "role": "elite"
      },
      {
        "id": "lumoom",
        "name": "Lumoom",
        "attribute": "Feral",
        "role": "elite"
      },
      {
        "id": "volmoom",
        "name": "Volmoom",
        "attribute": "Pure",
        "role": "elite"
      },
      {
        "id": "brimolm",
        "name": "Brimolm",
        "attribute": "Plague",
        "role": "elite"
      },
      {
        "id": "belolm",
        "name": "Belolm",
        "attribute": "Plague",
        "role": "elite"
      },
      {
        "id": "bolbaro",
        "name": "Bolbaro",
        "attribute": "Plague",
        "role": "elite"
      },
      {
        "id": "morboom",
        "name": "Morboom",
        "attribute": "Free",
        "role": "elite"
      },
      {
        "id": "lomboom",
        "name": "Lomboom",
        "attribute": "Pure",
        "role": "elite"
      },
      {
        "id": "belaro",
        "name": "Belaro",
        "attribute": "Plague",
        "role": "elite"
      },
      {
        "id": "morbolm",
        "name": "Morbolm",
        "attribute": "Feral",
        "role": "elite"
      },
      {
        "id": "lumolm",
        "name": "Lumolm",
        "attribute": "Pure",
        "role": "elite"
      },
      {
        "id": "plubolm",
        "name": "Plubolm",
        "attribute": "Feral",
        "role": "elite"
      },
      {
        "id": "lumaro",
        "name": "Lumaro",
        "attribute": "Feral",
        "role": "elite"
      },
      {
        "id": "luloom",
        "name": "Luloom",
        "attribute": "Pure",
        "role": "elite"
      },
      {
        "id": "embolm",
        "name": "Embolm",
        "attribute": "Feral",
        "role": "elite"
      },
      {
        "id": "embaro",
        "name": "Embaro",
        "attribute": "Free",
        "role": "elite"
      },
      {
        "id": "pumolm",
        "name": "Pumolm",
        "attribute": "Plague",
        "role": "elite"
      },
      {
        "id": "porbolm",
        "name": "Porbolm",
        "attribute": "Free",
        "role": "elite"
      },
      {
        "id": "blimaro",
        "name": "Blimaro",
        "attribute": "Plague",
        "role": "elite"
      },
      {
        "id": "pumaro",
        "name": "Pumaro",
        "attribute": "Feral",
        "role": "elite"
      },
      {
        "id": "pomolm",
        "name": "Pomolm",
        "attribute": "Feral",
        "role": "elite"
      },
      {
        "id": "pomaro",
        "name": "Pomaro",
        "attribute": "Plague",
        "role": "elite"
      },
      {
        "id": "mubaro",
        "name": "Mubaro",
        "attribute": "Plague",
        "role": "elite"
      },
      {
        "id": "nimbaro",
        "name": "Nimbaro",
        "attribute": "Pure",
        "role": "elite"
      },
      {
        "id": "morbaro",
        "name": "Morbaro",
        "attribute": "Pure",
        "role": "elite"
      },
      {
        "id": "zimaro",
        "name": "Zimaro",
        "attribute": "Pure",
        "role": "elite"
      }
    ],
    "King (Emperor)": [
      {
        "id": "phemorus",
        "name": "Phemorus",
        "attribute": "Unknown",
        "role": "boss"
      },
      {
        "id": "melorus",
        "name": "Melorus",
        "attribute": "Pure",
        "role": "boss"
      },
      {
        "id": "pumorus",
        "name": "Pumorus",
        "attribute": "Feral",
        "role": "boss"
      },
      {
        "id": "pluborus",
        "name": "Pluborus",
        "attribute": "Plague",
        "role": "boss"
      },
      {
        "id": "lumorus",
        "name": "Lumorus",
        "attribute": "Feral",
        "role": "boss"
      },
      {
        "id": "muborus",
        "name": "Muborus",
        "attribute": "Unknown",
        "role": "boss"
      },
      {
        "id": "pumomar",
        "name": "Pumomar",
        "attribute": "Feral",
        "role": "boss"
      },
      {
        "id": "flumorus",
        "name": "Flumorus",
        "attribute": "Pure",
        "role": "boss"
      },
      {
        "id": "pomorus",
        "name": "Pomorus",
        "attribute": "Plague",
        "role": "boss"
      },
      {
        "id": "blimorus",
        "name": "Blimorus",
        "attribute": "Pure",
        "role": "boss"
      },
      {
        "id": "bolborus",
        "name": "Bolborus",
        "attribute": "Pure",
        "role": "boss"
      },
      {
        "id": "blimomar",
        "name": "Blimomar",
        "attribute": "Pure",
        "role": "boss"
      },
      {
        "id": "marborus",
        "name": "Marborus",
        "attribute": "Plague",
        "role": "boss"
      },
      {
        "id": "gelorus",
        "name": "Gelorus",
        "attribute": "Free",
        "role": "boss"
      },
      {
        "id": "oldglop",
        "name": "Old Glop",
        "attribute": "Pure",
        "role": "boss"
      },
      {
        "id": "brimorus",
        "name": "Brimorus",
        "attribute": "Plague",
        "role": "boss"
      },
      {
        "id": "bolbomar",
        "name": "Bolbomar",
        "attribute": "Pure",
        "role": "boss"
      },
      {
        "id": "belorus",
        "name": "Belorus",
        "attribute": "Plague",
        "role": "boss"
      },
      {
        "id": "lulorus",
        "name": "Lulorus",
        "attribute": "Pure",
        "role": "boss"
      },
      {
        "id": "nimborus",
        "name": "Nimborus",
        "attribute": "Feral",
        "role": "boss"
      },
      {
        "id": "emborus",
        "name": "Emborus",
        "attribute": "Feral",
        "role": "boss"
      },
      {
        "id": "brimomar",
        "name": "Brimomar",
        "attribute": "Plague",
        "role": "boss"
      },
      {
        "id": "lomborus",
        "name": "Lomborus",
        "attribute": "Pure",
        "role": "boss"
      },
      {
        "id": "belomar",
        "name": "Belomar",
        "attribute": "Plague",
        "role": "boss"
      },
      {
        "id": "zumborus",
        "name": "Zumborus",
        "attribute": "Plague",
        "role": "boss"
      },
      {
        "id": "embomar",
        "name": "Embomar",
        "attribute": "Feral",
        "role": "boss"
      },
      {
        "id": "shilorus",
        "name": "Shilorus",
        "attribute": "Feral",
        "role": "boss"
      },
      {
        "id": "melomar",
        "name": "Melomar",
        "attribute": "Pure",
        "role": "boss"
      },
      {
        "id": "lumomar",
        "name": "Lumomar",
        "attribute": "Pure",
        "role": "boss"
      },
      {
        "id": "halmomar",
        "name": "Halmomar",
        "attribute": "Pure",
        "role": "boss"
      },
      {
        "id": "porborus",
        "name": "Porborus",
        "attribute": "Free",
        "role": "boss"
      },
      {
        "id": "zimorus",
        "name": "Zimorus",
        "attribute": "Free",
        "role": "boss"
      },
      {
        "id": "plubomar",
        "name": "Plubomar",
        "attribute": "Pure",
        "role": "boss"
      }
    ],
    "King (Emperor+)": [
      {
        "id": "mubogon",
        "name": "Mubogon",
        "attribute": "Unknown",
        "role": "boss"
      },
      {
        "id": "gelogon",
        "name": "Gelogon",
        "attribute": "Free",
        "role": "boss"
      }
    ]
  },
  "payloadHint": {
    "framesBytes": 44626970,
    "framesMB": 42.56,
    "atlasPngBytes": 20099287,
    "atlasPngMB": 19.17,
    "atlasJsonBytes": 757065,
    "frameFileCount": 8049,
    "atlasCount": 281,
    "recommendation": "Use per-species PNG atlases in atlases-up-all/ and lazy-load by evolution line (starter egg line first, then any branch the run unlocks, plus the current wave's enemy species). Individual frames in frames-up-all/ are the source of truth and match the existing 16-species layout."
  }
};

  function mostFood(foodCounts) {
    if (!foodCounts) return null;
    var best = null, bestN = 0;
    for (var k in foodCounts) {
      if (Object.prototype.hasOwnProperty.call(foodCounts, k) && foodCounts[k] > bestN) {
        best = k;
        bestN = foodCounts[k];
      }
    }
    return best;
  }

  function conditionsMet(cond, stats) {
    if (!cond) return true;
    stats = stats || {};
    function has(n) { return cond[n] != null; }
    if (has("minLevel") && (stats.level || 0) < cond.minLevel) return false;
    if (has("maxLevel") && (stats.level || 0) > cond.maxLevel) return false;
    if (has("minFood") && (stats.meals || 0) < cond.minFood) return false;
    if (has("maxFood") && (stats.meals || 0) > cond.maxFood) return false;
    if (has("minHappiness") && (stats.joy == null ? (stats.happiness || 0) : stats.joy) < cond.minHappiness) return false;
    if (has("maxHappiness") && (stats.joy == null ? (stats.happiness || 0) : stats.joy) > cond.maxHappiness) return false;
    if (has("minHpRatio") && (stats.hpRatio == null ? 1 : stats.hpRatio) < cond.minHpRatio) return false;
    if (has("maxHpRatio") && (stats.hpRatio == null ? 1 : stats.hpRatio) > cond.maxHpRatio) return false;
    if (has("minCareMistakes") && (stats.careMistakes || 0) < cond.minCareMistakes) return false;
    if (has("maxCareMistakes") && (stats.careMistakes || 0) > cond.maxCareMistakes) return false;
    if (has("minFaints") && (stats.faints || 0) < cond.minFaints) return false;
    if (has("maxFaints") && (stats.faints || 0) > cond.maxFaints) return false;
    if (has("minDesperationTime") && (stats.desperationTime || 0) < cond.minDesperationTime) return false;
    if (has("minBossesBeaten") && (stats.bossesBeaten || 0) < cond.minBossesBeaten) return false;
    if (cond.mostFood) {
      var mf = stats.mostFood || mostFood(stats.foodCounts);
      if (mf !== cond.mostFood) return false;
    }
    if (cond.minKillsAttribute) {
      var ka = stats.killsAttribute || {};
      for (var attr in cond.minKillsAttribute) {
        if ((ka[attr] || 0) < cond.minKillsAttribute[attr]) return false;
      }
    }
    if (cond.minKillsSpecies) {
      var ks = stats.killsSpecies || {};
      for (var sp in cond.minKillsSpecies) {
        if ((ks[sp] || 0) < cond.minKillsSpecies[sp]) return false;
      }
    }
    if (cond.requiresPartner) {
      var have = stats.partners || stats.partnerId || [];
      if (typeof have === "string") have = [have];
      var needed = String(cond.requiresPartner).split("+");
      for (var i = 0; i < needed.length; i++) {
        if (have.indexOf(needed[i]) === -1) return false;
      }
    }
    if (cond.item) {
      var items = stats.items || [];
      if (items.indexOf(cond.item) === -1) return false;
    }
    return true;
  }

  function pickEvolution(fromId, stats) {
    var list = (DATA.branches[fromId] || []).slice();
    list.sort(function (a, b) {
      if (b.priority !== a.priority) return b.priority - a.priority;
      if (!!b.existingGate !== !!a.existingGate) return a.existingGate ? -1 : 1;
      return String(a.to).localeCompare(String(b.to));
    });
    var matched = [];
    /* Use the (possibly wrapped) public conditionsMet so hidden layers —
     * rarity, stat caps, stage gates, diet — actually apply to the pick. */
    var cm = (typeof EVO_TREE !== "undefined" && EVO_TREE && EVO_TREE.conditionsMet) || conditionsMet;
    for (var i = 0; i < list.length; i++) {
      if (cm(list[i].conditions, stats)) matched.push(list[i]);
    }
    return matched.length ? matched[0] : null;
  }

  var EVO_TREE = {
    version: DATA.version,
    priority: DATA.priority,
    priorityOrder: DATA.priorityOrder,
    species: DATA.species,
    branches: DATA.branches,
    enemies: DATA.enemies,
    existingGatesPreserved: DATA.existingGatesPreserved,
    idAliases: DATA.idAliases,
    stageDisplay: DATA.stageDisplay,
    payloadHint: DATA.payloadHint,
    conditionsMet: conditionsMet,
    pickEvolution: pickEvolution,
    mostFood: mostFood
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = EVO_TREE;
    module.exports.EVO_TREE = EVO_TREE;
  }
  global.EVO_TREE = EVO_TREE;
})(typeof window !== "undefined" ? window : globalThis);
