// state.js — run state and the branching tower map.
// A run is one object: health, gold, deck, relics, potions, the map and
// where the warden stands on it. Combat keeps its own transient state.
(function () {
  'use strict';
  var CH = window.CH = window.CH || {};
  var FLOORS = 15;

  function newRun(seed) {
    var rng = CH.rng.makeRng(seed);
    var run = {
      seed: seed, rng: rng,
      hp: 72, maxHp: 72, gold: 99,
      deck: CH.cards.starterDeck(),
      relics: [], potions: [null, null, null],
      floor: 0, currentNode: null, path: [],
      map: generateMap(rng),
      removeCost: 75,
      stats: {
        cardsPlayed: 0, damageDealt: 0, kills: 0,
        goldEarned: 0, battlesWon: 0, startedAt: Date.now()
      }
    };
    return run;
  }

  // Node type for a floor/column, with the tower's rhythm baked in:
  // gentle start, treasure mid-climb, a breather before the Bellkeeper.
  function rollNodeType(rng, floor) {
    if (floor === 0) return 'battle';
    if (floor === FLOORS - 1) return 'boss';
    if (floor === FLOORS - 2) return rng.chance(0.65) ? 'rest' : 'shop';
    if (floor === 7) return rng.chance(0.5) ? 'treasure' : 'battle';
    var roll = rng.next();
    if (floor >= 3 && roll < 0.14) return 'elite';
    if (roll < 0.52) return 'battle';
    if (roll < 0.68) return 'event';
    if (roll < 0.80) return 'rest';
    if (roll < 0.92) return 'shop';
    return 'treasure';
  }

  // 15 floors, 3-4 rooms each. Edges climb to the nearest rooms above;
  // a repair pass guarantees every room can be reached from below.
  function generateMap(rng) {
    var floors = [];
    for (var f = 0; f < FLOORS; f++) {
      var count = f === FLOORS - 1 ? 1 : rng.int(3, 4);
      var nodes = [];
      for (var c = 0; c < count; c++) {
        nodes.push({
          id: f + '-' + c, floor: f, col: c,
          type: rollNodeType(rng, f),
          x: count === 1 ? 0.5 : 0.07 + (0.86 * c) / (count - 1) +
            (rng.next() - 0.5) * 0.045,
          edges: [], visited: false
        });
      }
      floors.push(nodes);
    }
    for (var g = 0; g < FLOORS - 1; g++) {
      var here = floors[g], above = floors[g + 1];
      here.forEach(function (node) {
        var sorted = above.slice().sort(function (a, b) {
          return Math.abs(a.x - node.x) - Math.abs(b.x - node.x);
        });
        node.edges.push(sorted[0].id);
        if (sorted[1] && rng.chance(0.55) &&
            Math.abs(sorted[1].x - node.x) < 0.42) {
          node.edges.push(sorted[1].id);
        }
      });
      above.forEach(function (node) {
        var reached = here.some(function (n) {
          return n.edges.indexOf(node.id) !== -1;
        });
        if (!reached) {
          var nearest = here.slice().sort(function (a, b) {
            return Math.abs(a.x - node.x) - Math.abs(b.x - node.x);
          })[0];
          nearest.edges.push(node.id);
        }
      });
    }
    return floors;
  }

  function nodeById(run, id) {
    var parts = id.split('-');
    return run.map[Number(parts[0])][Number(parts[1])];
  }

  // Rooms the warden may enter next: floor 1 at the start, then edges.
  function reachableNodes(run) {
    if (!run.currentNode) return run.map[0].slice();
    var current = nodeById(run, run.currentNode);
    return current.edges.map(function (id) { return nodeById(run, id); });
  }

  function hasRelic(run, id) { return run.relics.indexOf(id) !== -1; }

  // A relic the player does not own yet, or null when the pool is dry.
  function rollRelic(run) {
    var pool = Object.keys(CH.relics.RELICS).filter(function (id) {
      return !hasRelic(run, id);
    });
    return pool.length ? run.rng.pick(pool) : null;
  }

  function rollRelicChoices(run, count) {
    var pool = Object.keys(CH.relics.RELICS).filter(function (id) {
      return !hasRelic(run, id);
    });
    return run.rng.sample(pool, Math.min(count, pool.length));
  }

  function rollPotion(run) {
    return run.rng.pick(Object.keys(CH.relics.POTIONS));
  }

  // Add to the first empty slot; false when the belt is full.
  function gainPotion(run, id) {
    var slot = run.potions.indexOf(null);
    if (slot === -1) return false;
    run.potions[slot] = id;
    return true;
  }

  function gainGold(run, amount) {
    run.gold += amount;
    if (amount > 0) run.stats.goldEarned += amount;
  }

  function heal(run, amount) {
    run.hp = Math.min(run.maxHp, run.hp + amount);
  }

  // Shop stock: five cards, two relics, a potion, priced by rarity.
  function generateShop(run) {
    var price = { common: 48, uncommon: 78, rare: 150 };
    var cards = CH.cards.rollRewardCards(run.rng, 5, run.floor, false)
      .map(function (id) {
        var rarity = CH.cards.CARDS[id].rarity;
        var jitter = run.rng.int(-8, 12);
        return { id: id, price: price[rarity] + jitter, sold: false };
      });
    var discount = hasRelic(run, 'gullFeather') ? 0.8 : 1;
    cards.forEach(function (c) { c.price = Math.round(c.price * discount); });
    return {
      cards: cards,
      relics: rollRelicChoices(run, 2).map(function (id) {
        return { id: id, price: Math.round(160 * discount), sold: false };
      }),
      potion: { id: rollPotion(run), price: Math.round(52 * discount), sold: false },
      removePrice: Math.round(run.removeCost * discount), removed: false
    };
  }

  CH.state = {
    FLOORS: FLOORS, newRun: newRun, generateMap: generateMap,
    nodeById: nodeById, reachableNodes: reachableNodes,
    hasRelic: hasRelic, rollRelic: rollRelic,
    rollRelicChoices: rollRelicChoices, rollPotion: rollPotion,
    gainPotion: gainPotion, gainGold: gainGold, heal: heal,
    generateShop: generateShop
  };
})();
