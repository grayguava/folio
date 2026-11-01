# Features

What the site does as a whole: routing, pages, theme, chrome.
For what a post body supports, see [markdown.md](markdown.md);
for the build pipeline, see [README.md](../README.md).

## Clean URLs

Every page is a real path, prerendered into the dist directory:

```
/               home
/blog/          post list
/blog/<slug>/   one post, fully rendered html
/projects/      /skills/ /work/
```

No hash fragments, no query params. Each post directory has its own
index.html with the finished article (bright content included), so
the whole page arrives with zero JavaScript.

## Client router

The pathname router in **app.js** sits on top of the prerendered
pages:

- Internal links are fetched and swapped in without a full reload.
  The browser history API keeps the URL honest.
- Back and forward walk through the same cache.
- Pages are prefetched after load, so hopping between sections feels
  instant.
- External links, modified clicks (ctrl/meta/shift), and the 404
  page fall through to a normal full load.
- On a prerendered post path the router leaves the inlined HTML
  alone and just runs post chrome.

## Keyboard nav

There is no nav bar. The keys are the interface, and every page
carries a hint line with the bindings:

```
h home   b blog   p projects   s skills   w work   t theme
```

Keys exist only for the pages enabled in the site config. They are
ignored while typing in an input or textarea, and with any modifier
held. On the 404 page only the h key works (plain full load).

## Theme

Light/dark toggle, persisted in local storage and applied before
first paint (no flash). The t key is the shortcut.

## Boot loader

A terminal-style loader (`> _` with a blinking cursor) shows on
the first visit of a session, then stays out of the way. Later
navigations in the same session skip it. This repo ships it off:
**loaderEnable** is false in the config.

## Home

A centered title card: the name types itself in on every page
load, then the intro and bio, a directory row with per-page counts
(blog/ (4), projects/ (3)), and the social icons. Nothing else:
no nav, no footer, no chrome.

## Slugs

Site data lives in five plain INI files under main/slugs:

```
meta/projects      meta/work
profile/about      profile/skills     profile/socials
```

At build they are baked into the HTML as a slug-data script setting
`window.POSTS / PROJECTS / SKILLS / WORK / PROFILE`. No slug file is
emitted to dist, and nothing is fetched or parsed in the browser.
Post metadata is not here; it comes from post frontmatter (see
[markdown.md](markdown.md)).

## Chrome upgrades

On post pages only, **post.js** runs on top of the prerendered HTML:
copy-button toolbars, callouts, image flags. The article body, blog
list, and project rows are all emitted at build time, not assembled
in the browser.

## Styling

- Single bundled stylesheet and script, built by
  [esbuild](https://esbuild.github.io/). No CSS/JS framework, no
  runtime deps.
- Accent-colored list markers, zebra/hover tables, bordered
  collapsibles, chip-style inline code (details in
  [markdown.md](markdown.md)).
- Geist Mono for the terminal-ish chrome; floated images
  collapse to one column under ~600px.

## Headers

The optional `_headers` file in main is copied to dist for hosts
that support that convention. Fonts get immutable caching;
everything else under assets gets no-cache and nosniff.
