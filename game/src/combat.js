// combat.js — the turn engine: energy, block, statuses, enemy intents.
// Pure rules, no DOM. It records log lines and floating-number events in
// queues that render.js drains, so the same engine drives play and shots.
(function () {
  'use strict';
  var CH = window.CH = window.CH || {};

  function log(combat, text) { combat.log.push(text); }
  function floater(combat, side, idx, text, cls) {
    combat.fxQueue.push({ side: side, idx: idx, text: text, cls: cls || '' });
  }

  function makeEnemy(run, key) {
    var def = CH.enemies.ENEMIES[key];
    var hp = run.rng.int(def.hp[0], def.hp[1]);
    // Later floors toughen ordinary foes a little.
    if (!def.boss && !def.elite) hp += Math.floor(run.floor * 1.2);
    return {
      key: key, name: def.name, hp: hp, maxHp: hp, block: 0,
      strength: 0, status: { vuln: 0, weak: 0, burn: 0, frail: 0 },
      intent: null, lastKinds: [], dead: false, phase2: false,
      scale: def.scale, hue: def.hue, elite: !!def.elite, boss: !!def.boss
    };
  }

  function startCombat(run, kind, species) {
    var combat = {
      kind: kind, turn: 0, energy: 3, maxEnergy: 3,
      playerBlock: 0, strength: 0, dex: 0,
      pStatus: { vuln: 0, weak: 0, frail: 0, burn: 0 },
      powers: { thorns: 0, burnAura: 0, strengthPerTurn: 0,
        drawExtra: 0, retainBlock: false, list: [] },
      enemies: species.map(function (key) { return makeEnemy(run, key); }),
      drawPile: run.rng.shuffle(run.deck.slice()),
      hand: [], discardPile: [], exhaustPile: [],
      log: [], fxQueue: [], result: null, shake: false
    };
    // Relics that speak at the door.
    if (CH.state.hasRelic(run, 'tideCharm')) combat.playerBlock += 8;
    if (CH.state.hasRelic(run, 'thornCrown')) combat.powers.thorns += 3;
    if (CH.state.hasRelic(run, 'drownedLedger')) combat.strength += 1;
    if (CH.state.hasRelic(run, 'widowBell')) {
      combat.enemies.forEach(function (e) { e.status.vuln += 1; });
    }
    combat.enemies.forEach(function (e) { rollIntent(run, combat, e); });
    log(combat, combat.enemies.map(function (e) { return e.name; }).join(' and ') +
      (combat.enemies.length > 1 ? ' bar the way.' : ' bars the way.'));
    startPlayerTurn(run, combat, true);
    return combat;
  }

  function drawCards(run, combat, count) {
    for (var i = 0; i < count; i++) {
      if (combat.drawPile.length === 0) {
        if (combat.discardPile.length === 0) return;
        combat.drawPile = run.rng.shuffle(combat.discardPile);
        combat.discardPile = [];
        log(combat, 'The discard pile is shuffled back in.');
      }
      if (combat.hand.length >= 10) return;
      combat.hand.push(combat.drawPile.pop());
    }
  }

  function startPlayerTurn(run, combat, first) {
    combat.turn += 1;
    combat.energy = combat.maxEnergy;
    if (first && CH.state.hasRelic(run, 'emberHeart')) combat.energy += 1;
    if (combat.turn % 3 === 0 && CH.state.hasRelic(run, 'bellClapper')) {
      combat.energy += 1;
      log(combat, 'The Bell Clapper rings: +1 Energy.');
    }
    if (!first && !combat.powers.retainBlock) {
      combat.playerBlock = CH.state.hasRelic(run, 'anchorChain')
        ? Math.floor(combat.playerBlock / 2) : 0;
    }
    if (combat.powers.strengthPerTurn) {
      combat.strength += combat.powers.strengthPerTurn;
    }
    if (combat.powers.burnAura) {
      combat.enemies.forEach(function (e) {
        if (!e.dead) applyBurn(run, combat, e, combat.powers.burnAura);
      });
    }
    var draw = 5 + combat.powers.drawExtra;
    if (first && CH.state.hasRelic(run, 'mothWing')) draw += 2;
    drawCards(run, combat, draw);
    checkResult(run, combat);
  }

  function applyBurn(run, combat, enemy, amount) {
    var total = amount + (CH.state.hasRelic(run, 'furnaceCore') ? 1 : 0);
    enemy.status.burn += total;
    floater(combat, 'enemy', combat.enemies.indexOf(enemy),
      'Burn ' + enemy.status.burn, 'burn');
  }

  // Damage to an enemy, through Vulnerable and Block. Returns HP lost.
  function damageEnemy(run, combat, enemy, base, source) {
    if (enemy.dead) return 0;
    var amount = base;
    if (source === 'card') {
      amount += combat.strength;
      if (combat.pStatus.weak > 0) amount = Math.floor(amount * 0.75);
    }
    if (enemy.status.vuln > 0) amount = Math.floor(amount * 1.5);
    amount = Math.max(0, amount);
    var blocked = Math.min(enemy.block, amount);
    enemy.block -= blocked;
    var lost = amount - blocked;
    enemy.hp -= lost;
    run.stats.damageDealt += lost;
    var idx = combat.enemies.indexOf(enemy);
    floater(combat, 'enemy', idx,
      lost > 0 ? '-' + lost : 'Blocked', lost >= 14 ? 'big' : '');
    if (blocked > 0 && enemy.block === 0 && amount > blocked) {
      floater(combat, 'enemy', idx, 'Shatter!', 'shatter');
      CH.audio.play('shatter');
    }
    if (lost >= 14) { combat.shake = true; CH.audio.play('bigHit'); }
    else if (lost > 0) CH.audio.play('hit');
    else CH.audio.play('block');
    if (enemy.hp <= 0 && !enemy.dead) killEnemy(run, combat, enemy);
    return lost;
  }

  function killEnemy(run, combat, enemy) {
    enemy.dead = true; enemy.hp = 0;
    run.stats.kills += 1;
    log(combat, enemy.name + ' dissolves into the floodwater.');
    floater(combat, 'enemy', combat.enemies.indexOf(enemy), 'Silenced', 'death');
    CH.audio.play('death');
  }

  // Damage to the warden, through enemy Weak, player Vulnerable, Block.
  function damagePlayer(run, combat, base, attacker) {
    var amount = base + (attacker ? attacker.strength : 0);
    if (attacker && attacker.status.weak > 0) {
      amount = Math.floor(amount * 0.75);
    }
    if (combat.pStatus.vuln > 0) amount = Math.floor(amount * 1.5);
    amount = Math.max(0, amount);
    var blocked = Math.min(combat.playerBlock, amount);
    combat.playerBlock -= blocked;
    var lost = amount - blocked;
    run.hp -= lost;
    floater(combat, 'player', 0, lost > 0 ? '-' + lost : 'Blocked',
      lost >= 12 ? 'big' : '');
    if (lost >= 12) { combat.shake = true; CH.audio.play('bigHit'); }
    else if (lost > 0) CH.audio.play('hit');
    else CH.audio.play('block');
    if (run.hp <= 0) { run.hp = 0; combat.result = 'lose'; }
    return lost;
  }

  function gainBlock(run, combat, base) {
    var amount = base + combat.dex;
    if (combat.pStatus.frail > 0) amount = Math.floor(amount * 0.75);
    combat.playerBlock += Math.max(0, amount);
    floater(combat, 'player', 0, '+' + Math.max(0, amount) + ' Block', 'block');
    CH.audio.play('block');
  }

  function livingEnemies(combat) {
    return combat.enemies.filter(function (e) { return !e.dead; });
  }

  function checkResult(run, combat) {
    if (combat.result) return combat.result;
    if (run.hp <= 0) combat.result = 'lose';
    else if (livingEnemies(combat).length === 0) combat.result = 'win';
    return combat.result;
  }

  // Apply one card effect. target may be null for self/all effects.
  function applyEffect(run, combat, fx, target) {
    var kind = fx[0], n = fx[1], hits = fx[2] || 1, i;
    switch (kind) {
      case 'dmg':
        for (i = 0; i < hits; i++) damageEnemy(run, combat, target, n, 'card');
        break;
      case 'dmgAll':
        livingEnemies(combat).forEach(function (e) {
          damageEnemy(run, combat, e, n, 'card');
        });
        break;
      case 'block': gainBlock(run, combat, n); break;
      case 'draw': drawCards(run, combat, n); break;
      case 'energy':
        combat.energy += n;
        floater(combat, 'player', 0, '+' + n + ' Energy', 'energy');
        break;
      case 'strength': combat.strength += n; break;
      case 'dex': combat.dex += n; break;
      case 'heal':
        CH.state.heal(run, n);
        floater(combat, 'player', 0, '+' + n + ' HP', 'heal');
        CH.audio.play('heal');
        break;
      case 'gold':
        CH.state.gainGold(run, n);
        floater(combat, 'player', 0, '+' + n + ' gold', 'gold');
        CH.audio.play('coin');
        break;
      case 'selfDmg':
        run.hp -= n;
        floater(combat, 'player', 0, '-' + n, 'big');
        if (run.hp <= 0) { run.hp = 0; combat.result = 'lose'; }
        break;
      case 'vulnT': target.status.vuln += n; break;
      case 'weakT': target.status.weak += n; break;
      case 'frailT': target.status.frail += n; break;
      case 'burnT': applyBurn(run, combat, target, n); break;
      case 'vulnAll':
        livingEnemies(combat).forEach(function (e) { e.status.vuln += n; });
        break;
      case 'weakAll':
        livingEnemies(combat).forEach(function (e) { e.status.weak += n; });
        break;
      case 'burnAll':
        livingEnemies(combat).forEach(function (e) {
          applyBurn(run, combat, e, n);
        });
        break;
      case 'powerThorns': combat.powers.thorns += n; break;
      case 'powerBurnAura': combat.powers.burnAura += n; break;
      case 'powerDex': combat.dex += n; break;
      case 'powerStrength': combat.powers.strengthPerTurn += n; break;
      case 'powerDraw': combat.powers.drawExtra += n; break;
      case 'powerRetainBlock': combat.powers.retainBlock = true; break;
    }
  }

  // Play hand[handIdx] at enemies[targetIdx] (target ignored if unneeded).
  function playCard(run, combat, handIdx, targetIdx) {
    var inst = combat.hand[handIdx];
    if (!inst || combat.result) return { ok: false, msg: 'No card there.' };
    var card = CH.cards.resolve(inst);
    if (card.cost > combat.energy) {
      CH.audio.play('error');
      return { ok: false, msg: 'Not enough Energy for ' + card.name + '.' };
    }
    var target = null;
    if (card.target === 'enemy') {
      target = combat.enemies[targetIdx];
      if (!target || target.dead) {
        return { ok: false, msg: 'Choose a living enemy.' };
      }
    }
    combat.energy -= card.cost;
    combat.hand.splice(handIdx, 1);
    run.stats.cardsPlayed += 1;
    log(combat, 'You play ' + card.name + '.');
    CH.audio.play(card.family === 'bell' ? 'bell' : 'card');
    card.fx.forEach(function (fx) { applyEffect(run, combat, fx, target); });
    if (card.type === 'power') {
      combat.powers.list.push({ name: card.name, family: card.family });
      if (CH.state.hasRelic(run, 'choirMask')) drawCards(run, combat, 1);
    }
    if (card.exhaust || card.type === 'power') combat.exhaustPile.push(inst);
    else combat.discardPile.push(inst);
    checkResult(run, combat);
    return { ok: true, card: card };
  }

  function rollIntent(run, combat, enemy) {
    var def = CH.enemies.ENEMIES[enemy.key];
    var moves = def.moves.filter(function (m) {
      if (m.kind === 'summon' && livingEnemies(combat).length >= 3) return false;
      // Never the same kind three turns running; plans stay readable.
      var last = enemy.lastKinds;
      if (last.length >= 2 && last[last.length - 1] === m.kind &&
          last[last.length - 2] === m.kind) return false;
      return true;
    });
    enemy.intent = run.rng.weighted(moves.length ? moves : def.moves);
    enemy.lastKinds.push(enemy.intent.kind);
  }

  // What the badge over an enemy's head should say.
  function intentInfo(enemy) {
    var m = enemy.intent;
    if (!m) return { icon: '?', text: '', cls: '' };
    switch (m.kind) {
      case 'attack': {
        var per = m.n + enemy.strength;
        if (enemy.status.weak > 0) per = Math.floor(per * 0.75);
        return { icon: '⚔', cls: 'atk',
          text: per + (m.hits > 1 ? '×' + m.hits : ''), label: m.label };
      }
      case 'defend': return { icon: '⬢', cls: 'def', text: '' + m.n, label: m.label };
      case 'buff': return { icon: '↑', cls: 'buff', text: 'STR', label: m.label };
      case 'debuff': return { icon: '↓', cls: 'debuff', text: m.status.toUpperCase(), label: m.label };
      case 'summon': return { icon: '✦', cls: 'summon', text: 'CALL', label: m.label };
      case 'curse': return { icon: '☾', cls: 'curse', text: 'CURSE', label: m.label };
      default: return { icon: '?', text: '', cls: '', label: m.label || '' };
    }
  }

  function executeIntent(run, combat, enemy) {
    var m = enemy.intent;
    if (!m || enemy.dead || combat.result) return;
    log(combat, enemy.name + ': ' + m.label + '.');
    var i;
    if (m.kind === 'attack') {
      var hits = m.hits || 1;
      for (i = 0; i < hits; i++) {
        if (combat.result) break;
        damagePlayer(run, combat, m.n, enemy);
        if (combat.powers.thorns > 0 && !enemy.dead) {
          damageEnemy(run, combat, enemy, combat.powers.thorns, 'thorns');
        }
      }
    } else if (m.kind === 'defend') {
      enemy.block += m.n;
      floater(combat, 'enemy', combat.enemies.indexOf(enemy),
        '+' + m.n + ' Block', 'block');
      CH.audio.play('block');
    } else if (m.kind === 'buff') {
      enemy.strength += m.n;
      floater(combat, 'enemy', combat.enemies.indexOf(enemy),
        '+' + m.n + ' STR', 'buff');
    } else if (m.kind === 'debuff') {
      combat.pStatus[m.status] += m.n;
      floater(combat, 'player', 0,
        m.status.toUpperCase() + ' ' + m.n, 'debuff');
    } else if (m.kind === 'summon') {
      if (livingEnemies(combat).length < 3) {
        var summoned = makeEnemy(run, m.species);
        rollIntent(run, combat, summoned);
        combat.enemies.push(summoned);
        log(combat, 'A ' + summoned.name + ' answers the bell.');
        CH.audio.play('bell');
      }
    } else if (m.kind === 'curse') {
      combat.discardPile.push(CH.cards.makeInstance('curseSodden'));
      floater(combat, 'player', 0, 'Cursed!', 'debuff');
      log(combat, 'A Sodden Psalm slips into your discard pile.');
    }
    // The Bellkeeper changes key at half health.
    if (enemy.boss && !enemy.phase2 && enemy.hp <= enemy.maxHp / 2) {
      enemy.phase2 = true;
      enemy.strength += 3;
      log(combat, 'The Bellkeeper cracks — and rings louder. +3 Strength.');
      floater(combat, 'enemy', combat.enemies.indexOf(enemy),
        'CRACKED!', 'big');
      CH.audio.play('bell');
    }
  }

  function tickBurn(run, combat, enemy) {
    if (enemy.dead || enemy.status.burn <= 0) return;
    var amount = enemy.status.burn;
    enemy.status.burn = Math.max(0, enemy.status.burn - 1);
    log(combat, enemy.name + ' burns for ' + amount + '.');
    CH.audio.play('burn');
    // Burn ignores Block: it is already inside the shell.
    enemy.hp -= amount;
    run.stats.damageDealt += amount;
    floater(combat, 'enemy', combat.enemies.indexOf(enemy),
      '-' + amount + ' burn', 'burn');
    if (enemy.hp <= 0) killEnemy(run, combat, enemy);
  }

  function decayStatuses(combat) {
    ['vuln', 'weak', 'frail'].forEach(function (k) {
      if (combat.pStatus[k] > 0) combat.pStatus[k] -= 1;
      combat.enemies.forEach(function (e) {
        if (e.status[k] > 0) e.status[k] -= 1;
      });
    });
  }

  // End the player's turn: discard (Retain cards stay), burn ticks,
  // enemies execute their telegraphed intents, then a fresh turn begins.
  function endTurn(run, combat) {
    if (combat.result) return;
    var kept = [];
    combat.hand.forEach(function (inst) {
      if (CH.cards.resolve(inst).retain) kept.push(inst);
      else combat.discardPile.push(inst);
    });
    combat.hand = kept;
    CH.audio.play('turn');
    log(combat, '— The tower answers —');
    combat.enemies.slice().forEach(function (enemy) {
      if (combat.result) return;
      enemy.block = 0; // enemy block expires as its turn begins
      tickBurn(run, combat, enemy);
      if (!enemy.dead) executeIntent(run, combat, enemy);
    });
    decayStatuses(combat);
    checkResult(run, combat);
    if (combat.result) return;
    combat.enemies.forEach(function (e) {
      if (!e.dead) rollIntent(run, combat, e);
    });
    startPlayerTurn(run, combat, false);
  }

  function usePotion(run, combat, slot) {
    var id = run.potions[slot];
    if (!id || !combat || combat.result) return { ok: false };
    var vial = CH.state.hasRelic(run, 'cinderVial');
    run.potions[slot] = null;
    var def = CH.relics.POTIONS[id];
    log(combat, 'You drink the ' + def.name + '.');
    if (id === 'emberDraught') {
      var healAmt = vial ? 30 : 20;
      CH.state.heal(run, healAmt);
      floater(combat, 'player', 0, '+' + healAmt + ' HP', 'heal');
      CH.audio.play('heal');
    } else if (id === 'tideTonic') {
      gainBlock(run, combat, 12);
    } else if (id === 'bellElixir') {
      combat.energy += vial ? 3 : 2;
      floater(combat, 'player', 0, 'Energy!', 'energy');
      CH.audio.play('bell');
    } else if (id === 'furnaceFlask') {
      livingEnemies(combat).forEach(function (e) {
        damageEnemy(run, combat, e, 12, 'potion');
      });
      CH.audio.play('burn');
    } else if (id === 'thornBrew') {
      combat.strength += 2;
      floater(combat, 'player', 0, '+2 STR', 'buff');
    }
    checkResult(run, combat);
    return { ok: true };
  }

  CH.combat = {
    startCombat: startCombat, playCard: playCard, endTurn: endTurn,
    usePotion: usePotion, intentInfo: intentInfo,
    livingEnemies: livingEnemies, drawCards: drawCards,
    damageEnemy: damageEnemy, log: log, floater: floater
  };
})();
