// relics.js — relics, potions and the written events of the tower.
// Effects are wired by id in combat.js / state.js; this file is the data
// and the words the player reads.
(function () {
  'use strict';
  var CH = window.CH = window.CH || {};

  var RELICS = {
    emberHeart: { name: 'Ember Heart', icon: '♥', color: '#ff8a4d',
      text: 'Gain 1 Energy on the first turn of each combat.' },
    tideCharm: { name: 'Tide Charm', icon: '≋', color: '#6fd3e7',
      text: 'Start each combat with 8 Block.' },
    mothWing: { name: 'Moth Wing', icon: '✦', color: '#e8c97a',
      text: 'Draw 2 extra cards on the first turn of each combat.' },
    bellClapper: { name: 'Bell Clapper', icon: '♩', color: '#f0b45a',
      text: 'Every 3rd turn, gain 1 Energy.' },
    thornCrown: { name: 'Thorn Crown', icon: '♛', color: '#9db38a',
      text: 'Start each combat with 3 Thorns.' },
    siltBoots: { name: 'Silt Boots', icon: '➤', color: '#b8a888',
      text: 'Heal 3 HP after each battle; 12 after an elite.' },
    brassKey: { name: 'Brass Key', icon: '⚿', color: '#e8c97a',
      text: 'Gain 25% more gold from battles.' },
    gullFeather: { name: 'Gull Feather', icon: '❧', color: '#e6e2d4',
      text: 'Shop prices are 20% lower.' },
    furnaceCore: { name: 'Furnace Core', icon: '♨', color: '#ff9a52',
      text: 'Burn you apply is increased by 1.' },
    widowBell: { name: "Widow's Bell", icon: '♬', color: '#c9a7d8',
      text: 'Enemies start combat with 1 Vulnerable.' },
    anchorChain: { name: 'Anchor Chain', icon: '⚓', color: '#8fb8c9',
      text: 'Half your Block carries over between turns.' },
    choirMask: { name: 'Choir Mask', icon: '☾', color: '#c9a7d8',
      text: 'Whenever you play a Power, draw 1 card.' },
    cinderVial: { name: 'Cinder Vial', icon: '⚗', color: '#ffb35c',
      text: 'Potions are stronger: healing +50%, energy +1.' },
    drownedLedger: { name: 'Drowned Ledger', icon: '☰', color: '#7fd4c9',
      text: 'Start each combat with 1 Strength.' }
  };

  var POTIONS = {
    emberDraught: { name: 'Ember Draught', icon: '♥', color: '#ff8a4d',
      text: 'Heal 20 HP.' },
    tideTonic: { name: 'Tide Tonic', icon: '≋', color: '#6fd3e7',
      text: 'Gain 12 Block.' },
    bellElixir: { name: 'Bell Elixir', icon: '♩', color: '#f0b45a',
      text: 'Gain 2 Energy.' },
    furnaceFlask: { name: 'Furnace Flask', icon: '♨', color: '#ff9a52',
      text: 'Deal 12 damage to ALL enemies.' },
    thornBrew: { name: 'Thorn Brew', icon: '♛', color: '#9db38a',
      text: 'Gain 2 Strength.' }
  };

  // Events: prose plus 2-3 choices. Choice fx keys are applied by main.js:
  // hp, maxHp, gold, healPct, card (rarity), relic, curse, upgrade, remove.
  var EVENTS = [
    {
      id: 'drownedChapel', title: 'The Drowned Chapel',
      body: 'Pews stand in black water. Something small and brass glints ' +
        'on the altar, and the hymn books are still open, pages swelling.',
      choices: [
        { label: 'Wade to the altar', desc: 'Lose 8 HP. Gain a relic.',
          fx: { hp: -8, relic: 1 } },
        { label: 'Sing the last verse', desc: 'Heal 25% of max HP.',
          fx: { healPct: 25 } },
        { label: 'Leave quietly', desc: 'Nothing happens.', fx: {} }
      ]
    },
    {
      id: 'bellFoundry', title: 'The Bell Foundry',
      body: 'A half-cast bell cools in its pit, still ticking as it ' +
        'contracts. The founder is long gone; her tools are not.',
      choices: [
        { label: 'Reforge a card', desc: 'Upgrade a random card.',
          fx: { upgrade: 1 } },
        { label: 'Melt the scrap', desc: 'Gain 60 gold.',
          fx: { gold: 60 } },
        { label: 'Strike the bell', desc: 'Lose 6 HP. Gain a rare card.',
          fx: { hp: -6, card: 'rare' } }
      ]
    },
    {
      id: 'gullMarket', title: 'The Gull Market',
      body: 'Gulls have built a market of stolen bright things on a ' +
        'rooftop. They accept gold. They also accept fingers.',
      choices: [
        { label: 'Buy a bright thing', desc: 'Pay 50 gold. Gain a relic.',
          fx: { gold: -50, relic: 1 }, needGold: 50 },
        { label: 'Trade a memory', desc: 'Remove a random card. Gain 40 gold.',
          fx: { remove: 1, gold: 40 } },
        { label: 'Shoo them', desc: 'Lose 4 HP. Gain 25 gold.',
          fx: { hp: -4, gold: 25 } }
      ]
    },
    {
      id: 'tidePool', title: 'The Tide Pool Shrine',
      body: 'A pool no bigger than a basin reflects a sky that is not ' +
        'this sky. Your cinder-heart leans toward it like a plant.',
      choices: [
        { label: 'Drink deep', desc: 'Gain 8 max HP. A curse joins your deck.',
          fx: { maxHp: 8, curse: 1 } },
        { label: 'Wash your hands', desc: 'Remove a random card.',
          fx: { remove: 1 } },
        { label: 'Rest a while', desc: 'Heal 15% of max HP.',
          fx: { healPct: 15 } }
      ]
    },
    {
      id: 'lanternRoom', title: 'The Lantern Room',
      body: 'Nine lanterns, eight lit. The ninth holds a card instead ' +
        'of a flame, and it is warm to the touch.',
      choices: [
        { label: 'Take the warm card', desc: 'Gain an uncommon card.',
          fx: { card: 'uncommon' } },
        { label: 'Light the ninth', desc: 'Lose 5 HP. Heal 12 HP.',
          fx: { hp: -5, heal: 12 } },
        { label: 'Take the oil', desc: 'Gain a potion.', fx: { potion: 1 } }
      ]
    },
    {
      id: 'choirLoft', title: 'The Choir Loft',
      body: 'Sheet music for a song with no rests. The choir husks ' +
        'below are listening. So, somehow, is the water.',
      choices: [
        { label: 'Conduct one bar', desc: 'Gain a rare card. A curse joins your deck.',
          fx: { card: 'rare', curse: 1 } },
        { label: 'Burn the score', desc: 'Gain 45 gold. Lose 4 HP.',
          fx: { gold: 45, hp: -4 } },
        { label: 'Hum along', desc: 'Upgrade a random card.',
          fx: { upgrade: 1 } }
      ]
    }
  ];

  CH.relics = { RELICS: RELICS, POTIONS: POTIONS, EVENTS: EVENTS };
})();
