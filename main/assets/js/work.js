/* work.js
   SPDX-License-Identifier: GPL-3.0-only
   Copyright (C) 2026 grayguava */

import { setTitle } from './util.js';
import { rowsHTML } from './rows.js';


export function initWork(query) {
  setTitle('work/');

  var list = document.getElementById('work-list');
  if (!list) return;
  list.innerHTML = rowsHTML((window.WORK || []), true);
}
