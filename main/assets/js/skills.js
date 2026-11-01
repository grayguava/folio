/* skills.js
   SPDX-License-Identifier: GPL-3.0-only
   Copyright (C) 2026 grayguava */

import { escHtml, setTitle } from './util.js';


function skillsHTML(list) {
  var categories = [];
  var seen = {};
  list.forEach(function(s) {
    if (!seen[s.category]) {
      seen[s.category] = true;
      categories.push(s.category);
    }
  });

  return '<div class="skills">' + categories.map(function(cat) {
    var inner = list.filter(function(s) { return s.category === cat; }).map(function(s) {
      return s.href
        ? '<a href="' + escHtml(s.href) + '" target="_blank" rel="noopener noreferrer">' + escHtml(s.name) + '</a>'
        : escHtml(s.name);
    }).join(' \u00b7 ');
    return '<div class="skill-row">' +
      '<h2 class="skill-cat">' + escHtml(cat) + '</h2>' +
      '<p class="skill-items">' + inner + '</p>' +
    '</div>';
  }).join('') + '</div>';
}


export function initSkills(query) {
  setTitle('skills/');

  var list = document.getElementById('skills-list');
  if (!list) return;
  list.innerHTML = skillsHTML((window.SKILLS || []));
}
