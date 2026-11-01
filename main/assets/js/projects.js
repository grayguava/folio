/* projects.js
   SPDX-License-Identifier: GPL-3.0-only
   Copyright (C) 2026 grayguava */

import { setTitle } from './util.js';
import { rowsHTML } from './rows.js';


export function initProjects(query) {
  setTitle('projects/');

  var list = document.getElementById('projects-list');
  if (!list) return;
  list.innerHTML = rowsHTML((window.PROJECTS || []), false);
}
