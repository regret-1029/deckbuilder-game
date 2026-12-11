// main.js — screen flow and input for Cinderheart.
// Owns the ui state object render.js paints, translates clicks and keys
// into rules calls, and moves the run between map, combat and panels.
(function () {
  'use strict';
  var CH = window.CH = window.CH || {};

  var ui = {
    screen: 'title', seed: 20261212, run: null, combat: null,
    selected: null, overlay: null, shop: null, reward: null,
    event: null, shotFloaters: []
  };
  CH.ui = ui;

  function render() { CH.render.renderAll(ui); }

  var toastTimer = null;
  function toast(message) {
    var el = document.getElementById('toast');
    el.textContent = message;
    el.className = 'show';
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.className = ''; }, 2200);
  }

  // Floating combat numbers, anchored to the fighter they belong to.
  function spawnFloater(side, idx, text, cls, isStatic) {
    var stage = document.getElementById('stage');
    var layer = document.getElementById('floaters');
    var anchor = side === 'player'
      ? document.querySelector('.player-side .art')
      : document.querySelector('[data-enemy="' + idx + '"] .art');
    if (!anchor) return;
    var stageRect = stage.getBoundingClientRect();
    var rect = anchor.getBoundingClientRect();
    var el = document.createElement('div');
    el.className = 'floater ' + (cls || '') + (isStatic ? ' static' : '');
    el.textContent = text;
    el.style.left = (rect.left - stageRect.left + rect.width / 2) + 'px';
    el.style.top = (rect.top - stageRect.top + rect.height * 0.18) + 'px';
    layer.appendChild(el);
    if (!isStatic) {
      setTimeout(function () { el.remove(); }, 1300);
    }
  }

  function drainCombatFx() {
    if (!ui.combat) return;
    ui.combat.fxQueue.forEach(function (fx) {
      spawnFloater(fx.side, fx.idx, fx.text, fx.cls, false);
    });
    ui.combat.fxQueue = [];
    if (ui.combat.shake) {
      ui.combat.shake = false;
      var stage = document.getElementById('stage');
      stage.classList.remove('shake');
      void stage.offsetWidth; // restart the animation
      stage.classList.add('shake');
    }
  }

  function refresh() { render(); drainCombatFx(); }

  // ---- run flow ------------------------------------------------------
  function beginRun() {
    ui.run = CH.state.newRun(ui.seed);
    ui.combat = null;
    ui.selected = null;
    ui.screen = 'map';
    CH.audio.play('bell');
    render();
  }

  function enterNode(nodeId) {
    var run = ui.run;
    var node = CH.state.nodeById(run, nodeId);
    node.visited = true;
    run.currentNode = node.id;
    run.path.push(node.id);
    run.floor = node.floor + 1;
    ui.selected = null;
    if (node.type === 'battle' || node.type === 'elite' ||
        node.type === 'boss') {
      var species = CH.enemies.encounterFor(run.rng, node.floor, node.type);
      ui.combat = CH.combat.startCombat(run, node.type, species);
      ui.screen = 'combat';
      CH.audio.play(node.type === 'boss' ? 'bell' : 'turn');
    } else if (node.type === 'shop') {
      ui.shop = CH.state.generateShop(run);
      ui.screen = 'shop';
      CH.audio.play('coin');
    } else if (node.type === 'rest') {
      ui.screen = 'rest';
      CH.audio.play('heal');
    } else if (node.type === 'event') {
      ui.event = { def: run.rng.pick(CH.relics.EVENTS), result: null };
      ui.screen = 'event';
    } else if (node.type === 'treasure') {
      openTreasure();
    }
    render();
  }

  function openTreasure() {
    var run = ui.run;
    var gold = run.rng.int(35, 70);
    CH.state.gainGold(run, gold);
    ui.reward = {
      title: 'A Sunken Strongbox', gold: gold, cards: [], pickedCard: -1,
      relics: CH.state.rollRelicChoices(run, 3), pickedRelic: -2,
      potion: null, potionTaken: false,
      note: 'The lock gave up years ago. Inside, dry as a held breath:'
    };
    if (!ui.reward.relics.length) ui.reward.pickedRelic = -1;
    ui.screen = 'reward';
    CH.audio.play('coin');
  }

  // Combat ended: victory screen, death screen, or the spoils.
  function afterCombat() {
    var run = ui.run, combat = ui.combat;
    if (combat.result === 'lose') {
      CH.audio.play('defeat');
      setTimeout(function () { ui.screen = 'death'; render(); }, 1000);
      return;
    }
    run.stats.battlesWon += 1;
    if (CH.state.hasRelic(run, 'siltBoots')) {
      CH.state.heal(run, combat.kind === 'elite' ? 12 : 3);
    }
    if (combat.kind === 'boss') {
      CH.audio.play('victory');
      setTimeout(function () { ui.screen = 'victory'; render(); }, 1100);
      return;
    }
    var elite = combat.kind === 'elite';
    var gold = elite ? run.rng.int(55, 80) : run.rng.int(18, 34);
    if (CH.state.hasRelic(run, 'brassKey')) gold = Math.round(gold * 1.25);
    CH.state.gainGold(run, gold);
    var potion = null, potionTaken = false;
    if (run.rng.chance(elite ? 0.7 : 0.35)) {
      potion = CH.state.rollPotion(run);
      potionTaken = CH.state.gainPotion(run, potion);
    }
    ui.reward = {
      title: elite ? 'The Elite Is Silenced' : 'The Way Is Clear',
      gold: gold,
      cards: CH.cards.rollRewardCards(run.rng, 3, run.floor, elite),
      pickedCard: -2,
      relics: elite ? CH.state.rollRelicChoices(run, 3) : [],
      pickedRelic: elite ? -2 : -1,
      potion: potion, potionTaken: potionTaken,
      note: elite
        ? 'Something old and useful was guarding this room. Take it.'
        : 'The floodwater settles. Choose a card for the climb ahead.'
    };
    if (!ui.reward.relics.length) ui.reward.pickedRelic = -1;
    setTimeout(function () {
      ui.screen = 'reward';
      ui.selected = null;
      render();
      CH.audio.play('coin');
    }, 850);
  }

  // ---- combat input ----------------------------------------------------
  function clickCard(idx) {
    var combat = ui.combat;
    if (!combat || combat.result) return;
    var inst = combat.hand[idx];
    if (!inst) return;
    var card = CH.cards.resolve(inst);
    if (ui.selected === idx) {
      if (card.target === 'enemy') {
        toast(card.name + ' needs a target — click an enemy.');
        return;
      }
      playSelected(null);
      return;
    }
    ui.selected = idx;
    CH.audio.play('select');
    if (card.target !== 'enemy' && card.cost <= combat.energy) {
      // Self/all cards still wait for the confirming second click,
      // unless they are free — free cards feel best played at once.
      if (card.cost === 0) { playSelected(null); return; }
    }
    render();
  }

  function playSelected(targetIdx) {
    var combat = ui.combat;
    var result = CH.combat.playCard(ui.run, combat, ui.selected, targetIdx);
    if (!result.ok) { toast(result.msg); render(); return; }
    ui.selected = null;
    refresh();
    if (combat.result) afterCombat();
  }

  function clickEnemy(idx) {
    if (ui.selected === null || !ui.combat) return;
    var card = CH.cards.resolve(ui.combat.hand[ui.selected]);
    if (card.target === 'enemy') playSelected(idx);
  }

  function endTurn() {
    if (!ui.combat || ui.combat.result) return;
    ui.selected = null;
    CH.combat.endTurn(ui.run, ui.combat);
    refresh();
    if (ui.combat.result) afterCombat();
  }

  // ---- overlays ---------------------------------------------------------
  function openDeck() {
    var sorted = ui.run.deck.slice().sort(function (a, b) {
      var ca = CH.cards.resolve(a), cb = CH.cards.resolve(b);
      if (ca.type !== cb.type) return ca.type < cb.type ? -1 : 1;
      return ca.name < cb.name ? -1 : 1;
    });
    ui.overlay = {
      kind: 'deck', title: 'Your Deck — ' + sorted.length + ' cards',
      sub: 'Every card you carry up the tower.', cards: sorted, act: null
    };
    render();
  }

  function openPile(which) {
    var combat = ui.combat;
    var piles = {
      draw: ['Draw Pile', combat.drawPile, 'Order hidden, as it should be.'],
      discard: ['Discard Pile', combat.discardPile, 'Spent, not forgotten.'],
      exhaust: ['Exhaust Pile', combat.exhaustPile, 'Gone for this fight.']
    };
    var pile = piles[which];
    ui.overlay = {
      kind: 'pile', title: pile[0] + ' — ' + pile[1].length + ' cards',
      sub: pile[2], cards: pile[1].slice(), act: null
    };
    render();
  }

  function openPicker(kind) {
    ui.overlay = {
      kind: kind,
      title: kind === 'upgrade' ? 'Smith a Card' : 'Remove a Card',
      sub: kind === 'upgrade'
        ? 'Choose a card to upgrade forever. Upgraded cards are dimmed.'
        : 'Choose a card to leave behind forever.',
      cards: ui.run.deck.slice(),
      act: kind === 'upgrade' ? 'upgradePick' : 'removePick'
    };
    render();
  }

  // ---- shop, rest, event -------------------------------------------------
  function buyWithGold(price) {
    if (ui.run.gold < price) {
      toast('Not enough gold.');
      CH.audio.play('error');
      return false;
    }
    ui.run.gold -= price;
    CH.audio.play('coin');
    return true;
  }

  function applyEventFx(fx) {
    var run = ui.run, notes = [];
    if (fx.hp) { run.hp += fx.hp; notes.push('You lose ' + (-fx.hp) + ' HP.'); }
    if (fx.heal) { CH.state.heal(run, fx.heal); notes.push('You heal ' + fx.heal + ' HP.'); }
    if (fx.healPct) {
      var amt = Math.floor(run.maxHp * fx.healPct / 100);
      CH.state.heal(run, amt);
      notes.push('You heal ' + amt + ' HP.');
    }
    if (fx.maxHp) {
      run.maxHp += fx.maxHp; run.hp += fx.maxHp;
      notes.push('Max HP rises by ' + fx.maxHp + '.');
    }
    if (fx.gold) {
      CH.state.gainGold(run, fx.gold);
      notes.push(fx.gold > 0 ? 'You gain ' + fx.gold + ' gold.'
        : 'You pay ' + (-fx.gold) + ' gold.');
    }
    if (fx.card) {
      var id = run.rng.pick(CH.cards.poolByRarity(fx.card));
      run.deck.push(CH.cards.makeInstance(id));
      notes.push(CH.cards.CARDS[id].name + ' joins your deck.');
    }
    if (fx.relic) {
      var relicId = CH.state.rollRelic(run);
      if (relicId) {
        run.relics.push(relicId);
        notes.push('Relic gained: ' + CH.relics.RELICS[relicId].name + '.');
      } else notes.push('No relic remains to take.');
    }
    if (fx.curse) {
      run.deck.push(CH.cards.makeInstance('curseSodden'));
      notes.push('A Sodden Psalm joins your deck.');
    }
    if (fx.upgrade) {
      var candidates = run.deck.filter(function (c) { return !c.up; });
      if (candidates.length) {
        var target = run.rng.pick(candidates);
        target.up = true;
        notes.push(CH.cards.resolve(target).name + ' is upgraded.');
      }
    }
    if (fx.remove) {
      if (run.deck.length > 5) {
        var idx = run.rng.int(0, run.deck.length - 1);
        var removed = run.deck.splice(idx, 1)[0];
        notes.push(CH.cards.resolve(removed).name + ' leaves your deck.');
      }
    }
    if (fx.potion) {
      var potionId = CH.state.rollPotion(run);
      if (CH.state.gainPotion(run, potionId)) {
        notes.push(CH.relics.POTIONS[potionId].name + ' goes on your belt.');
      } else notes.push('Your potion belt is full.');
    }
    if (run.hp <= 0) { run.hp = 0; }
    return notes.join(' ') || 'The tower keeps its silence.';
  }

  // ---- action dispatch ---------------------------------------------------
  var ACTIONS = {
    begin: function () { beginRun(); },
    reseed: function () {
      ui.seed = (Date.now() % 900000) + 100000;
      CH.audio.play('select');
      render();
    },
    playAgain: function () {
      ui.seed = (Date.now() % 900000) + 100000;
      ui.screen = 'title';
      ui.run = null; ui.combat = null;
      render();
    },
    mute: function () { CH.audio.toggleMute(); render(); },
    node: function (idx) { enterNode(idx); },
    card: function (idx) { clickCard(Number(idx)); },
    endTurn: function () { endTurn(); },
    potion: function (idx) {
      if (ui.screen !== 'combat') return;
      var result = CH.combat.usePotion(ui.run, ui.combat, Number(idx));
      if (result.ok) {
        refresh();
        if (ui.combat.result) afterCombat();
      }
    },
    deck: function () { if (ui.run) openDeck(); },
    pile: function (idx) { openPile(idx); },
    closeOverlay: function () { ui.overlay = null; render(); },
    rewardCard: function (idx) {
      var reward = ui.reward;
      if (reward.pickedCard !== -2) return;
      reward.pickedCard = Number(idx);
      ui.run.deck.push(CH.cards.makeInstance(reward.cards[Number(idx)]));
      CH.audio.play('card');
      render();
    },
    skipCard: function () { ui.reward.pickedCard = -1; render(); },
    rewardRelic: function (idx) {
      var reward = ui.reward;
      if (reward.pickedRelic !== -2) return;
      reward.pickedRelic = Number(idx);
      ui.run.relics.push(reward.relics[Number(idx)]);
      CH.audio.play('bell');
      render();
    },
    skipRelic: function () { ui.reward.pickedRelic = -1; render(); },
    rewardDone: function () {
      ui.reward = null; ui.combat = null;
      ui.screen = 'map';
      render();
    },
    buyCard: function (idx) {
      var item = ui.shop.cards[Number(idx)];
      if (item.sold || !buyWithGold(item.price)) { render(); return; }
      item.sold = true;
      ui.run.deck.push(CH.cards.makeInstance(item.id));
      toast(CH.cards.CARDS[item.id].name + ' joins your deck.');
      render();
    },
    buyRelic: function (idx) {
      var item = ui.shop.relics[Number(idx)];
      if (item.sold || !buyWithGold(item.price)) { render(); return; }
      item.sold = true;
      ui.run.relics.push(item.id);
      toast(CH.relics.RELICS[item.id].name + ' is yours.');
      render();
    },
    buyPotion: function () {
      var item = ui.shop.potion;
      if (item.sold) return;
      if (ui.run.potions.indexOf(null) === -1) {
        toast('Your potion belt is full.');
        return;
      }
      if (!buyWithGold(item.price)) { render(); return; }
      item.sold = true;
      CH.state.gainPotion(ui.run, item.id);
      render();
    },
    buyRemove: function () {
      if (ui.shop.removed) return;
      openPicker('remove');
    },
    removePick: function (idx) {
      var fromShop = ui.screen === 'shop' && ui.shop && !ui.shop.removed;
      if (fromShop && !buyWithGold(ui.shop.removePrice)) {
        ui.overlay = null; render(); return;
      }
      var removed = ui.run.deck.splice(Number(idx), 1)[0];
      if (fromShop) {
        ui.shop.removed = true;
        ui.run.removeCost += 25;
      }
      ui.overlay = null;
      toast(CH.cards.resolve(removed).name + ' is left behind.');
      render();
    },
    upgradePick: function (idx) {
      var inst = ui.run.deck[Number(idx)];
      if (!inst || inst.up) { toast('That card is already upgraded.'); return; }
      inst.up = true;
      ui.overlay = null;
      CH.audio.play('bell');
      toast(CH.cards.resolve(inst).name + ' — stronger now.');
      if (ui.screen === 'rest') ui.screen = 'map';
      render();
    },
    leaveShop: function () { ui.shop = null; ui.screen = 'map'; render(); },
    restHeal: function () {
      var amt = Math.floor(ui.run.maxHp * 0.3);
      CH.state.heal(ui.run, amt);
      CH.audio.play('heal');
      toast('You rest and heal ' + amt + ' HP.');
      ui.screen = 'map';
      render();
    },
    restSmith: function () { openPicker('upgrade'); },
    eventChoice: function (idx) {
      var choice = ui.event.def.choices[Number(idx)];
      ui.event.result = applyEventFx(choice.fx);
      CH.audio.play('bell');
      render();
    },
    eventDone: function () {
      ui.event = null;
      if (ui.run.hp <= 0) { ui.screen = 'death'; CH.audio.play('defeat'); }
      else ui.screen = 'map';
      render();
    }
  };

  function onClick(event) {
    CH.audio.ensure();
    var enemyEl = event.target.closest('[data-enemy]');
    var actEl = event.target.closest('[data-act]');
    if (actEl && ACTIONS[actEl.dataset.act]) {
      ACTIONS[actEl.dataset.act](actEl.dataset.idx);
      return;
    }
    if (enemyEl) clickEnemy(Number(enemyEl.dataset.enemy));
  }

  function onKey(event) {
    var key = event.key.toLowerCase();
    if (key === 'm') { CH.audio.toggleMute(); render(); return; }
    if (key === 'escape') {
      if (ui.overlay) { ui.overlay = null; render(); }
      else if (ui.selected !== null) { ui.selected = null; render(); }
      return;
    }
    if (ui.screen === 'title') {
      if (key === 'r') ACTIONS.reseed();
      if (key === 'enter' || key === ' ') beginRun();
      return;
    }
    if (key === 'd' && ui.run) { openDeck(); return; }
    if (ui.screen !== 'combat' || ui.overlay) return;
    if (key >= '1' && key <= '9') clickCard(Number(key) - 1);
    else if (key === 'e' || key === 'enter') endTurn();
  }

  // Drifting embers behind the play, purely atmospheric.
  function spawnEmbers() {
    var stage = document.getElementById('stage');
    for (var i = 0; i < 34; i++) {
      var ember = document.createElement('span');
      ember.className = 'ember';
      var size = 3 + Math.random() * 6;
      ember.style.width = size + 'px';
      ember.style.height = size + 'px';
      ember.style.left = (Math.random() * 98) + '%';
      ember.style.animationDuration = (7 + Math.random() * 9) + 's';
      ember.style.animationDelay = (-Math.random() * 12) + 's';
      stage.appendChild(ember);
    }
  }

  function init() {
    document.getElementById('backdrop').innerHTML =
      CH.render.backdropHTML();
    spawnEmbers();
    document.getElementById('stage')
      .addEventListener('click', onClick);
    document.getElementById('stage')
      .addEventListener('contextmenu', function (event) {
        event.preventDefault();
        if (ui.selected !== null) { ui.selected = null; render(); }
      });
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', function () {
      CH.audio.ensure();
    });
    var params = new URLSearchParams(window.location.search);
    var shot = Number(params.get('shot'));
    if (shot && CH.shots.setupShot(ui, shot)) {
      render();
      ui.shotFloaters.forEach(function (fx) {
        spawnFloater(fx.side, fx.idx, fx.text, fx.cls, true);
      });
      return;
    }
    render();
  }

  CH.main = { ui: ui, actions: ACTIONS };
  init();
})();
