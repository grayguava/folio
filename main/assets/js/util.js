/* util.js
   SPDX-License-Identifier: GPL-3.0-only
   Copyright (C) 2026 grayguava */

export function escHtml(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}


export function setTitle(pageTitle) {
  var name = (window.SITE && window.SITE.name) || (window.PROFILE && PROFILE.name) || 'Site Name';
  document.title = pageTitle ? pageTitle + ' · ' + name : name;
}
