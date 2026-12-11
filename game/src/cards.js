// cards.js — the Cinderheart card pool: 39 buildable cards plus a curse.
// A card is data: cost, type, rarity, family (art), target and a list of
// effects [kind, amount, hits?]. Upgrades swap in a stronger effect list
// (and sometimes a lower cost), so rules text is generated, never stored.
(function () {
  'use strict';
  var CH = window.CH = window.CH || {};
  var CARDS = {};

  function def(id, name, cost, type, rarity, family, target, fx, upFx, opts) {
    var card = {
      id: id, name: name, cost: cost, type: type, rarity: rarity,
      family: family, target: target, fx: fx, upFx: upFx || fx
    };
    if (opts) for (var k in opts) card[k] = opts[k];
    CARDS[id] = card;
    return card;
  }

  // ---- Starter deck -------------------------------------------------
  def('emberStrike', 'Ember Strike', 1, 'attack', 'starter', 'ember', 'enemy',
    [['dmg', 6]], [['dmg', 9]]);
  def('tideGuard', 'Tide Guard', 1, 'skill', 'starter', 'tide', 'self',
    [['block', 5]], [['block', 8]]);
  def('bellToll', 'Bell Toll', 2, 'attack', 'starter', 'bell', 'all',
    [['dmgAll', 5], ['vulnAll', 1]], [['dmgAll', 8], ['vulnAll', 1]]);

  // ---- Ember: burn, burst, self-harm for power ----------------------
  def('cinderJab', 'Cinder Jab', 0, 'attack', 'common', 'ember', 'enemy',
    [['dmg', 4]], [['dmg', 6]]);
  def('kindle', 'Kindle', 1, 'attack', 'common', 'ember', 'enemy',
    [['dmg', 5], ['burnT', 3]], [['dmg', 7], ['burnT', 4]]);
  def('ashenFlurry', 'Ashen Flurry', 1, 'attack', 'common', 'ember', 'enemy',
    [['dmg', 3, 3]], [['dmg', 4, 3]]);
  def('stoke', 'Stoke the Heart', 0, 'skill', 'common', 'ember', 'self',
    [['energy', 1]], [['energy', 2]], { exhaust: true });
  def('furnaceBlow', 'Furnace Blow', 2, 'attack', 'uncommon', 'ember', 'enemy',
    [['dmg', 14], ['burnT', 2]], [['dmg', 19], ['burnT', 3]]);
  def('pyreDance', 'Pyre Dance', 1, 'skill', 'uncommon', 'ember', 'self',
    [['strength', 2], ['selfDmg', 3]], [['strength', 3], ['selfDmg', 3]]);
  def('wildfire', 'Wildfire', 2, 'attack', 'uncommon', 'ember', 'all',
    [['burnAll', 4], ['dmgAll', 4]], [['burnAll', 6], ['dmgAll', 6]]);
  def('heartOfCoals', 'Heart of Coals', 2, 'power', 'rare', 'ember', 'self',
    [['powerThorns', 3], ['powerBurnAura', 1]],
    [['powerThorns', 5], ['powerBurnAura', 2]]);
  def('lastCinder', 'The Last Cinder', 3, 'attack', 'rare', 'ember', 'enemy',
    [['dmg', 26], ['burnT', 5]], [['dmg', 34], ['burnT', 7]], { exhaust: true });

  // ---- Tide: block, draw, weaken ------------------------------------
  def('undertow', 'Undertow', 1, 'attack', 'common', 'tide', 'enemy',
    [['dmg', 6], ['weakT', 1]], [['dmg', 8], ['weakT', 2]]);
  def('saltWard', 'Salt Ward', 1, 'skill', 'common', 'tide', 'self',
    [['block', 7]], [['block', 10]]);
  def('readingTide', 'Reading the Tide', 1, 'skill', 'common', 'tide', 'self',
    [['draw', 2]], [['draw', 3]]);
  def('brineShield', 'Brine Shield', 2, 'skill', 'uncommon', 'tide', 'self',
    [['block', 12], ['draw', 1]], [['block', 16], ['draw', 1]]);
  def('drownTheBell', 'Drown the Bell', 2, 'attack', 'uncommon', 'tide', 'enemy',
    [['dmg', 11], ['vulnT', 2]], [['dmg', 15], ['vulnT', 2]]);
  def('stillWater', 'Still Water', 1, 'power', 'uncommon', 'tide', 'self',
    [['powerDex', 1]], [['powerDex', 2]]);
  def('tsunamiPsalm', 'Tsunami Psalm', 3, 'attack', 'rare', 'tide', 'all',
    [['dmgAll', 16], ['weakAll', 1]], [['dmgAll', 22], ['weakAll', 2]]);
  def('secondBreath', 'Second Breath', 1, 'skill', 'rare', 'tide', 'self',
    [['heal', 6], ['draw', 1]], [['heal', 10], ['draw', 1]], { exhaust: true });

  // ---- Bell: vulnerable, strength, ringing combos -------------------
  def('smallHours', 'Small Hours', 1, 'attack', 'common', 'bell', 'enemy',
    [['dmg', 7]], [['dmg', 10]]);
  def('crackedChime', 'Cracked Chime', 0, 'skill', 'common', 'bell', 'enemy',
    [['vulnT', 1]], [['vulnT', 2]]);
  def('vigil', 'Vigil', 1, 'skill', 'common', 'bell', 'self',
    [['block', 5], ['strength', 1]], [['block', 7], ['strength', 1]]);
  def('pealOfDawn', 'Peal of Dawn', 2, 'attack', 'uncommon', 'bell', 'all',
    [['dmgAll', 9]], [['dmgAll', 13]]);
  def('choirOfAsh', 'Choir of Ash', 2, 'power', 'uncommon', 'bell', 'self',
    [['powerStrength', 1], ['powerDraw', 1]],
    [['powerStrength', 2], ['powerDraw', 1]]);
  def('ninthToll', 'The Ninth Toll', 2, 'attack', 'rare', 'bell', 'enemy',
    [['dmg', 8, 2], ['vulnT', 1]], [['dmg', 11, 2], ['vulnT', 1]]);
  def('silence', 'Silence', 1, 'skill', 'rare', 'bell', 'all',
    [['weakAll', 2], ['vulnAll', 1]], [['weakAll', 3], ['vulnAll', 2]],
    { exhaust: true });

  // ---- Ash & thorn: retain, thorns, scaling block -------------------
  def('ashVeil', 'Ash Veil', 1, 'skill', 'common', 'ash', 'self',
    [['block', 6]], [['block', 9]], { retain: true });
  def('thornSnare', 'Thorn Snare', 1, 'attack', 'common', 'thorn', 'enemy',
    [['dmg', 5], ['frailT', 1]], [['dmg', 7], ['frailT', 2]]);
  def('briarMantle', 'Briar Mantle', 1, 'power', 'uncommon', 'thorn', 'self',
    [['powerThorns', 4]], [['powerThorns', 6]]);
  def('graveMoss', 'Grave Moss', 1, 'skill', 'uncommon', 'ash', 'self',
    [['block', 8], ['heal', 2]], [['block', 11], ['heal', 3]]);
  def('widowsLedger', "Widow's Ledger", 0, 'skill', 'uncommon', 'ash', 'self',
    [['gold', 12], ['draw', 1]], [['gold', 20], ['draw', 1]], { exhaust: true });
  def('ironRoots', 'Iron Roots', 2, 'skill', 'uncommon', 'thorn', 'self',
    [['block', 14]], [['block', 20]]);
  def('ashenSaint', 'Ashen Saint', 3, 'power', 'rare', 'ash', 'self',
    [['powerRetainBlock', 1], ['powerDex', 1]],
    [['powerRetainBlock', 1], ['powerDex', 2]]);
  def('reapingHook', 'Reaping Hook', 2, 'attack', 'rare', 'thorn', 'enemy',
    [['dmg', 12], ['heal', 4]], [['dmg', 16], ['heal', 6]]);

  // ---- Oddments ------------------------------------------------------
  def('gullFeatherDart', 'Gull-Feather Dart', 0, 'attack', 'common', 'tide', 'enemy',
    [['dmg', 3], ['draw', 1]], [['dmg', 5], ['draw', 1]]);
  def('lanternOil', 'Lantern Oil', 1, 'skill', 'common', 'ember', 'self',
    [['energy', 1], ['draw', 1]], [['energy', 1], ['draw', 2]], { exhaust: true });
  def('bellRope', 'Bell Rope', 1, 'attack', 'common', 'bell', 'enemy',
    [['dmg', 4], ['draw', 1]], [['dmg', 6], ['draw', 1]]);
  def('siltArmour', 'Silt Armour', 2, 'skill', 'common', 'ash', 'self',
    [['block', 11]], [['block', 15]]);
  def('curseSodden', 'Sodden Psalm', 1, 'curse', 'curse', 'ash', 'self',
    [['selfDmg', 2]], [['selfDmg', 2]], { exhaust: true });

  var uidCounter = 1;
  // A card instance in a deck/hand: identity + upgrade flag only.
  function makeInstance(id, upgraded) {
    return { uid: uidCounter++, id: id, up: !!upgraded };
  }

  function starterDeck() {
    var deck = [], i;
    for (i = 0; i < 5; i++) deck.push(makeInstance('emberStrike'));
    for (i = 0; i < 4; i++) deck.push(makeInstance('tideGuard'));
    deck.push(makeInstance('bellToll'));
    return deck;
  }

  // Resolve an instance to display/combat numbers, applying the upgrade.
  function resolve(inst) {
    var base = CARDS[inst.id];
    return {
      uid: inst.uid, id: inst.id, up: inst.up,
      name: base.name + (inst.up ? '+' : ''),
      cost: inst.up && base.upCost !== undefined ? base.upCost : base.cost,
      type: base.type, rarity: base.rarity, family: base.family,
      target: base.target, fx: inst.up ? base.upFx : base.fx,
      exhaust: !!base.exhaust, retain: !!base.retain
    };
  }

  // One rules line per effect, with live numbers baked in.
  var FX_TEXT = {
    dmg: function (n, hits) {
      return hits && hits > 1 ? 'Deal ' + n + ' damage ' + hits + ' times.'
        : 'Deal ' + n + ' damage.';
    },
    dmgAll: function (n) { return 'Deal ' + n + ' damage to ALL enemies.'; },
    block: function (n) { return 'Gain ' + n + ' Block.'; },
    draw: function (n) { return 'Draw ' + n + (n === 1 ? ' card.' : ' cards.'); },
    energy: function (n) { return 'Gain ' + n + ' Energy.'; },
    strength: function (n) { return 'Gain ' + n + ' Strength.'; },
    dex: function (n) { return 'Gain ' + n + ' Dexterity.'; },
    heal: function (n) { return 'Heal ' + n + ' HP.'; },
    gold: function (n) { return 'Gain ' + n + ' gold.'; },
    selfDmg: function (n) { return 'Lose ' + n + ' HP.'; },
    vulnT: function (n) { return 'Apply ' + n + ' Vulnerable.'; },
    weakT: function (n) { return 'Apply ' + n + ' Weak.'; },
    frailT: function (n) { return 'Apply ' + n + ' Frail.'; },
    burnT: function (n) { return 'Apply ' + n + ' Burn.'; },
    vulnAll: function (n) { return 'Apply ' + n + ' Vulnerable to ALL.'; },
    weakAll: function (n) { return 'Apply ' + n + ' Weak to ALL.'; },
    burnAll: function (n) { return 'Apply ' + n + ' Burn to ALL.'; },
    powerThorns: function (n) { return 'Power: gain ' + n + ' Thorns.'; },
    powerBurnAura: function (n) {
      return 'Power: at turn start, apply ' + n + ' Burn to ALL.';
    },
    powerDex: function (n) { return 'Power: gain ' + n + ' Dexterity.'; },
    powerStrength: function (n) {
      return 'Power: at turn start, gain ' + n + ' Strength.';
    },
    powerDraw: function (n) { return 'Power: draw ' + n + ' extra card each turn.'; },
    powerRetainBlock: function () { return 'Power: Block no longer expires.'; }
  };

  function describe(resolved) {
    var lines = resolved.fx.map(function (fx) {
      var fn = FX_TEXT[fx[0]];
      return fn ? fn(fx[1], fx[2]) : fx[0] + ' ' + fx[1];
    });
    if (resolved.retain) lines.push('Retain.');
    if (resolved.exhaust) lines.push('Exhaust.');
    return lines;
  }

  // Reward/shop pool by rarity; starters and the curse never drop.
  function poolByRarity(rarity) {
    return Object.keys(CARDS).filter(function (id) {
      return CARDS[id].rarity === rarity;
    });
  }

  // Rarity roll for a card reward: elites and later floors skew rarer.
  function rollRewardCards(rng, count, floor, elite) {
    var out = [], guard = 0;
    while (out.length < count && guard++ < 60) {
      var roll = rng.next();
      var rareCut = (elite ? 0.16 : 0.05) + floor * 0.006;
      var uncommonCut = rareCut + (elite ? 0.44 : 0.32);
      var rarity = roll < rareCut ? 'rare'
        : roll < uncommonCut ? 'uncommon' : 'common';
      var id = rng.pick(poolByRarity(rarity));
      if (out.indexOf(id) === -1) out.push(id);
    }
    return out;
  }

  CH.cards = {
    CARDS: CARDS, makeInstance: makeInstance, starterDeck: starterDeck,
    resolve: resolve, describe: describe, poolByRarity: poolByRarity,
    rollRewardCards: rollRewardCards,
    count: Object.keys(CARDS).length
  };
})();
