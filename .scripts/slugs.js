/* slugs.js
   SPDX-License-Identifier: GPL-3.0-only
   Copyright (C) 2026 grayguava */

// slugs.js — single source of truth for slug data.
//
// Sources (INI, edited by hand):
//   slugs/meta/projects.ini   [title] role= description= href= tags=a|b
//   slugs/meta/work.ini       [title] role= description=
//   slugs/profile/skills.ini  [category] bare items or name=href
//   slugs/profile/about.ini   group-level kv: name= sub= bio=
//   slugs/profile/socials.ini [name] href= svg=
//
// meta/posts comes from post frontmatter (frontmatter.js).
//
// build.js inlines only the enabled page data into dist/index.html as a
// <script> that sets window.POSTS / PROJECTS / SKILLS / WORK / PROFILE — no
// slug file is emitted to dist/, nothing is fetched or parsed in the browser.
// validate.js reads all of it; prerender.js reads only enabled pages.

const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const main = path.join(root, 'main');

// every hand-edited slug source — buildData() reads these when their page is enabled
const SLUG_FILES = {
  projects: 'slugs/meta/projects.ini',
  skills: 'slugs/profile/skills.ini',
  work: 'slugs/meta/work.ini',
  about: 'slugs/profile/about.ini',
  socials: 'slugs/profile/socials.ini',
};

function parseIni(text) {
  const d = { sections: [], kv: {} };
  let current = null;
  for (const line of text.split('\n')) {
    const l = line.trim();
    if (!l || l.charAt(0) === ';') continue;
    if (l.charAt(0) === '[') {
      const close = l.indexOf(']');
      if (close === -1) continue;
      current = { section: l.slice(1, close).trim(), kv: {}, items: [] };
      d.sections.push(current);
    } else if (current) {
      const eq = l.indexOf('=');
      if (eq !== -1) current.kv[l.slice(0, eq).trim()] = l.slice(eq + 1).trim();
      else current.items.push(l);
    } else {
      const eq = l.indexOf('=');
      if (eq !== -1) d.kv[l.slice(0, eq).trim()] = l.slice(eq + 1).trim();
    }
  }
  return d;
}

function readIni(rel) {
  return parseIni(fs.readFileSync(path.join(main, rel), 'utf8').replace(/^\uFEFF/, ''));
}

// same shapes the runtime always consumed (POSTS/PROJECTS/SKILLS/WORK/PROFILE)
// pages narrows the data to enabled features; omitted means all pages
function buildData(pages) {
  const { discoverPosts } = require('./frontmatter.js');
  const { loadConfig } = require('./config.js');
  const siteName = loadConfig().site.name;
  const enabled = pages || { blog: true, projects: true, skills: true, work: true };

  const posts = enabled.blog
    ? discoverPosts().map((p) => ({ slug: p.slug, title: p.title, date: p.dateDisplay, iso: p.date }))
    : [];

  const projects = enabled.projects ? readIni(SLUG_FILES.projects).sections.map((s) => ({
    title: s.section,
    role: s.kv.role || '',
    description: s.kv.description || '',
    href: s.kv.href || '',
    tags: s.kv.tags ? s.kv.tags.split('|').map((x) => x.trim()) : [],
  })) : [];

  const skills = [];
  if (enabled.skills) {
    readIni(SLUG_FILES.skills).sections.forEach((s) => {
      for (const k in s.kv) skills.push({ name: k, category: s.section, href: s.kv[k] });
      s.items.forEach((i) => skills.push({ name: i, category: s.section }));
    });
  }

  const work = enabled.work ? readIni(SLUG_FILES.work).sections.map((s) => ({
    title: s.section,
    role: s.kv.role || '',
    description: s.kv.description || '',
  })) : [];

  const about = readIni(SLUG_FILES.about).kv;
  const socials = readIni(SLUG_FILES.socials).sections.map((s) => ({
    name: s.section,
    href: s.kv.href || '',
    svg: s.kv.svg || '',
  }));

  return {
    posts,
    projects,
    skills,
    work,
    profile: {
      name: about.name || siteName,
      sub: about.sub || '',
      bio: about.bio || '',
      socials,
    },
  };
}

// JSON is valid JS, but a literal </script> inside a value would close the
// tag early — escape every </ as <\/ (identical string once parsed)
function js(v) {
  return JSON.stringify(v).replace(/<\//g, '<\\/');
}

function inlineScript(pages) {
  const d = buildData(pages);
  const enabled = pages || { blog: true, projects: true, skills: true, work: true };
  let out = '<script id="slug-data">';
  if (enabled.blog) out += 'window.POSTS=' + js(d.posts) + ';';
  if (enabled.projects) out += 'window.PROJECTS=' + js(d.projects) + ';';
  if (enabled.skills) out += 'window.SKILLS=' + js(d.skills) + ';';
  if (enabled.work) out += 'window.WORK=' + js(d.work) + ';';
  out += 'window.PROFILE=' + js(d.profile) + ';';
  return out + '</script>';
}

// one escaping convention for every HTML string built at build time or in
// the browser — text and double-quoted attribute values alike
function escHtml(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

// index just past the matching </section>
function sectionEnd(html, from) {
  const tags = /<section\b|<\/section>/g;
  tags.lastIndex = from;
  let depth = 1;
  let m;
  while ((m = tags.exec(html)) !== null) {
    if (m[0] === '</section>') {
      depth--;
      if (depth === 0) return tags.lastIndex;
    } else {
      depth++;
    }
  }
  return html.length;
}

module.exports = { SLUG_FILES, buildData, inlineScript, escHtml, sectionEnd };
