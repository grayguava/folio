/* rows.js
   SPDX-License-Identifier: GPL-3.0-only
   Copyright (C) 2026 grayguava */

import { escHtml } from './util.js';


function rowHTML(p, showRole) {
  var meta = showRole ? (p.role || '') : ((p.tags || []).join(', '));
  var open = p.href
    ? '<a class="row" href="' + escHtml(p.href) + '" target="_blank" rel="noopener noreferrer">'
    : '<div class="row">';
  var close = p.href ? '</a>' : '</div>';
  return open +
    '<span class="row-name">' + escHtml(p.title) + '</span>' +
    '<span class="row-meta">' + escHtml(meta) + '</span>' +
    '<span class="row-desc">' + escHtml(p.description || '') + '</span>' +
    close;
}


export function rowsHTML(list, showRole) {
  return '<div class="rows">' + list.map(function(p) {
    return rowHTML(p, showRole);
  }).join('') + '</div>';
}
