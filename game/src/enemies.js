// enemies.js — the drowned things that haunt the tower of bells.
// Each species: hit points, a weighted intent pattern the combat engine
// rolls from, and an original inline-SVG silhouette drawn in code.
(function () {
  'use strict';
  var CH = window.CH = window.CH || {};

  // Move kinds: attack n, defend n (block), buff n (strength),
  // debuff (status on the warden), summon (species key), curse.
  var ENEMIES = {
    acolyte: {
      name: 'Drowned Acolyte', hp: [34, 42], scale: 1, hue: '#7fd4c9',
      moves: [
        { kind: 'attack', n: 7, w: 5, label: 'Lantern Swing' },
        { kind: 'defend', n: 8, w: 3, label: 'Soaked Robes' },
        { kind: 'debuff', status: 'weak', n: 1, w: 2, label: 'Muffled Hymn' }
      ]
    },
    moth: {
      name: 'Bell Moth', hp: [22, 28], scale: 0.82, hue: '#e8c97a',
      moves: [
        { kind: 'attack', n: 5, hits: 2, w: 5, label: 'Wingbeat' },
        { kind: 'buff', n: 2, w: 2, label: 'Dust of Hours' },
        { kind: 'attack', n: 9, w: 3, label: 'Proboscis' }
      ]
    },
    hound: {
      name: 'Silt Hound', hp: [40, 48], scale: 1.02, hue: '#9db38a',
      moves: [
        { kind: 'attack', n: 10, w: 6, label: 'Maul' },
        { kind: 'attack', n: 6, hits: 2, w: 3, label: 'Snap Snap' },
        { kind: 'buff', n: 3, w: 1, label: 'Shake Off Silt' }
      ]
    },
    eel: {
      name: 'Lantern Eel', hp: [36, 44], scale: 1, hue: '#6fd3e7',
      moves: [
        { kind: 'attack', n: 8, w: 5, label: 'Arc Bite' },
        { kind: 'debuff', status: 'frail', n: 1, w: 3, label: 'Cold Current' },
        { kind: 'defend', n: 10, w: 2, label: 'Coil' }
      ]
    },
    husk: {
      name: 'Choir Husk', hp: [48, 58], scale: 1.08, hue: '#c9a7d8',
      moves: [
        { kind: 'attack', n: 9, w: 4, label: 'Dissonance' },
        { kind: 'curse', w: 2, label: 'Sodden Psalm' },
        { kind: 'buff', n: 2, w: 2, label: 'Swell' },
        { kind: 'defend', n: 12, w: 2, label: 'Held Note' }
      ]
    },
    revenant: {
      name: 'Tide Revenant', hp: [54, 64], scale: 1.1, hue: '#5fb8d6',
      moves: [
        { kind: 'attack', n: 13, w: 5, label: 'Drowning Grasp' },
        { kind: 'debuff', status: 'vuln', n: 1, w: 3, label: 'Cold Hands' },
        { kind: 'defend', n: 14, w: 2, label: 'Undertow Veil' }
      ]
    },
    gull: {
      name: 'Gull Revenant', hp: [28, 34], scale: 0.9, hue: '#e6e2d4',
      moves: [
        { kind: 'attack', n: 6, hits: 2, w: 5, label: 'Beak Beak' },
        { kind: 'attack', n: 11, w: 3, label: 'Screaming Dive' },
        { kind: 'buff', n: 2, w: 2, label: 'Ride the Gale' }
      ]
    },
    crab: {
      name: 'Furnace Crab', hp: [118, 132], scale: 1.35, hue: '#ff9a52',
      elite: true,
      moves: [
        { kind: 'attack', n: 14, w: 5, label: 'Cinder Claw' },
        { kind: 'defend', n: 18, w: 3, label: 'Iron Shell' },
        { kind: 'attack', n: 8, hits: 3, w: 3, label: 'Ember Spray' },
        { kind: 'buff', n: 3, w: 1, label: 'Stoke' }
      ]
    },
    ninthBell: {
      name: 'The Ninth Bell', hp: [104, 116], scale: 1.3, hue: '#e8c97a',
      elite: true,
      moves: [
        { kind: 'attack', n: 16, w: 4, label: 'Toll of Hours' },
        { kind: 'summon', species: 'moth', w: 2, label: 'Wake the Moths' },
        { kind: 'debuff', status: 'weak', n: 2, w: 2, label: 'Muffled Peal' },
        { kind: 'defend', n: 16, w: 2, label: 'Bronze Skin' }
      ]
    },
    bellkeeper: {
      name: 'The Bellkeeper', hp: [210, 210], scale: 1.75, hue: '#f0b45a',
      boss: true,
      moves: [
        { kind: 'attack', n: 15, w: 5, label: 'Clapper Fist' },
        { kind: 'summon', species: 'moth', w: 2, label: 'Ring Them In' },
        { kind: 'debuff', status: 'vuln', n: 2, w: 2, label: 'Name the Drowned' },
        { kind: 'attack', n: 9, hits: 3, w: 3, label: 'Triple Toll' },
        { kind: 'defend', n: 20, w: 2, label: 'Bell Mantle' }
      ]
    }
  };

  // Encounter tables by depth: early floors are gentle, then they bite.
  function encounterFor(rng, floor, kind) {
    if (kind === 'boss') return ['bellkeeper'];
    if (kind === 'elite') return [rng.pick(['crab', 'ninthBell'])];
    var early = [['acolyte'], ['moth', 'moth'], ['hound'], ['eel'], ['gull', 'acolyte']];
    var mid = [['husk'], ['hound', 'moth'], ['revenant'], ['eel', 'gull'],
      ['acolyte', 'acolyte'], ['husk', 'moth']];
    var late = [['revenant', 'eel'], ['husk', 'hound'], ['gull', 'gull', 'moth'],
      ['revenant', 'acolyte'], ['husk', 'husk']];
    var table = floor <= 3 ? early : floor <= 9 ? mid : late;
    return rng.pick(table).slice();
  }

  // ---- Original SVG silhouettes -------------------------------------
  // Flat shapes, one accent glow each. viewBox is always 0 0 200 200 and
  // the creature stands on y=188 so HP bars line up across species.
  function svgWrap(inner, label) {
    return '<svg viewBox="0 0 200 200" role="img" aria-label="' + label +
      '">' + inner + '</svg>';
  }

  var ART = {
    acolyte: function () {
      return '<ellipse cx="100" cy="190" rx="52" ry="8" fill="#000" opacity=".35"/>' +
      '<path d="M100 22 C70 40 62 78 58 118 L50 188 L150 188 L142 118 C138 78 130 40 100 22Z" fill="#2e5f63"/>' +
      '<path d="M100 22 C78 38 70 70 68 104 L132 104 C130 70 122 38 100 22Z" fill="#3d7a7d"/>' +
      '<ellipse cx="100" cy="62" rx="21" ry="25" fill="#12262b"/>' +
      '<circle cx="92" cy="60" r="3.4" fill="#aef2e4"/><circle cx="108" cy="60" r="3.4" fill="#aef2e4"/>' +
      '<path d="M58 118 Q100 136 142 118 L146 150 Q100 168 54 150Z" fill="#26504f"/>' +
      '<rect x="140" y="104" width="26" height="34" rx="5" fill="#17333a" stroke="#c9a24d" stroke-width="3"/>' +
      '<circle cx="153" cy="121" r="8" fill="#ffb35c"/><circle cx="153" cy="121" r="15" fill="#ffb35c" opacity=".25"/>' +
      '<path d="M132 112 L140 118" stroke="#d8c9a3" stroke-width="7" stroke-linecap="round"/>' +
      '<path d="M70 188 Q76 168 72 150 M100 188 Q104 166 100 148 M130 188 Q126 168 130 150" stroke="#17333a" stroke-width="4" fill="none"/>';
    },
    moth: function () {
      return '<ellipse cx="100" cy="190" rx="44" ry="7" fill="#000" opacity=".3"/>' +
      '<path d="M96 92 C50 40 14 44 16 82 C18 116 58 122 94 112Z" fill="#d9b96a"/>' +
      '<path d="M104 92 C150 40 186 44 184 82 C182 116 142 122 106 112Z" fill="#e8c97a"/>' +
      '<path d="M94 118 C58 116 34 138 46 158 C56 174 86 158 96 134Z" fill="#b8934a"/>' +
      '<path d="M106 118 C142 116 166 138 154 158 C144 174 114 158 104 134Z" fill="#c9a24d"/>' +
      '<circle cx="52" cy="82" r="13" fill="#3a2c14"/><circle cx="52" cy="82" r="6" fill="#ffb35c"/>' +
      '<circle cx="148" cy="82" r="13" fill="#3a2c14"/><circle cx="148" cy="82" r="6" fill="#ffb35c"/>' +
      '<ellipse cx="100" cy="118" rx="17" ry="42" fill="#5a4520"/>' +
      '<path d="M88 96 Q100 104 112 96 M86 118 Q100 126 114 118 M88 140 Q100 148 112 140" stroke="#e8c97a" stroke-width="4" fill="none"/>' +
      '<circle cx="100" cy="72" r="15" fill="#6e5626"/>' +
      '<circle cx="94" cy="70" r="3.6" fill="#ffe9b0"/><circle cx="106" cy="70" r="3.6" fill="#ffe9b0"/>' +
      '<path d="M92 60 Q74 34 56 30 M108 60 Q126 34 144 30" stroke="#e8c97a" stroke-width="4" fill="none" stroke-linecap="round"/>';
    },
    hound: function () {
      return '<ellipse cx="100" cy="190" rx="66" ry="8" fill="#000" opacity=".35"/>' +
      '<path d="M34 128 Q20 96 44 88 Q36 116 52 130Z" fill="#5d6b4a"/>' +
      '<path d="M44 118 C60 92 118 86 142 104 L156 128 C130 148 66 150 46 136Z" fill="#71805a"/>' +
      '<path d="M52 132 L46 186 L62 186 L68 140 M126 138 L124 186 L140 186 L144 132" fill="#5d6b4a"/>' +
      '<path d="M138 104 L172 88 L188 104 L170 126 L146 130Z" fill="#7f8f66"/>' +
      '<path d="M168 104 L196 112 L172 124Z" fill="#93a578"/>' +
      '<path d="M146 92 L138 62 L162 80Z" fill="#5d6b4a"/>' +
      '<circle cx="164" cy="102" r="4" fill="#ffe9b0"/>' +
      '<path d="M176 116 l4 8 M186 114 l3 7" stroke="#f2ead2" stroke-width="3"/>' +
      '<path d="M60 108 Q90 96 124 104 M58 124 Q92 114 128 120" stroke="#46523a" stroke-width="5" fill="none"/>' +
      '<path d="M84 92 q4 -14 12 -18 M104 90 q6 -12 14 -15" stroke="#9db38a" stroke-width="5" fill="none" stroke-linecap="round"/>';
    },
    eel: function () {
      return '<ellipse cx="100" cy="190" rx="56" ry="8" fill="#000" opacity=".3"/>' +
      '<path d="M52 188 C40 140 84 132 92 104 C100 76 66 66 78 38 C86 20 112 16 126 30" fill="none" stroke="#2b7d94" stroke-width="30" stroke-linecap="round"/>' +
      '<path d="M52 188 C40 140 84 132 92 104 C100 76 66 66 78 38" fill="none" stroke="#3fa8c4" stroke-width="16" stroke-linecap="round"/>' +
      '<ellipse cx="128" cy="34" rx="24" ry="17" fill="#3fa8c4" transform="rotate(18 128 34)"/>' +
      '<path d="M146 40 L168 48 L146 56Z" fill="#2b7d94"/>' +
      '<circle cx="132" cy="30" r="4.4" fill="#eaffff"/>' +
      '<path d="M150 50 l3 7 M158 50 l3 6" stroke="#eaffff" stroke-width="2.6"/>' +
      '<path d="M104 22 Q118 2 138 4" stroke="#6fd3e7" stroke-width="4" fill="none"/>' +
      '<circle cx="140" cy="6" r="8" fill="#bdf3ff"/><circle cx="140" cy="6" r="16" fill="#6fd3e7" opacity=".3"/>' +
      '<circle cx="70" cy="150" r="4" fill="#bdf3ff" opacity=".8"/><circle cx="88" cy="112" r="3.4" fill="#bdf3ff" opacity=".8"/>' +
      '<circle cx="72" cy="76" r="3" fill="#bdf3ff" opacity=".8"/>';
    },
    husk: function () {
      return '<ellipse cx="100" cy="190" rx="50" ry="8" fill="#000" opacity=".35"/>' +
      '<path d="M100 18 C66 34 58 84 56 188 L144 188 C142 84 134 34 100 18Z" fill="#4a3a5e"/>' +
      '<path d="M100 18 C78 32 72 66 72 100 L128 100 C128 66 122 32 100 18Z" fill="#5e4a78"/>' +
      '<ellipse cx="100" cy="56" rx="17" ry="24" fill="#1c1428"/>' +
      '<ellipse cx="100" cy="64" rx="7" ry="11" fill="#c9a7d8"/>' +
      '<ellipse cx="76" cy="122" rx="9" ry="14" fill="#1c1428"/><ellipse cx="124" cy="122" rx="9" ry="14" fill="#1c1428"/>' +
      '<ellipse cx="100" cy="152" rx="10" ry="15" fill="#1c1428"/>' +
      '<path d="M70 122 h12 M118 122 h12 M94 152 h12" stroke="#c9a7d8" stroke-width="3"/>' +
      '<path d="M56 120 Q30 132 26 160 M144 120 Q170 132 174 160" stroke="#4a3a5e" stroke-width="13" fill="none" stroke-linecap="round"/>' +
      '<circle cx="26" cy="164" r="7" fill="#d8c9e8"/><circle cx="174" cy="164" r="7" fill="#d8c9e8"/>';
    },
    revenant: function () {
      return '<ellipse cx="100" cy="190" rx="48" ry="8" fill="#000" opacity=".3"/>' +
      '<path d="M100 16 C68 30 60 74 62 118 L54 176 L74 158 L88 182 L100 160 L114 184 L128 158 L146 178 L138 118 C140 74 132 30 100 16Z" fill="#2f6d8a" opacity=".92"/>' +
      '<path d="M100 16 C80 28 74 58 76 88 L124 88 C126 58 120 28 100 16Z" fill="#4795b5"/>' +
      '<ellipse cx="100" cy="52" rx="18" ry="23" fill="#d9f2f7"/>' +
      '<circle cx="93" cy="50" r="3.6" fill="#12303e"/><circle cx="107" cy="50" r="3.6" fill="#12303e"/>' +
      '<ellipse cx="100" cy="66" rx="5" ry="8" fill="#12303e"/>' +
      '<path d="M64 108 Q34 118 28 148 M136 108 Q166 118 172 148" stroke="#2f6d8a" stroke-width="12" fill="none" stroke-linecap="round"/>' +
      '<path d="M28 148 l-6 16 M36 150 l0 16 M172 148 l6 16 M164 150 l0 16" stroke="#d9f2f7" stroke-width="4" stroke-linecap="round"/>' +
      '<path d="M78 118 q22 12 44 0 M76 140 q24 12 48 0" stroke="#bdf3ff" stroke-width="4" fill="none" opacity=".7"/>';
    },
    gull: function () {
      return '<ellipse cx="100" cy="190" rx="46" ry="7" fill="#000" opacity=".3"/>' +
      '<path d="M92 96 C52 58 22 58 14 84 C40 104 72 112 94 112Z" fill="#cfd6d2"/>' +
      '<path d="M108 96 C148 58 178 58 186 84 C160 104 128 112 106 112Z" fill="#e6e2d4"/>' +
      '<ellipse cx="100" cy="126" rx="30" ry="44" fill="#eef0e6"/>' +
      '<path d="M78 140 q22 16 44 0 l-6 34 q-16 10 -32 0Z" fill="#b9c4c0"/>' +
      '<circle cx="100" cy="74" r="21" fill="#f4f2e8"/>' +
      '<path d="M112 78 L152 88 L112 96Z" fill="#e8a13c"/>' +
      '<circle cx="104" cy="70" r="4" fill="#8a1f1f"/>' +
      '<path d="M84 58 q16 -12 32 0" stroke="#9fb3ad" stroke-width="5" fill="none"/>' +
      '<path d="M90 168 l-4 18 M110 168 l4 18" stroke="#e8a13c" stroke-width="4"/>';
    }
  };

  ART.crab = function () {
    return '<ellipse cx="100" cy="190" rx="78" ry="9" fill="#000" opacity=".4"/>' +
    '<path d="M38 150 l-24 30 M52 160 l-14 26 M162 150 l24 30 M148 160 l14 26" stroke="#8a3b1e" stroke-width="9" stroke-linecap="round"/>' +
    '<ellipse cx="100" cy="128" rx="66" ry="46" fill="#b84a24"/>' +
    '<path d="M40 118 Q100 78 160 118 Q100 100 40 118Z" fill="#d96a35"/>' +
    '<path d="M58 104 q42 -26 84 0 M52 132 q48 -22 96 0" stroke="#7c2d12" stroke-width="5" fill="none"/>' +
    '<circle cx="72" cy="120" r="7" fill="#ffb35c"/><circle cx="100" cy="108" r="9" fill="#ffcf87"/>' +
    '<circle cx="128" cy="120" r="7" fill="#ffb35c"/>' +
    '<path d="M44 108 C14 96 6 62 30 48 C52 36 66 66 58 92Z" fill="#c9542a"/>' +
    '<path d="M30 48 L58 74 L34 84Z" fill="#e8c9a3"/>' +
    '<path d="M156 108 C186 96 194 62 170 48 C148 36 134 66 142 92Z" fill="#c9542a"/>' +
    '<path d="M170 48 L142 74 L166 84Z" fill="#e8c9a3"/>' +
    '<path d="M84 92 l-4 -26 M116 92 l4 -26" stroke="#8a3b1e" stroke-width="6"/>' +
    '<circle cx="79" cy="62" r="8" fill="#2a1408"/><circle cx="121" cy="62" r="8" fill="#2a1408"/>' +
    '<circle cx="79" cy="62" r="3.4" fill="#ffcf87"/><circle cx="121" cy="62" r="3.4" fill="#ffcf87"/>' +
    '<path d="M78 150 q22 12 44 0" stroke="#5e2008" stroke-width="6" fill="none"/>';
  };

  function bellBody(cx, top, w, h, tone, dark) {
    var l = cx - w / 2, r = cx + w / 2, b = top + h;
    return '<path d="M' + cx + ' ' + top + ' C' + (l + 8) + ' ' + (top + 14) +
      ' ' + l + ' ' + (top + h * 0.55) + ' ' + (l - 8) + ' ' + b +
      ' L' + (r + 8) + ' ' + b + ' C' + r + ' ' + (top + h * 0.55) +
      ' ' + (r - 8) + ' ' + (top + 14) + ' ' + cx + ' ' + top + 'Z" fill="' + tone + '"/>' +
      '<rect x="' + (l - 12) + '" y="' + b + '" width="' + (w + 24) +
      '" height="13" rx="6" fill="' + dark + '"/>' +
      '<path d="M' + (l + 14) + ' ' + (top + h * 0.62) + ' Q' + cx + ' ' +
      (top + h * 0.74) + ' ' + (r - 14) + ' ' + (top + h * 0.62) +
      '" stroke="' + dark + '" stroke-width="5" fill="none"/>';
  }

  ART.ninthBell = function () {
    return '<ellipse cx="100" cy="192" rx="62" ry="8" fill="#000" opacity=".4"/>' +
    '<path d="M100 6 v22" stroke="#8a6a2a" stroke-width="8"/>' +
    bellBody(100, 28, 104, 118, '#c9a24d', '#8a6a2a') +
    '<circle cx="82" cy="96" r="6" fill="#2a1e08"/><circle cx="118" cy="96" r="6" fill="#2a1e08"/>' +
    '<circle cx="82" cy="96" r="2.4" fill="#ffe9b0"/><circle cx="118" cy="96" r="2.4" fill="#ffe9b0"/>' +
    '<path d="M84 124 q16 10 32 0" stroke="#5e4712" stroke-width="5" fill="none"/>' +
    '<circle cx="100" cy="172" r="15" fill="#6e5626"/>' +
    '<path d="M52 92 Q24 108 20 140 M148 92 Q176 108 180 140" stroke="#a8832f" stroke-width="11" fill="none" stroke-linecap="round"/>';
  };

  ART.bellkeeper = function () {
    return '<ellipse cx="100" cy="194" rx="76" ry="9" fill="#000" opacity=".45"/>' +
    '<path d="M38 118 C18 140 14 168 24 190 L44 190 C38 162 44 140 56 126Z" fill="#3d2c10"/>' +
    '<path d="M162 118 C182 140 186 168 176 190 L156 190 C162 162 156 140 144 126Z" fill="#3d2c10"/>' +
    '<path d="M100 2 v20" stroke="#8a6a2a" stroke-width="9"/>' +
    bellBody(100, 22, 128, 138, '#d9ae55', '#8a6a2a') +
    '<path d="M52 66 Q100 44 148 66" stroke="#8a6a2a" stroke-width="6" fill="none"/>' +
    '<circle cx="78" cy="104" r="8" fill="#241806"/><circle cx="122" cy="104" r="8" fill="#241806"/>' +
    '<circle cx="78" cy="104" r="3.4" fill="#ffcf87"/><circle cx="122" cy="104" r="3.4" fill="#ffcf87"/>' +
    '<path d="M74 136 q26 16 52 0 l-8 14 h-36Z" fill="#241806"/>' +
    '<path d="M84 140 l4 10 M100 144 l0 10 M116 140 l-4 10" stroke="#e8dcc0" stroke-width="3.4"/>' +
    '<circle cx="100" cy="182" r="16" fill="#6e5626"/>' +
    '<path d="M30 190 l-8 6 M170 190 l8 6" stroke="#d8c9a3" stroke-width="6" stroke-linecap="round"/>';
  };

  function enemyArt(key) {
    var def = ENEMIES[key];
    return svgWrap(ART[key] ? ART[key]() : ART.acolyte(), def ? def.name : key);
  }

  // The Ashwarden: hooded, lantern in one hand, cinder-heart glowing.
  function wardenArt() {
    var inner =
      '<ellipse cx="100" cy="190" rx="50" ry="8" fill="#000" opacity=".4"/>' +
      '<path d="M100 14 C68 30 60 76 56 124 L48 188 L152 188 L144 124 C140 76 132 30 100 14Z" fill="#274b57"/>' +
      '<path d="M100 14 C80 28 74 58 76 92 L124 92 C126 58 120 28 100 14Z" fill="#35616e"/>' +
      '<ellipse cx="100" cy="54" rx="19" ry="23" fill="#e8c9a3"/>' +
      '<path d="M81 48 Q100 26 119 48 Q112 34 100 34 Q88 34 81 48Z" fill="#1d3944"/>' +
      '<circle cx="93" cy="54" r="3" fill="#24303a"/><circle cx="107" cy="54" r="3" fill="#24303a"/>' +
      '<path d="M94 68 q6 4 12 0" stroke="#8a5a3a" stroke-width="3" fill="none"/>' +
      '<path d="M62 108 Q100 124 138 108 L142 138 Q100 154 58 138Z" fill="#c9542a"/>' +
      '<circle cx="100" cy="118" r="11" fill="#ffb35c"/>' +
      '<circle cx="100" cy="118" r="20" fill="#ffb35c" opacity=".28"/>' +
      '<path d="M100 106 q7 10 0 20 q-7 -10 0 -20Z" fill="#fff0c9"/>' +
      '<path d="M140 112 L162 128" stroke="#e8c9a3" stroke-width="8" stroke-linecap="round"/>' +
      '<rect x="156" y="126" width="28" height="36" rx="6" fill="#17333a" stroke="#c9a24d" stroke-width="3"/>' +
      '<circle cx="170" cy="144" r="9" fill="#ffcf87"/><circle cx="170" cy="144" r="17" fill="#ffb35c" opacity=".3"/>' +
      '<path d="M60 116 L40 146" stroke="#274b57" stroke-width="13" stroke-linecap="round"/>' +
      '<path d="M72 188 Q78 166 74 148 M128 188 Q122 166 126 148" stroke="#17333a" stroke-width="4" fill="none"/>';
    return svgWrap(inner, 'The Ashwarden');
  }

  CH.enemies = {
    ENEMIES: ENEMIES, encounterFor: encounterFor,
    enemyArt: enemyArt, wardenArt: wardenArt
  };
})();
