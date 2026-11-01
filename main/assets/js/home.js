/* home.js
   SPDX-License-Identifier: GPL-3.0-only
   Copyright (C) 2026 grayguava */

import { setTitle } from './util.js';


var nameTyped = false;

function typeName(el, target) {
  if (!el || !target) return;
  if (el._typeTimer) { clearTimeout(el._typeTimer); el._typeTimer = null; }

  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce || nameTyped) { el.textContent = target; return; }

  // reserve the final width on the heading so the centered line stays put
  var h1 = el.parentNode;
  var cur = el.nextElementSibling; // solid while typing, blink resumes after
  el.textContent = target;
  h1.style.width = h1.getBoundingClientRect().width + 'px';
  h1.style.textAlign = 'left';
  el.textContent = '';
  if (cur) cur.style.animation = 'none';

  var i = 0;
  function step() {
    el.textContent = target.slice(0, ++i);
    if (i < target.length) {
      el._typeTimer = setTimeout(step, 150);
    } else {
      el._typeTimer = null;
      h1.style.width = '';
      h1.style.textAlign = '';
      if (cur) cur.style.animation = '';
      nameTyped = true;
    }
  }
  el._typeTimer = setTimeout(step, 120);
}


function renderHomeDirs() {
  var el = document.getElementById('home-dirs');
  if (!el) return;
  var site = window.SITE || {};
  var counts = site.counts || {};
  var enabled = site.pages || [];
  el.innerHTML = enabled.map(function(p) {
    return '<a href="/' + p + '/">' +
      '<span class="dir-name">' + p + '/</span>' +
      '<span class="dir-count">(' + (counts[p] || 0) + ')</span>' +
    '</a>';
  }).join('');
}


function fillSocials(el) {
  if (!el || el.childElementCount) return;
  var socials = (window.PROFILE && PROFILE.socials) || [];
  socials.forEach(function(s) {
    if (!s.href) return;
    var a = document.createElement('a');
    a.href = s.href;
    a.setAttribute('aria-label', s.name || '');
    if (s.href.indexOf('mailto:') !== 0) {
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
    }
    a.innerHTML = s.svg || (s.name || '').toLowerCase();
    el.appendChild(a);
  });
}


export function initHome(query) {
  setTitle('');
  var profile = window.PROFILE;

  var el = document.getElementById('home-name');
  if (el) typeName(el, (profile && profile.name) || (window.SITE && window.SITE.name) || '');

  var subEl = document.getElementById('home-sub');
  if (subEl && profile) subEl.textContent = profile.sub;

  var bioEl = document.getElementById('home-bio');
  if (bioEl && profile) bioEl.textContent = profile.bio;

  renderHomeDirs();
  fillSocials(document.getElementById('home-socials'));
}
