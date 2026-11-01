/* fs-safe.js
   SPDX-License-Identifier: GPL-3.0-only
   Copyright (C) 2026 grayguava */

// Windows antivirus/indexers can briefly lock a freshly written file.
// Retry only the transient errors so a scan doesn't abort the build.

const fs = require('fs');
const RETRY = new Set(['UNKNOWN', 'EBUSY', 'EPERM', 'EACCES']);

function sleep(ms) {
  Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
}

function writeFileSync(file, data) {
  for (let attempt = 0; ; attempt++) {
    try {
      return fs.writeFileSync(file, data);
    } catch (err) {
      if (attempt >= 5 || !RETRY.has(err.code)) throw err;
      sleep(100 * (attempt + 1));
    }
  }
}

module.exports = { writeFileSync };
