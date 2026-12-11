// shots.js — staged scenes for screenshots (?shot=1..4).
// Each scene is a real game state rendered by the normal pipeline:
// a rich mid-run deck, relics on the bar, intents up, numbers flying.
(function () {
  'use strict';
  var CH = window.CH = window.CH || {};

  function richRun(seed) {
    var run = CH.state.newRun(seed);
    run.maxHp = 84; run.hp = 61; run.gold = 342;
    run.relics = ['emberHeart', 'tideCharm', 'bellClapper',
      'thornCrown', 'brassKey'];
    run.potions = ['emberDraught', 'bellElixir', 'furnaceFlask'];
    var extras = [
      ['kindle', false], ['wildfire', false], ['saltWard', true],
      ['ninthToll', true], ['choirOfAsh', false], ['ashVeil', false],
      ['undertow', false], ['readingTide', false], ['furnaceBlow', false],
      ['briarMantle', false], ['pealOfDawn', false], ['crackedChime', true]
    ];
    extras.forEach(function (pair) {
      run.deck.push(CH.cards.makeInstance(pair[0], pair[1]));
    });
    run.stats.cardsPlayed = 87;
    run.stats.damageDealt = 642;
    run.stats.battlesWon = 9;
    return run;
  }

  // Walk the map honestly to a floor so the visited trail is real.
  function walkTo(run, targetFloor) {
    var node = run.map[0][1] || run.map[0][0];
    run.path = [node.id];
    node.visited = true;
    while (node.floor < targetFloor) {
      var nextId = node.edges[Math.min(1, node.edges.length - 1)];
      node = CH.state.nodeById(run, nextId);
      node.visited = true;
      run.path.push(node.id);
    }
    run.currentNode = node.id;
    run.floor = node.floor + 1;
    return node;
  }

  // Piles that look like turn 3+ of a real fight, not a fresh shuffle.
  function setPiles(run, combat) {
    combat.drawPile = run.deck.slice(0, 9);
    combat.discardPile = run.deck.slice(9, 16);
    combat.exhaustPile = run.deck.slice(16, 17);
  }

  function setHand(combat, specs) {
    combat.hand = specs.map(function (pair) {
      return CH.cards.makeInstance(pair[0], pair[1]);
    });
  }

  // Shot 1 (cover): mid-fight, full hand, intents up, a number flying.
  function shotCover(ui) {
    var run = richRun(20261212);
    walkTo(run, 5);
    run.floor = 6;
    var combat = CH.combat.startCombat(run, 'battle', ['husk', 'acolyte']);
    combat.turn = 3;
    combat.energy = 2;
    combat.playerBlock = 9;
    combat.strength = 2;
    combat.powers.thorns = 3;
    combat.powers.list = [{ name: 'Briar Mantle', family: 'thorn' }];
    combat.enemies[0].hp = Math.floor(combat.enemies[0].maxHp * 0.62);
    combat.enemies[0].status.vuln = 2;
    combat.enemies[0].status.burn = 4;
    combat.enemies[0].intent = { kind: 'attack', n: 9, label: 'Dissonance' };
    combat.enemies[1].hp = Math.floor(combat.enemies[1].maxHp * 0.8);
    combat.enemies[1].block = 8;
    combat.enemies[1].intent = { kind: 'debuff', status: 'weak', n: 1,
      label: 'Muffled Hymn' };
    setHand(combat, [['ninthToll', true], ['wildfire', false],
      ['saltWard', true], ['kindle', false], ['choirOfAsh', false]]);
    setPiles(run, combat);
    combat.log = ['You play Furnace Blow.',
      'Choir Husk burns for 4.', 'The tower answers —'];
    ui.run = run; ui.combat = combat; ui.screen = 'combat';
    ui.shotFloaters = [
      { side: 'enemy', idx: 0, text: '-17', cls: 'big' },
      { side: 'player', idx: 0, text: '+9 Block', cls: 'block' }
    ];
  }

  // Shot 2: the branching map at floor 8, trail lit behind you.
  function shotMap(ui) {
    var run = richRun(1885122);
    run.hp = 54;
    walkTo(run, 7);
    ui.run = run; ui.combat = null; ui.screen = 'map';
    ui.shotFloaters = [];
  }

  // Shot 3: the Gull Market, rares on the blanket.
  function shotShop(ui) {
    var run = richRun(424242);
    walkTo(run, 6);
    var shop = CH.state.generateShop(run);
    var stock = [['lastCinder', 148], ['tsunamiPsalm', 152],
      ['ashenSaint', 141], ['wildfire', 76], ['readingTide', 44]];
    shop.cards = stock.map(function (pair) {
      return { id: pair[0], price: pair[1], sold: false };
    });
    shop.relics = [
      { id: 'furnaceCore', price: 160, sold: false },
      { id: 'widowBell', price: 160, sold: false }
    ];
    shop.potion = { id: 'thornBrew', price: 52, sold: false };
    ui.run = run; ui.shop = shop; ui.screen = 'shop';
    ui.shotFloaters = [];
  }

  // Shot 4: the Bellkeeper, cracked and ringing, heart nearly out.
  function shotBoss(ui) {
    var run = richRun(909090);
    walkTo(run, 14);
    run.hp = 23;
    run.relics.push('widowBell', 'choirMask');
    var combat = CH.combat.startCombat(run, 'boss',
      ['bellkeeper', 'moth']);
    combat.turn = 6;
    combat.energy = 3;
    combat.playerBlock = 14;
    combat.strength = 3;
    combat.dex = 1;
    combat.pStatus.vuln = 1;
    combat.powers.thorns = 3;
    combat.powers.burnAura = 1;
    combat.powers.list = [
      { name: 'Heart of Coals', family: 'ember' },
      { name: 'Choir of Ash', family: 'bell' }
    ];
    combat.enemies[0].hp = 96;
    combat.enemies[0].phase2 = true;
    combat.enemies[0].strength = 3;
    combat.enemies[0].status.burn = 6;
    combat.enemies[0].status.vuln = 1;
    combat.enemies[0].intent = { kind: 'attack', n: 9, hits: 3,
      label: 'Triple Toll' };
    combat.enemies[1].hp = 14;
    combat.enemies[1].intent = { kind: 'attack', n: 5, hits: 2,
      label: 'Wingbeat' };
    setHand(combat, [['lastCinder', true], ['secondBreath', false],
      ['ninthToll', true], ['brineShield', true], ['silence', false]]);
    setPiles(run, combat);
    combat.discardPile = run.deck.slice(9, 19);
    combat.log = ['The Bellkeeper cracks — and rings louder.',
      'Bell Moth answers the bell.', 'Your cinder-heart flickers.'];
    ui.run = run; ui.combat = combat; ui.screen = 'combat';
    ui.shotFloaters = [
      { side: 'enemy', idx: 0, text: '-24', cls: 'big' },
      { side: 'player', idx: 0, text: 'VULN 1', cls: 'debuff' }
    ];
  }

  var SHOTS = { 1: shotCover, 2: shotMap, 3: shotShop, 4: shotBoss };

  function setupShot(ui, n) {
    if (!SHOTS[n]) return false;
    document.body.className = 'shot';
    ui.selected = null;
    ui.overlay = null;
    SHOTS[n](ui);
    return true;
  }

  CH.shots = { setupShot: setupShot };
})();
