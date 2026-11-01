/* build.js
   SPDX-License-Identifier: GPL-3.0-only
   Copyright (C) 2026 grayguava */

const esbuild = require('esbuild');
const fs = require('fs');
const path = require('path');

const { writeFileSync } = require('./fs-safe');

const root = path.resolve(__dirname, '..');
const main = path.join(root, 'main');
const dist = path.join(root, 'dist');

const { sectionEnd, inlineScript, SLUG_FILES, buildData } = require('./slugs.js');
const { loadConfig } = require('./config.js');

const EXCLUDE = new Set(['.wrangler', 'node_modules', 'temp', '.gitignore', 'dist', 'wrangler.toml', 'vendor']);

function rmrf(dir) {
  fs.rmSync(dir, { recursive: true, force: true });
}

function cleanDir(dir) {
  if (!fs.existsSync(dir)) return;
  const keep = new Set(['.wrangler', 'wrangler.toml']);
  for (const e of fs.readdirSync(dir)) {
    if (keep.has(e)) continue;
    fs.rmSync(path.join(dir, e), { recursive: true, force: true });
  }
}

function copyDir(src, dst) {
  fs.cpSync(src, dst, {
    recursive: true,
    filter: (s) => !EXCLUDE.has(path.basename(s)),
  });
}

function concat(files) {
  return files.map((f) => fs.readFileSync(f, 'utf8')).join('\n');
}

// generate an entry that imports only the page modules enabled in config
function buildEntry(site) {
  const imports = ["import { initHome } from './home.js';"];
  const inits = ['home: initHome'];

  const modules = {
    blog: { name: 'initBlog', from: './blog.js' },
    projects: { name: 'initProjects', from: './projects.js' },
    skills: { name: 'initSkills', from: './skills.js' },
    work: { name: 'initWork', from: './work.js' },
  };

  for (const p of site.enabled) {
    const mod = modules[p];
    if (!mod) continue;
    imports.push("import { " + mod.name + " } from '" + mod.from + "';");
    inits.push(p + ': ' + mod.name);
  }

  if (site.pages.blog) {
    imports.push("import { initPost } from './post.js';");
    inits.push('post: initPost');
  }

  imports.push("import { startApp } from './app.js';");
  return imports.join('\n') + '\n\nstartApp({ ' + inits.join(', ') + ' });\n';
}

// only ship CSS for features that exist in this build
function buildCss(site) {
  const files = ['theme.css', 'core.css'];
  const blog = site.pages.blog;
  if (site.bootloader.loaderEnable) files.push('boot.css');
  files.push('home.css');
  if (blog) files.push('blog.css');
  if (site.pages.projects || site.pages.work) files.push('rows.css');
  if (site.pages.work) files.push('work.css');
  if (site.pages.skills) files.push('skills.css');
  if (blog) files.push('post.css', 'markdown.css', 'hljs.css');
  return files.map((f) => path.join(main, 'assets/css', f));
}

// drop disabled pages from the shell: page section, regenerated hints;
// bootloader block per config. runs on dist/index.html after
// rewriteHtml, before prerender (shells inherit the result)
function applySiteConfig() {
  const site = loadConfig();
  const file = path.join(dist, 'index.html');
  let html = fs.readFileSync(file, 'utf8');

  for (const p of ['blog', 'projects', 'skills', 'work']) {
    if (site.pages[p]) continue;
    html = dropSection(html, 'page-' + p);
  }
  if (!site.pages.blog) html = dropSection(html, 'page-post');

  // hints list only the keys that actually work
  const letters = ['h'].concat(site.enabled.map((p) => p.charAt(0)));
  const hint = '<p class="hint">press ' + letters.map((l) => '<kbd>' + l + '</kbd>').join(' ') + ' to navigate · <kbd>t</kbd> theme</p>';
  html = html.replace(/<p class="hint">[\s\S]*?<\/p>/g, hint);

  // page subtitles come from config, not markup
  for (const p of site.enabled) {
    if (site.subtitles[p] === undefined) continue;
    html = html.replace(
      new RegExp('(<p class="sub" id="' + p + '-sub">)[\\s\\S]*?(</p>)'),
      '$1' + site.subtitles[p] + '$2'
    );
  }

  if (!site.bootloader.loaderEnable) {
    html = html.replace(/<div id="site-loader">[\s\S]*?<\/div>/, '');
    html = html.replace(/<script id="boot-loader">[\s\S]*?<\/script>/, '');
  } else {
    html = html.replace('/*__BOOT_MS__*/1200', String(site.bootloader.defaultDuration));
  }

  html = html.replace("/*__THEME_DEFAULT__*/'dark'", "'" + site.theme.defaultTheme + "'");
  html = html.replace('/*__SITE_NAME__*/Site Name', site.site.name);

  writeFileSync(file, html);

  const notFound = path.join(dist, '404.html');
  if (fs.existsSync(notFound)) {
    let nf = fs.readFileSync(notFound, 'utf8');
    nf = nf.replace("/*__THEME_DEFAULT__*/'dark'", "'" + site.theme.defaultTheme + "'");
    nf = nf.replace('/*__SITE_NAME__*/Site Name', site.site.name);
    writeFileSync(notFound, nf);
  }
}

// runtime page list for app.js — read before the bundle runs
function injectSiteConfig() {
  const site = loadConfig();
  const data = buildData(site.pages);
  const counts = {};
  if (site.pages.blog) counts.blog = data.posts.length;
  if (site.pages.projects) counts.projects = data.projects.length;
  if (site.pages.skills) counts.skills = data.skills.length;
  if (site.pages.work) counts.work = data.work.length;
  const script = '<script id="site-config">window.SITE=' + JSON.stringify({ pages: site.enabled, counts, theme: site.theme.defaultTheme, name: site.site.name }) + ';</script>';
  const file = path.join(dist, 'index.html');
  let html = fs.readFileSync(file, 'utf8');
  const bundleTag = '<script src="/assets/guava.min.js"></script>';
  if (!html.includes(bundleTag)) throw new Error('injectSiteConfig: bundle tag not found in dist/index.html');
  writeFileSync(file, html.replace(bundleTag, script + '\n' + bundleTag));
}

// remove one page <section>...</section> by id
function dropSection(html, id) {
  const m = new RegExp('<section id="' + id + '" class="page"[^>]*>').exec(html);
  if (!m) return html;
  return html.slice(0, m.index) + html.slice(sectionEnd(html, m.index + m[0].length));
}

function inlineSlugData(pages) {
  const script = inlineScript(pages);
  const file = path.join(dist, 'index.html');
  let html = fs.readFileSync(file, 'utf8');
  const bundleTag = '<script src="/assets/guava.min.js"></script>';
  if (!html.includes(bundleTag)) throw new Error('inlineSlugData: bundle tag not found in dist/index.html');
  html = html.replace(bundleTag, script + '\n' + bundleTag);
  writeFileSync(file, html);
  fs.rmSync(path.join(dist, 'slugs'), { recursive: true, force: true });
  return { bytes: Buffer.byteLength(script), files: Object.keys(SLUG_FILES).length };
}

// .wrangler is local deploy state and vendor/ never ships —
// neither is served, so neither counts toward the total
function distSize() {
  let n = 0;
  (function walk(dir) {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      const p = path.join(dir, e.name);
      const rel = path.relative(dist, p);
      if (e.isDirectory()) {
        if (rel === '.wrangler' || rel === path.join('assets', 'vendor')) continue;
        walk(p);
      } else {
        n += fs.statSync(p).size;
      }
    }
  })(dist);
  return n;
}

function fmtSize(n) {
  const kb = n / 1024;
  return kb >= 1024 ? (kb / 1024).toFixed(1) + ' MB' : kb.toFixed(1) + ' kB';
}

async function build() {
  // data integrity gate first — fail before touching dist/
  require('./validate.js');

  const site = loadConfig();

  console.log('\n> Minifying assets...');
  cleanDir(dist);
  copyDir(main, dist);
  fs.copyFileSync(path.join(root, 'THIRD_PARTY_NOTICES.md'), path.join(dist, 'third-party-notices.md'));

  const cssFiles = buildCss(site);
  const jsDir = path.join(main, 'assets/js');
  const jsFiles = fs.readdirSync(jsDir).filter((f) => f.endsWith('.js')).map((f) => path.join(jsDir, f));

  const cssOut = path.join(dist, 'assets/guava.min.css');
  const jsOut = path.join(dist, 'assets/guava.min.js');

  // license banner for the shipped bundles; /*! survives downstream minification
  const banner = (name) =>
    `/*! ${name}\n   SPDX-License-Identifier: GPL-3.0-only\n   Copyright (C) 2026 grayguava\n   https://github.com/grayguava/folio */\n`;

  await esbuild.build({
    stdin: { contents: concat(cssFiles), loader: 'css', resolveDir: path.join(main, 'assets/css') },
    outfile: cssOut,
    banner: { css: banner('guava.min.css') },
    minify: true,
    bundle: false,
  });
  await esbuild.build({
    stdin: {
      contents: buildEntry(site),
      loader: 'js',
      resolveDir: jsDir,
      sourcefile: 'entry.js',
    },
    outfile: jsOut,
    banner: { js: banner('guava.min.js') },
    minify: true,
    bundle: true,
    format: 'iife',
    define: {
      __BLOG__: String(Boolean(site.pages.blog)),
    },
  });

  rewriteHtml(path.join(dist, 'index.html'), '/');
  rewriteHtml(path.join(dist, '404.html'), '/');

  applySiteConfig();
  injectSiteConfig();

  const slugOut = inlineSlugData(site.pages);
  console.log(`✓ Slugs: ${slugOut.files} files inlined into index.html (${(slugOut.bytes / 1024).toFixed(1)} kB)`);

  const cssOld = cssFiles.reduce((n, f) => n + fs.statSync(f).size, 0);
  const jsOld = jsFiles.reduce((n, f) => n + fs.statSync(f).size, 0);
  console.log(`✓ JS:     ${(jsOld / 1024).toFixed(1)} kB -> ${(fs.statSync(jsOut).size / 1024).toFixed(1)} kB`);
  console.log(`✓ CSS:    ${(cssOld / 1024).toFixed(1)} kB -> ${(fs.statSync(cssOut).size / 1024).toFixed(1)} kB`);

  require('./prerender.js');

  // all JS and CSS is bundled above; anything left in these dirs is source
  // that would otherwise ship unused
  rmrf(path.join(dist, 'assets/css'));
  rmrf(path.join(dist, 'assets/js'));

  console.log('✨ Minify and build done!');
  console.log(`\n✨ Total site size: ${fmtSize(distSize())}`);
}

function rewriteHtml(file, prefix) {
  if (!fs.existsSync(file)) return;
  let html = fs.readFileSync(file, 'utf8');
  html = html.replace(/(?:\s*<link rel="stylesheet" href="[^"]+\.css" \/>)+/g,
    `\n  <link rel="stylesheet" href="${prefix}assets/guava.min.css" />`);
  html = html.replace(/(?:\s*<script\b[^>]*\bsrc="[^"]+\.js"[^>]*><\/script>)+/g,
    `\n<script src="${prefix}assets/guava.min.js"></script>`);

  // hard assert: no unbundled asset references may survive a rewrite
  if (/<link[^>]+href="\/?assets\/css\//.test(html) || /<script[^>]+src="\/?assets\/js\//.test(html)) {
    console.error(`rewriteHtml: unbundled asset reference survived in ${file}`);
    process.exit(1);
  }

  writeFileSync(file, html);
}

build().catch((err) => {
  console.error(err);
  process.exit(1);
});
