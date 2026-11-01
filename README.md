A zero-framework static personal site. No router lib, no runtime deps.
Posts are markdown files in the posts directory, prerendered to
clean URLs at build time.

A post is a markdown file named after its slug. The build serves it
at `/blog/<slug>/`. Metadata lives in frontmatter, not in an INI.

```
---
title: Hello from the demo site
date: 2026-09-01
---

body goes here...
```

- **title** is rendered as the post heading and page title.
- **date** is a raw ISO date. The build renders it as Jul 08, 2026.
- Slug filenames must match `/^[a-z0-9]+(?:-[a-z0-9]+)*$/`.
- Newest first by date, ties broken by slug.

The data in this repo is placeholder (John Doe, demo posts) so the
build stays green with no personal content in it. See
[docs/markdown.md](docs/markdown.md) for what markdown the post
bodies support, [docs/features.md](docs/features.md) for the
sitewide features (router, keyboard nav, theme, slugs), and
[docs/getting-started.md](docs/getting-started.md) to fork it
and deploy one of your own.

## Layout

```
build.bat / build.sh   entry points, run from repo root
config.json            site toggles: bootloader, theme, which pages ship
.scripts/              build tooling (node, dev-only)
  build.js             pipeline: validate -> bundle -> inline slugs -> prerender
  validate.js          data gate, fails the build on bad data
  frontmatter.js       discovers posts/*.md, parses frontmatter
  slugs.js             loads main/slugs/*.ini, builds the inlined data object
  config.js            loads config.json, fails the build when it is wrong
  prerender.js         renders markdown to dist/blog/<slug>/
  package.json         devDeps only: esbuild
main/                  source of the site
  index.html           shell with all page sections
  404.html             plain 404, also bundled
  _headers             cache headers, copied to dist/
  assets/css/          theme, core, page styles, markdown, hljs
  assets/js/           router, page modules, post chrome
  assets/fonts/
  assets/vendor/       marked + highlight.js, build-time only
  slugs/               5 INI files (see below)
    meta/projects
    meta/work
    profile/about
    profile/skills
    profile/socials
posts/                 *.md, filename is the slug
dist/                  generated output, deploy this
docs/                  guides: getting-started, config, features, markdown
README.md              this file - layout + build
```

Post metadata is generated at build time from frontmatter by
**frontmatter.js**. The files directory is gitignored personal
data, not part of the layout.

## Quick start

To run your own copy, follow [docs/getting-started.md](docs/getting-started.md).
It covers install, build, and deploy from zero to served in a few commands.

## What the build does, in order

1. **validate.js** is the data gate. It checks every post file
   has frontmatter with a non-empty title and a real ISO date, slug
   filenames are URL-safe, and the slug INI sources build into a
   valid data object with required fields. It fails before touching
   the dist directory.
2. Copy the main directory to dist, then **esbuild** bundles CSS
   and JS to `assets/guava.min.css` and `assets/guava.min.js`, and
   rewrites the HTML shells to reference only the bundles.
3. Inline slugs into the HTML shell as a `<script id="slug-data">`
   setting `window.POSTS / PROJECTS / SKILLS / WORK / PROFILE`.
   The post metadata comes from frontmatter; the rest comes from the
   INI files under main/slugs. No slug file is emitted and the raw
   slugs directory is removed from dist.
4. **prerender.js** runs [marked](https://marked.js.org/) and
   [highlight.js](https://highlightjs.org/) at build time. It emits
   `dist/blog/<slug>/index.html` per post (highlighted code,
   `.link-text` wrapping, external links get `target="_blank"`)
   plus static shells for the blog, projects, skills, and work
   pages.
5. Strip the unbundled CSS/JS sources from dist. Anything else
   dropped in those dirs stays.

Runtime deps: none. marked and highlight.js are vendored under
main/assets/vendor for the build only, never shipped in dist.
The dist assets directory holds just the two bundles and fonts.

## Keep the build green

- One post = one markdown file in posts. Lowercase letters, digits,
  hyphens.
- Every post needs the `---` block with **title** and **date**.
  The date must be a real ISO date; 2026-13-40 fails.
- Values can't contain tabs or newlines. The validator tells you
  the file and the field.
- **config.json** gates the build too: unknown pages, wrong types,
  or a subtitle missing for an enabled page all fail before the
  dist directory is touched. Enabled pages and their subtitles are
  listed in [docs/config.md](docs/config.md).
- Post lists and the post meta row read title and date from
  frontmatter, not from any INI file.
- Code fences: unknown languages and the **plaintext** /
  **nohighlight** tags stay unhighlighted. That is on purpose, not
  a bug.

## Deploying

The dist directory is the site. See [docs/getting-started.md](docs/getting-started.md#deploy)
for serving it locally or deploying it to any static host.

The site has a home page, blog, projects, skills, and work pages.
Each post lives in its own directory under `/blog/<slug>/` and is
fully prerendered. The only assets are `/assets/guava.min.css` and
`/assets/guava.min.js`; slug data is inlined in the HTML, so no data
file is fetched.

Client JS is a pathname router in **app.js**. Internal links are
fetched and swapped in; everything else does a full load. On a
prerendered post page it leaves the inlined HTML alone and just
runs the runtime chrome (copy buttons, callouts, images).

## License

[GPL-3.0-only](LICENSE). Demo content is [CC0-1.0](https://creativecommons.org/publicdomain/zero/1.0/). Third-party
licenses: [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
