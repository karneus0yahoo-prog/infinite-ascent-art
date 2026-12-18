/*
 * Infinite Ascent - character portrait art module (no dependencies).
 *
 * Put this file and the art/ folder into the game, then either:
 *   1. Mark any element with data-portrait="hero" and the script fills it in:
 *        <div class="portrait" data-portrait="medic"></div>
 *   2. Or call the API from code:
 *        IA_ART.portraitUrl('boss-superspeed')      -> 'art/portraits/boss-superspeed.webp'
 *        IA_ART.portraitImg('hero')                 -> HTML string for an <img>
 *        IA_ART.portraitCard('client', {...})       -> HTML string for a poster-style card
 *        IA_ART.mountPortraits(root)                -> fills [data-portrait] under root
 *
 * Set window.IA_ART_BASE to the folder that holds the portraits (default 'art/').
 * Portraits are 512x688 WebP (3:4 portrait card, 18-27 KB each).
 */
(function (global) {
  'use strict';

  var PORTRAITS = {
    'hero': { name: 'The Regressor', role: 'hero', group: 'main', alt: 'The hero in a brown cyber hat with antenna and sensor lens, red scarf, skull ghost trail above him.' },
    'sister': { name: 'The Sister', role: 'camp', group: 'main', alt: "The hero's little sister with a red ribbon, camp tents and a campfire behind her." },
    'medic': { name: 'Medic', role: 'ally', group: 'allies', alt: 'Medic in a lavender head wrap and patched coat, red cross patch, holding a roll of gauze.' },
    'gunhand': { name: 'Gunhand', role: 'ally', group: 'allies', alt: 'Gunhand in an olive poncho with a scrap-metal rifle and a mechanical arm with a cyan light.' },
    'scout': { name: 'Scout', role: 'ally', group: 'allies', alt: 'Scout in an olive hood, round goggles pushed up, pale scarf, holding a spyglass.' },
    'bard': { name: 'Bard', role: 'ally', group: 'allies', alt: 'Bard with messy hair and a red feather, patched coat and red sash, holding a homemade lute.' },
    'boss-superspeed': { name: 'Superspeed', role: 'boss', group: 'bosses', alt: 'Flawless pale humanoid boss with a cream speed-arrow cheat mark and ghost trails behind it.' },
    'boss-defense-break': { name: 'Defense Break', role: 'boss', group: 'bosses', alt: 'Flawless pale humanoid boss with a red cracked-shield cheat mark, holding two halves of a shield above cracked ground.' },
    'boss-regeneration': { name: 'Regeneration', role: 'boss', group: 'bosses', alt: 'Flawless pale humanoid boss with a red spiral cheat mark, bandaged arm and a hand of stacked circles, under a pale halo.' },
    'beast-rust-hound': { name: 'Rust Hound', role: 'beast', group: 'beasts', alt: 'Cyberpunk desert coyote with rust and olive fur, a metal jaw plate and one glowing cyan eye.' },
    'beast-vulture': { name: 'Haze Vulture', role: 'beast', group: 'beasts', alt: 'Cyberpunk desert vulture with olive and lavender feathers, pink bald head and a glowing magenta eye.' }
  };

  var ALIASES = {
    regressor: 'hero', gunhand: 'gunhand', medic: 'medic', scout: 'scout', bard: 'bard', sister: 'sister',
    superspeed: 'boss-superspeed', 'defense-break': 'boss-defense-break', defensebreak: 'boss-defense-break',
    regeneration: 'boss-regeneration', hound: 'beast-rust-hound', vulture: 'beast-vulture'
  };

  function base() {
    var b = global.IA_ART_BASE || 'art/';
    return b.charAt(b.length - 1) === '/' ? b : b + '/';
  }

  function resolve(id) {
    if (!id) return null;
    var key = String(id).toLowerCase();
    key = ALIASES[key] || key;
    return PORTRAITS[key] ? key : null;
  }

  function url(id) {
    var key = resolve(id);
    return key ? base() + 'portraits/' + key + '.webp' : '';
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }

  function img(id, attrs) {
    var key = resolve(id);
    if (!key) return '';
    var a = attrs || '';
    if (a && a.charAt(0) !== ' ') a = ' ' + a;
    return '<img class="ia-portrait" src="' + esc(url(key)) + '" alt="' + esc(PORTRAITS[key].alt) +
      '" width="512" height="688" loading="lazy" decoding="async"' + a + '>';
  }

  function card(id, opts) {
    var key = resolve(id);
    if (!key) return '';
    var p = PORTRAITS[key];
    var o = opts || {};
    var title = o.title != null ? o.title : p.name;
    var sub = o.subtitle != null ? o.subtitle : '';
    return '<figure class="ia-portrait-card ia-card-' + esc(o.theme || p.group) + '" data-portrait-card="' + esc(key) + '">' +
      img(key) +
      '<figcaption><strong>' + esc(title) + '</strong>' +
      (sub ? '<span>' + esc(sub) + '</span>' : '') + '</figcaption></figure>';
  }

  function mountPortraits(root) {
    var scope = root || global.document;
    if (!scope || !scope.querySelectorAll) return;
    var slots = scope.querySelectorAll('[data-portrait]');
    for (var i = 0; i < slots.length; i++) {
      var el = slots[i];
      if (el.dataset.portraitDone === '1') continue;
      var key = resolve(el.getAttribute('data-portrait'));
      if (!key) continue;
      var existing = el.tagName === 'IMG' ? el : el.querySelector('img');
      if (existing) {
        existing.src = url(key);
        existing.alt = PORTRAITS[key].alt;
      } else {
        el.innerHTML = img(key);
      }
      el.dataset.portraitDone = '1';
    }
  }

  var api = {
    portraits: PORTRAITS, resolve: resolve, url: url, portraitUrl: url,
    img: img, portraitImg: img, card: card, portraitCard: card, mountPortraits: mountPortraits
  };

  global.IA_ART = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;

  if (global.document) {
    if (global.document.readyState === 'loading') {
      global.document.addEventListener('DOMContentLoaded', function () { mountPortraits(); });
    } else {
      mountPortraits();
    }
  }
})(typeof window !== 'undefined' ? window : this);
