// render.js — every screen of Cinderheart as DOM.
// Rendering is string-built HTML with data-act hooks; main.js owns input
// and state transitions, this file only reads CH.ui and paints it.
(function () {
  'use strict';
  var CH = window.CH = window.CH || {};

  function esc(text) {
    return String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  // Painted card-art motifs, one per family, drawn as inline SVG.
  function cardArt(family) {
    var art = {
      ember:
        '<rect width="200" height="120" fill="#3a1a0c"/>' +
        '<circle cx="100" cy="128" r="58" fill="#7c2d12"/>' +
        '<path d="M100 8 q34 40 22 72 q-6 18 -22 18 q-16 0 -22 -18 q-12 -32 22 -72Z" fill="#ff8a3c"/>' +
        '<path d="M100 42 q20 24 12 44 q-4 11 -12 11 q-8 0 -12 -11 q-8 -20 12 -44Z" fill="#ffb35c"/>' +
        '<path d="M100 70 q10 12 6 22 q-2 6 -6 6 q-4 0 -6 -6 q-4 -10 6 -22Z" fill="#fff0c9"/>' +
        '<circle cx="52" cy="34" r="3" fill="#ffcf87"/><circle cx="150" cy="26" r="2.6" fill="#ffcf87"/>' +
        '<circle cx="138" cy="58" r="2" fill="#ffb35c"/><circle cx="62" cy="66" r="2" fill="#ffb35c"/>',
      tide:
        '<rect width="200" height="120" fill="#0e3742"/>' +
        '<path d="M0 78 Q34 44 68 72 Q96 96 128 66 Q162 36 200 62 L200 120 L0 120Z" fill="#1d6a7d"/>' +
        '<path d="M0 94 Q40 66 78 90 Q116 112 152 86 Q178 68 200 82 L200 120 L0 120Z" fill="#2b93a8"/>' +
        '<path d="M18 72 Q48 46 78 68" stroke="#bdf3ff" stroke-width="5" fill="none" stroke-linecap="round"/>' +
        '<path d="M112 60 Q144 34 176 56" stroke="#bdf3ff" stroke-width="5" fill="none" stroke-linecap="round"/>' +
        '<circle cx="158" cy="26" r="13" fill="#e9f6ef"/><circle cx="152" cy="22" r="11" fill="#0e3742"/>',
      bell:
        '<rect width="200" height="120" fill="#2c2110"/>' +
        '<path d="M100 4 v14" stroke="#8a6a2a" stroke-width="6"/>' +
        '<path d="M100 18 C76 26 68 54 64 88 L136 88 C132 54 124 26 100 18Z" fill="#d9ae55"/>' +
        '<rect x="58" y="88" width="84" height="10" rx="5" fill="#8a6a2a"/>' +
        '<circle cx="100" cy="108" r="9" fill="#6e5626"/>' +
        '<path d="M74 66 Q100 78 126 66" stroke="#8a6a2a" stroke-width="4" fill="none"/>' +
        '<path d="M40 34 q-14 26 0 52 M160 34 q14 26 0 52" stroke="#e8c97a" stroke-width="4" fill="none" opacity=".75"/>',
      ash:
        '<rect width="200" height="120" fill="#33302e"/>' +
        '<path d="M20 96 Q70 40 118 78 Q156 106 186 62" stroke="#8a8578" stroke-width="13" fill="none" stroke-linecap="round"/>' +
        '<path d="M12 66 Q58 22 104 52" stroke="#b8b2a2" stroke-width="9" fill="none" stroke-linecap="round"/>' +
        '<circle cx="52" cy="34" r="4" fill="#d8d2c2"/><circle cx="96" cy="24" r="3" fill="#d8d2c2"/>' +
        '<circle cx="146" cy="38" r="3.6" fill="#c9c2ae"/><circle cx="172" cy="90" r="3" fill="#d8d2c2"/>' +
        '<path d="M0 120 L200 120 L200 104 Q140 92 92 104 Q40 116 0 106Z" fill="#211f1d"/>',
      thorn:
        '<rect width="200" height="120" fill="#1e2e1a"/>' +
        '<path d="M16 116 C60 70 40 40 92 22 C140 6 168 34 188 8" stroke="#4a6b3a" stroke-width="9" fill="none" stroke-linecap="round"/>' +
        '<path d="M52 84 l-16 -6 l12 16 M96 40 l-6 -18 l16 10 M150 30 l4 -18 l10 16" fill="#9db38a"/>' +
        '<circle cx="76" cy="58" r="11" fill="#a8324d"/><circle cx="76" cy="58" r="5" fill="#d96a8a"/>' +
        '<circle cx="132" cy="66" r="9" fill="#a8324d"/><circle cx="132" cy="66" r="4" fill="#d96a8a"/>' +
        '<path d="M28 108 q30 -14 58 -4 M116 112 q34 -12 62 -2" stroke="#33482a" stroke-width="7" fill="none"/>'
    };
    return '<svg viewBox="0 0 200 120" preserveAspectRatio="xMidYMid slice">' +
      (art[family] || art.ash) + '</svg>';
  }

  // One card face. opts: act, idx, extra class, key hint, affordable.
  function cardHTML(inst, opts) {
    opts = opts || {};
    var card = CH.cards.resolve(inst);
    var lines = CH.cards.describe(card).join(' ');
    var cls = 'card rarity-' + card.rarity + ' type-' + card.type +
      (card.up ? ' upgraded' : '') +
      (opts.affordable === false ? ' unaffordable' : '') +
      (opts.cls ? ' ' + opts.cls : '');
    var attrs = '';
    if (opts.act) attrs = ' data-act="' + opts.act + '" data-idx="' +
      (opts.idx === undefined ? '' : opts.idx) + '"';
    return '<div class="' + cls + '"' + attrs + ' title="' +
      esc(card.name + ' — ' + lines) + '">' +
      '<div class="card-cost">' + card.cost + '</div>' +
      '<div class="card-name">' + esc(card.name) + '</div>' +
      '<div class="card-art">' + cardArt(card.family) + '</div>' +
      '<div class="card-type">' + card.type + '</div>' +
      '<div class="card-text">' + esc(lines) + '</div>' +
      (opts.keyHint ? '<div class="card-key">' + opts.keyHint + '</div>' : '') +
      '</div>';
  }

  function relicChip(id) {
    var relic = CH.relics.RELICS[id];
    return '<span class="relic-chip" style="color:' + relic.color +
      '" title="' + esc(relic.name + ' — ' + relic.text) + '">' +
      relic.icon + '</span>';
  }

  function potionChip(run, slot, inCombat) {
    var id = run.potions[slot];
    if (!id) return '<span class="potion-chip empty" title="Empty potion slot">·</span>';
    var potion = CH.relics.POTIONS[id];
    return '<span class="potion-chip' + (inCombat ? ' usable' : '') +
      '" style="color:' + potion.color + '" data-act="potion" data-idx="' +
      slot + '" title="' + esc(potion.name + ' — ' + potion.text +
      (inCombat ? ' Click to drink.' : '')) + '">' + potion.icon + '</span>';
  }

  function topbarHTML(ui) {
    var run = ui.run;
    if (!run || ui.screen === 'title') {
      return '<span class="brand">CINDERHEART</span><span class="spacer"></span>' +
        '<span class="tb-item" style="color:#9fd8d2">a roguelike deckbuilder</span>' +
        '<button class="mute-btn" data-act="mute">' +
        (CH.audio.isMuted() ? '♪ off' : '♪ on') + '</button>';
    }
    var relics = run.relics.map(relicChip).join('') ||
      '<span style="color:#7a8a80;font-size:13px">no relics yet</span>';
    var potions = [0, 1, 2].map(function (slot) {
      return potionChip(run, slot, ui.screen === 'combat');
    }).join('');
    return '<span class="brand">CINDERHEART</span>' +
      '<span class="tb-item tb-hp">♥ ' + run.hp + '/' + run.maxHp + '</span>' +
      '<span class="tb-item tb-gold">◉ ' + run.gold + '</span>' +
      '<span class="tb-item tb-floor">Floor ' + Math.max(1, run.floor) +
      ' / 15</span>' +
      '<span class="relic-row">' + relics + '</span>' +
      '<span class="spacer"></span>' +
      '<span class="potion-row">' + potions + '</span>' +
      '<button class="deck-btn" data-act="deck">Deck ' + run.deck.length +
      '</button>' +
      '<button class="mute-btn" data-act="mute">' +
      (CH.audio.isMuted() ? '♪ off' : '♪ on') + '</button>';
  }

  // Tower arches, hanging bells and a drowned moon behind the play.
  function backdropHTML() {
    var arches = '';
    for (var i = 0; i < 5; i++) {
      var x = 90 + i * 275;
      arches += '<path d="M' + x + ' 800 L' + x + ' 300 Q' + (x + 85) +
        ' 190 ' + (x + 170) + ' 300 L' + (x + 170) + ' 800" fill="none" ' +
        'stroke="rgba(127,212,201,0.10)" stroke-width="26"/>';
    }
    var bells = '';
    [[210, 86, 34], [1064, 70, 44], [640, 44, 26]].forEach(function (b) {
      bells += '<g opacity="0.5"><path d="M' + b[0] + ' 0 v' + b[1] +
        '" stroke="#0d2c2e" stroke-width="5"/>' +
        '<path d="M' + b[0] + ' ' + b[1] + ' C' + (b[0] - b[2]) + ' ' +
        (b[1] + 12) + ' ' + (b[0] - b[2] - 4) + ' ' + (b[1] + b[2] * 1.7) +
        ' ' + (b[0] - b[2] - 8) + ' ' + (b[1] + b[2] * 2.1) + ' L' +
        (b[0] + b[2] + 8) + ' ' + (b[1] + b[2] * 2.1) + ' C' +
        (b[0] + b[2] + 4) + ' ' + (b[1] + b[2] * 1.7) + ' ' +
        (b[0] + b[2]) + ' ' + (b[1] + 12) + ' ' + b[0] + ' ' + b[1] +
        'Z" fill="#0d2c2e"/></g>';
    });
    return '<svg viewBox="0 0 1280 800" preserveAspectRatio="xMidYMid slice">' +
      '<circle cx="1130" cy="118" r="54" fill="#e9f6ef" opacity="0.16"/>' +
      '<circle cx="1130" cy="118" r="40" fill="#e9f6ef" opacity="0.2"/>' +
      arches + bells + '</svg>';
  }

  function titleHTML(ui) {
    return '<div class="title-screen">' +
      '<div class="title-warden">' + CH.enemies.wardenArt() + '</div>' +
      '<h1 class="game-title">CINDERHEART</h1>' +
      '<p class="pitch">Carry the last cinder of a drowned lighthouse up a ' +
      'flooded tower of bells. Build your deck, gather relics, and silence ' +
      'the Bellkeeper before your heart goes out.</p>' +
      '<button class="btn btn-primary" data-act="begin">Begin the climb</button>' +
      '<div class="howto">' +
      '<div><b>CLIMB</b><br>15 floors of branching rooms:<br>' +
      'battles, elites, shops, shrines.</div>' +
      '<div><b>FIGHT</b><br>Click a card, then a target.<br>' +
      'Keys 1–9 play, E ends the turn.</div>' +
      '<div><b>BUILD</b><br>39 cards, 14 relics, 5 potions.<br>' +
      'Burn, Vulnerable and Block decide.</div>' +
      '</div>' +
      '<div class="seed-line">Seed ' + CH.rng.seedLabel(ui.seed) +
      ' &nbsp;·&nbsp; <button class="btn btn-small" data-act="reseed">' +
      'New seed (R)</button></div>' +
      '</div>';
  }

  var NODE_ICON = { battle: '⚔', elite: '♜', event: '?', rest: '♨',
    shop: '◉', treasure: '✦', boss: '♩' };
  var NODE_NAME = { battle: 'Battle', elite: 'Elite', event: 'Event',
    rest: 'Campfire', shop: 'Shop', treasure: 'Treasure', boss: 'THE BELLKEEPER' };

  function mapHTML(ui) {
    var run = ui.run;
    var reachable = CH.state.reachableNodes(run).map(function (n) { return n.id; });
    var W = 1000, H = 748;
    function pos(node) {
      return { x: 46 + node.x * 908, y: H - 44 - node.floor * ((H - 96) / 14) };
    }
    var edges = '', nodes = '', tags = '';
    run.map.forEach(function (floorNodes, f) {
      tags += '<text class="floor-tag" x="8" y="' +
        (pos(floorNodes[0]).y + 4) + '">' + (f + 1) + '</text>';
      floorNodes.forEach(function (node) {
        var from = pos(node);
        node.edges.forEach(function (toId) {
          var to = pos(CH.state.nodeById(run, toId));
          var traveled = run.path.indexOf(node.id) !== -1 &&
            run.path.indexOf(toId) !== -1 &&
            run.path.indexOf(toId) === run.path.indexOf(node.id) + 1;
          var open = node.id === run.currentNode &&
            reachable.indexOf(toId) !== -1;
          var midY = (from.y + to.y) / 2;
          edges += '<path class="map-edge' + (traveled ? ' traveled' : '') +
            (open ? ' open' : '') + '" d="M' + from.x + ' ' + from.y +
            ' C' + from.x + ' ' + midY + ', ' + to.x + ' ' + midY +
            ', ' + to.x + ' ' + to.y + '"/>';
        });
      });
    });
    run.map.forEach(function (floorNodes) {
      floorNodes.forEach(function (node) {
        var p = pos(node);
        var isReachable = reachable.indexOf(node.id) !== -1;
        var cls = 'node' + (node.visited ? ' visited' : '') +
          (node.id === run.currentNode ? ' current' : '') +
          (isReachable ? ' reachable' : '') +
          (node.type === 'boss' ? ' boss-node' : '');
        var r = node.type === 'boss' ? 31 : node.type === 'elite' ? 24 : 21;
        nodes += '<g class="' + cls + '"' +
          (isReachable ? ' data-act="node" data-idx="' + node.id + '"' : '') +
          '><circle class="ring" cx="' + p.x + '" cy="' + p.y + '" r="' + r +
          '"/><text x="' + p.x + '" y="' + (p.y + 1) + '">' +
          NODE_ICON[node.type] + '</text>' +
          (isReachable || node.type === 'boss' || node.id === run.currentNode
            ? '<text class="node-label" x="' + (p.x + r + 7) + '" y="' +
              (p.y + 4) + '" style="text-anchor:start">' +
              NODE_NAME[node.type] + '</text>' : '') +
          '</g>';
      });
    });
    var legend = Object.keys(NODE_ICON).map(function (type) {
      return '<span><i>' + NODE_ICON[type] + '</i>' + NODE_NAME[type] + '</span>';
    }).join('');
    return '<div class="map-layout"><div class="map-side">' +
      '<h2>The Flooded Tower</h2>' +
      '<p>Choose a glowing room. Every path ends at the Bellkeeper on ' +
      'floor 15 — arrive with a deck that can ring louder.</p>' +
      '<div class="legend">' + legend + '</div>' +
      '<p style="color:#9fd8d2">Seed ' + CH.rng.seedLabel(run.seed) +
      '<br>Deck ' + run.deck.length + ' cards · ' + run.relics.length +
      ' relics</p></div>' +
      '<div class="map-main"><svg class="map-svg" viewBox="0 0 ' + W + ' ' + H +
      '" preserveAspectRatio="xMidYMid meet">' + edges + tags + nodes +
      '</svg></div></div>';
  }

  function statusChips(status, extra) {
    var chips = [];
    var names = { vuln: 'Vulnerable', weak: 'Weak', frail: 'Frail', burn: 'Burn' };
    Object.keys(names).forEach(function (k) {
      if (status[k] > 0) {
        chips.push('<span class="chip ' + k + '">' + names[k] + ' ' +
          status[k] + '</span>');
      }
    });
    (extra || []).forEach(function (chip) { chips.push(chip); });
    return '<div class="status-chips">' + chips.join('') + '</div>';
  }

  function hpBar(hp, maxHp, cls) {
    var pct = Math.max(0, Math.round((hp / maxHp) * 100));
    return '<div class="hpbar ' + (cls || '') + '"><div class="fill" ' +
      'style="width:' + pct + '%"></div><div class="hp-text">' + hp +
      ' / ' + maxHp + '</div></div>';
  }

  function enemyHTML(ui, enemy, idx) {
    var combat = ui.combat;
    var intent = CH.combat.intentInfo(enemy);
    var targeting = ui.selected !== null && ui.selected !== undefined &&
      !enemy.dead;
    var base = combat.enemies.length >= 3 ? 168 : 196;
    var width = Math.round(base * enemy.scale);
    var extra = [];
    if (enemy.strength) {
      extra.push('<span class="chip str">Strength ' + enemy.strength + '</span>');
    }
    return '<div class="enemy' + (enemy.dead ? ' dead' : '') +
      (targeting ? ' targetable' : '') + '" data-enemy="' + idx +
      '" style="width:' + width + 'px">' +
      '<div class="intent ' + intent.cls + '" title="Intent: ' +
      esc(intent.label) + '"><span>' + intent.icon + ' ' + intent.text +
      '</span><span class="intent-label">' + esc(intent.label) + '</span></div>' +
      '<div class="art">' + CH.enemies.enemyArt(enemy.key) + '</div>' +
      '<div class="fighter-name">' + esc(enemy.name) + '</div>' +
      hpBar(enemy.hp, enemy.maxHp) +
      (enemy.block > 0 ? '<div><span class="block-badge">⬢ ' + enemy.block +
        ' Block</span></div>' : '') +
      statusChips(enemy.status, extra) +
      '</div>';
  }

  function playerHTML(ui) {
    var run = ui.run, combat = ui.combat;
    var extra = [];
    if (combat.strength) {
      extra.push('<span class="chip str">Strength ' + combat.strength + '</span>');
    }
    if (combat.dex) {
      extra.push('<span class="chip dex">Dexterity ' + combat.dex + '</span>');
    }
    if (combat.powers.thorns) {
      extra.push('<span class="chip thorns">Thorns ' +
        combat.powers.thorns + '</span>');
    }
    var powers = combat.powers.list.map(function (p) {
      return '<span class="power-chip">✦ ' + esc(p.name) + '</span>';
    }).join('');
    return '<div class="fighter player-side">' +
      '<div class="art">' + CH.enemies.wardenArt() + '</div>' +
      '<div class="fighter-name">The Ashwarden</div>' +
      hpBar(run.hp, run.maxHp, 'player-hp') +
      (combat.playerBlock > 0 ? '<div><span class="block-badge">⬢ ' +
        combat.playerBlock + ' Block</span></div>' : '') +
      statusChips(combat.pStatus, extra) +
      (powers ? '<div class="powers-row">' + powers + '</div>' : '') +
      '</div>';
  }

  function handHTML(ui) {
    var combat = ui.combat;
    var n = combat.hand.length;
    return combat.hand.map(function (inst, i) {
      var card = CH.cards.resolve(inst);
      var offset = i - (n - 1) / 2;
      var rotate = offset * 3.6;
      var lift = Math.abs(offset) * Math.abs(offset) * 1.5;
      var selected = ui.selected === i;
      return '<div class="card-wrap' + (selected ? ' selected' : '') +
        '" style="transform:rotate(' + rotate + 'deg) translateY(' + lift +
        'px);z-index:' + (selected ? 20 : i + 1) + '">' +
        cardHTML(inst, { act: 'card', idx: i, keyHint: '' + (i + 1),
          affordable: card.cost <= combat.energy }) +
        '</div>';
    }).join('');
  }

  function combatHTML(ui) {
    var combat = ui.combat;
    var orbs = '';
    var orbTotal = Math.max(combat.maxEnergy, combat.energy);
    for (var i = 0; i < orbTotal; i++) {
      orbs += '<span class="orb' + (i < combat.energy ? ' lit' : '') +
        '">' + (i < combat.energy ? '✦' : '·') + '</span>';
    }
    var logLines = combat.log.slice(-4).map(function (line, i, arr) {
      return '<div class="' + (i < arr.length - 1 ? 'log-old' : '') + '">' +
        esc(line) + '</div>';
    }).join('');
    var selectedCard = ui.selected !== null && ui.selected !== undefined
      ? CH.cards.resolve(combat.hand[ui.selected]) : null;
    var hint = '';
    if (selectedCard && selectedCard.target === 'enemy') {
      hint = '<div class="select-hint">' + esc(selectedCard.name) +
        ' — choose an enemy (Esc to cancel)</div>';
    } else if (selectedCard) {
      hint = '<div class="select-hint">' + esc(selectedCard.name) +
        ' — click again to play</div>';
    }
    return '<div class="combat">' +
      '<div class="turn-banner">TURN ' + combat.turn + '</div>' +
      '<div class="combat-log">' + logLines + '</div>' +
      '<div class="arena">' + playerHTML(ui) +
      '<div class="enemy-side">' +
      combat.enemies.map(function (e, i) { return enemyHTML(ui, e, i); }).join('') +
      '</div></div>' + hint +
      '<div class="hand-zone">' +
      '<div class="energy-orbs"><div class="orbs">' + orbs + '</div>' +
      '<div class="energy-label">ENERGY ' + combat.energy + '/' +
      combat.maxEnergy + '</div></div>' +
      '<button class="pile-btn pile-draw" data-act="pile" data-idx="draw">' +
      'Draw<br><b>' + combat.drawPile.length + '</b></button>' +
      '<div class="hand">' + handHTML(ui) + '</div>' +
      '<button class="pile-btn pile-discard" data-act="pile" data-idx="discard">' +
      'Discard<br><b>' + combat.discardPile.length + '</b></button>' +
      '<button class="pile-btn pile-exhaust" data-act="pile" data-idx="exhaust">' +
      'Exhaust<br><b>' + combat.exhaustPile.length + '</b></button>' +
      '<button class="end-turn" data-act="endTurn">End Turn ▸</button>' +
      '</div></div>';
  }

  function relicCardHTML(id, act, idx, cls, priceHTML) {
    var relic = CH.relics.RELICS[id];
    return '<div class="shop-item' + (cls && cls.sold ? ' sold' : '') + '">' +
      '<div class="relic-card' + (cls && cls.extra ? ' ' + cls.extra : '') +
      '"' + (act ? ' data-act="' + act + '" data-idx="' + idx + '"' : '') + '>' +
      '<div class="relic-icon" style="color:' + relic.color + '">' +
      relic.icon + '</div><h3>' + esc(relic.name) + '</h3><p>' +
      esc(relic.text) + '</p></div>' + (priceHTML || '') + '</div>';
  }

  function rewardHTML(ui) {
    var reward = ui.reward;
    var cards = reward.cards.map(function (id, i) {
      var cls = reward.pickedCard === i ? 'picked'
        : reward.pickedCard !== -2 ? 'dimmed' : '';
      return cardHTML(CH.cards.makeInstance(id),
        { act: 'rewardCard', idx: i, cls: cls });
    }).join('');
    var relics = '';
    if (reward.relics.length) {
      relics = '<div class="relic-choice">' + reward.relics.map(function (id, i) {
        var cls = reward.pickedRelic === i ? 'picked'
          : reward.pickedRelic !== -2 ? 'dimmed' : '';
        return relicCardHTML(id, 'rewardRelic', i, { extra: cls });
      }).join('') + '</div>';
    }
    var potionLine = reward.potion
      ? '<div class="reward-gold" style="color:#aef2e4">✦ Potion: ' +
        esc(CH.relics.POTIONS[reward.potion].name) +
        (reward.potionTaken ? ' (on your belt)' : ' (belt full — left behind)') +
        '</div>' : '';
    var canContinue = reward.pickedCard !== -2 && reward.pickedRelic !== -2;
    return '<div class="panel-screen"><h2>' + esc(reward.title) + '</h2>' +
      '<p class="panel-sub">' + esc(reward.note) + '</p>' +
      (reward.gold ? '<div class="reward-gold">◉ +' + reward.gold +
        ' gold</div>' : '') + potionLine +
      (reward.cards.length
        ? '<div class="choice-row">' + cards + '</div>' : '') +
      relics +
      '<div class="panel-actions">' +
      (reward.cards.length && reward.pickedCard === -2
        ? '<button class="btn" data-act="skipCard">Skip card</button>' : '') +
      (reward.relics.length && reward.pickedRelic === -2
        ? '<button class="btn" data-act="skipRelic">Skip relic</button>' : '') +
      '<button class="btn btn-primary" data-act="rewardDone"' +
      (canContinue ? '' : ' disabled') + '>Climb on ▸</button>' +
      '</div></div>';
  }

  function shopHTML(ui) {
    var run = ui.run, shop = ui.shop;
    function priceTag(price, sold) {
      if (sold) return '<div class="sold-stamp">SOLD</div>';
      return '<div class="price' + (run.gold < price ? ' cant' : '') +
        '">◉ ' + price + '</div>';
    }
    var cards = shop.cards.map(function (item, i) {
      return '<div class="shop-item' + (item.sold ? ' sold' : '') + '">' +
        cardHTML(CH.cards.makeInstance(item.id),
          { act: 'buyCard', idx: i }) + priceTag(item.price, item.sold) +
        '</div>';
    }).join('');
    var relics = shop.relics.map(function (item, i) {
      return relicCardHTML(item.id, 'buyRelic', i, { sold: item.sold },
        priceTag(item.price, item.sold));
    }).join('');
    var potion = CH.relics.POTIONS[shop.potion.id];
    var potionHTML = '<div class="shop-item' +
      (shop.potion.sold ? ' sold' : '') + '">' +
      '<div class="relic-card" data-act="buyPotion"><div class="relic-icon" ' +
      'style="color:' + potion.color + '">' + potion.icon + '</div><h3>' +
      esc(potion.name) + '</h3><p>' + esc(potion.text) + '</p></div>' +
      priceTag(shop.potion.price, shop.potion.sold) + '</div>';
    return '<div class="panel-screen"><h2>The Gull Market</h2>' +
      '<p class="panel-sub">Bright things, honestly stolen. ' +
      'You carry ◉ ' + run.gold + ' gold.</p>' +
      '<div class="shop-grid"><div class="shop-row">' + cards + '</div>' +
      '<div class="shop-row">' + relics + potionHTML +
      '<div class="shop-service"><span>Card removal<br>' +
      '<span class="price' + (run.gold < shop.removePrice || shop.removed
        ? ' cant' : '') + '">◉ ' + shop.removePrice + '</span></span>' +
      '<button class="btn" data-act="buyRemove"' +
      (shop.removed || run.gold < shop.removePrice ? ' disabled' : '') +
      '>' + (shop.removed ? 'Done' : 'Remove a card') + '</button></div>' +
      '</div></div>' +
      '<div class="panel-actions"><button class="btn btn-primary" ' +
      'data-act="leaveShop">Leave the market ▸</button></div></div>';
  }

  function restHTML(ui) {
    var run = ui.run;
    var healAmt = Math.floor(run.maxHp * 0.3);
    var canUpgrade = run.deck.some(function (inst) { return !inst.up; });
    return '<div class="panel-screen"><h2>A Dry Landing</h2>' +
      '<p class="panel-sub">For once, the water is below you instead of ' +
      'around you. The cinder-heart settles to a slow, steady glow.</p>' +
      '<div class="rest-fire">♨</div>' +
      '<div class="relic-choice">' +
      '<div class="relic-card" data-act="restHeal"><div class="relic-icon" ' +
      'style="color:#ff9d8a">♥</div><h3>Rest</h3><p>Heal ' + healAmt +
      ' HP (30% of max). You are at ' + run.hp + '/' + run.maxHp +
      '.</p></div>' +
      '<div class="relic-card' + (canUpgrade ? '' : ' dimmed') + '"' +
      (canUpgrade ? ' data-act="restSmith"' : '') +
      '><div class="relic-icon" style="color:#ffd97a">⚒</div><h3>Smith</h3>' +
      '<p>Upgrade a card in your deck — gold name, stronger numbers, ' +
      'forever.</p></div>' +
      '</div></div>';
  }

  function eventHTML(ui) {
    var event = ui.event;
    if (event.result) {
      return '<div class="panel-screen"><h2>' + esc(event.def.title) +
        '</h2><p class="panel-sub" style="font-size:20px;max-width:700px">' +
        esc(event.result) + '</p>' +
        '<div class="panel-actions"><button class="btn btn-primary" ' +
        'data-act="eventDone">Climb on ▸</button></div></div>';
    }
    var choices = event.def.choices.map(function (choice, i) {
      var disabled = choice.needGold && ui.run.gold < choice.needGold;
      return '<button class="event-choice" data-act="eventChoice" data-idx="' +
        i + '"' + (disabled ? ' disabled' : '') + '><b>' +
        esc(choice.label) + '</b><span>' + esc(choice.desc) +
        '</span></button>';
    }).join('');
    return '<div class="panel-screen"><h2>' + esc(event.def.title) + '</h2>' +
      '<p class="panel-sub" style="font-size:19px;max-width:720px">' +
      esc(event.def.body) + '</p>' +
      '<div class="event-choices">' + choices + '</div></div>';
  }

  function statsHTML(ui) {
    var run = ui.run, s = run.stats;
    var seconds = Math.max(0, Math.round((Date.now() - s.startedAt) / 1000));
    var time = Math.floor(seconds / 60) + ':' +
      ('0' + (seconds % 60)).slice(-2);
    var deckList = run.deck.map(function (inst) {
      return CH.cards.resolve(inst).name;
    }).join(' · ');
    return '<dl class="stats-table">' +
      '<dt>Floors climbed</dt><dd>' + run.floor + ' / 15</dd>' +
      '<dt>Battles won</dt><dd>' + s.battlesWon + '</dd>' +
      '<dt>Cards played</dt><dd>' + s.cardsPlayed + '</dd>' +
      '<dt>Damage dealt</dt><dd>' + s.damageDealt + '</dd>' +
      '<dt>Gold earned</dt><dd>' + s.goldEarned + '</dd>' +
      '<dt>Relics gathered</dt><dd>' + run.relics.length + '</dd>' +
      '<dt>Time</dt><dd>' + time + '</dd>' +
      '<dt>Seed</dt><dd>' + CH.rng.seedLabel(run.seed) + '</dd></dl>' +
      '<p class="end-deck">Final deck (' + run.deck.length + '): ' +
      esc(deckList) + '</p>';
  }

  function victoryHTML(ui) {
    return '<div class="end-screen"><h2>THE BELL IS SILENT</h2>' +
      '<p class="pitch">The Bellkeeper folds like a struck note. Above ' +
      'the flood, for the first time in a hundred years, the light ' +
      'comes back on.</p>' + statsHTML(ui) +
      '<button class="btn btn-primary" data-act="playAgain">' +
      'Climb again</button></div>';
  }

  function deathHTML(ui) {
    return '<div class="end-screen death"><h2>THE CINDER GOES OUT</h2>' +
      '<p class="pitch">The water closes over the lantern-light. ' +
      'Somewhere below, a bell tolls once for the Ashwarden.</p>' +
      statsHTML(ui) +
      '<button class="btn btn-primary" data-act="playAgain">' +
      'Light it again</button></div>';
  }

  function overlayHTML(ui) {
    var overlay = ui.overlay;
    if (!overlay) return '';
    var cards = overlay.cards.map(function (inst, i) {
      return cardHTML(inst, {
        act: overlay.act || null, idx: i,
        cls: overlay.act && inst.up && overlay.kind === 'upgrade'
          ? 'dimmed' : ''
      });
    }).join('');
    return '<div class="overlay-back" data-act="closeOverlay"></div>' +
      '<div class="overlay-card"><h2>' + esc(overlay.title) + '</h2>' +
      '<p class="overlay-sub">' + esc(overlay.sub || '') + '</p>' +
      '<div class="deck-grid">' + (cards ||
        '<p style="color:#9fd8d2">Nothing here yet.</p>') + '</div>' +
      '<div class="overlay-actions"><button class="btn" ' +
      'data-act="closeOverlay">Close (Esc)</button></div></div>';
  }

  var SCREENS = {
    title: titleHTML, map: mapHTML, combat: combatHTML,
    reward: rewardHTML, shop: shopHTML, rest: restHTML,
    event: eventHTML, victory: victoryHTML, death: deathHTML
  };

  function renderAll(ui) {
    document.getElementById('topbar').innerHTML = topbarHTML(ui);
    var screenFn = SCREENS[ui.screen] || titleHTML;
    document.getElementById('screen').innerHTML = screenFn(ui);
    var overlayEl = document.getElementById('overlay');
    overlayEl.innerHTML = overlayHTML(ui);
    overlayEl.className = ui.overlay ? 'open' : '';
  }

  CH.render = {
    renderAll: renderAll, cardHTML: cardHTML, cardArt: cardArt,
    backdropHTML: backdropHTML, esc: esc, NODE_NAME: NODE_NAME
  };
})();
