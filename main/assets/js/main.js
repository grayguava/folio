/* main.js
   SPDX-License-Identifier: GPL-3.0-only
   Copyright (C) 2026 grayguava */

// Source entry for opening the site directly. The build generates its own
// entry with only the pages enabled in config.json.

import { initHome } from './home.js';
import { initBlog } from './blog.js';
import { initProjects } from './projects.js';
import { initSkills } from './skills.js';
import { initWork } from './work.js';
import { initPost } from './post.js';
import { startApp } from './app.js';

// source files opened directly have no build-injected window.SITE
if (!window.SITE) {
  window.SITE = {
    pages: ['blog', 'projects', 'skills', 'work'],
    counts: {
      blog: (window.POSTS || []).length,
      projects: (window.PROJECTS || []).length,
      skills: (window.SKILLS || []).length,
      work: (window.WORK || []).length,
    },
  };
}

startApp({
  home: initHome,
  blog: initBlog,
  projects: initProjects,
  skills: initSkills,
  work: initWork,
  post: initPost,
});
