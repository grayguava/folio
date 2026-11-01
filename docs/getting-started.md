# Getting started

Fork this repo and make it yours. Node 18+ is the only prerequisite.

## Install

```
git clone https://github.com/grayguava/folio.git my-site
cd my-site
cd .scripts && npm install
cd ..
```

## Build

From the repo root:

```
build.bat        :: Windows
./build.sh       :: macOS / Linux
```

A green build looks like this:

```
> Validating...
✓ Site config:
     Enabled pages: blog, projects
     Bootloader: off
     Default theme: dark
     Site name: John Doe
✓ 4 md files auto-discovered, frontmatter valid
✓ Slug data builds (4 posts, 3 projects, 14 skills, 1 work)
✨ Validation passed!

> Minifying assets...
✓ Slugs: 5 files inlined into index.html (3.4 kB)
✓ JS:     16.8 kB -> 11.0 kB
✓ CSS:    21.6 kB -> 15.0 kB
✨ Minify and build done!

✨ Total site size: 210.9 kB
```

If anything is off, such as a post missing frontmatter, a bad date,
or a slug file missing a field, the build fails before touching the
dist directory and tells you the file and the field. See "keep the
build green" in [README.md](../README.md).

## Serve

Open the generated index.html directly, or serve the dist directory
statically:

```
npx serve dist
```

## Deploy

The dist directory is the whole site. Deploy it to any static host
of your choice: [Vercel](https://vercel.com/),
[Netlify](https://www.netlify.com/), [GitHub Pages](https://pages.github.com/),
[Cloudflare Pages](https://pages.cloudflare.com/), nginx, an S3
bucket, or anything similar. The host only needs to serve directories
as clean URLs, so `/blog/<slug>/` resolves to
`dist/blog/<slug>/index.html`. No server code or redirect rules are
needed.

What gets served per route is in [README.md](../README.md#deploying).

## Make it yours

Everything personal lives in two places:

- Markdown files in posts, one per post. The filename is the slug,
  and frontmatter holds **title** and an ISO **date**.
- Five plain INI files under main/slugs: projects, work, about,
  skills, and socials. About holds your name, sub, and bio; socials
  holds links with inline SVGs.

Swap the placeholder (John Doe) content for your own, rebuild, and
the whole site, from home and lists to prerendered posts, follows.
What markdown posts support is in [markdown.md](markdown.md);
sitewide behavior in [features.md](features.md).

## Site config

What gets built is driven by the config file: bootloader screen,
first-visit theme, site name, page subtitles, and which pages ship
at all. The full key reference lives in [config.md](config.md).

One rule of thumb: fill in the slug files first, then set a page to
true in the config. A page with no data behind it builds fine but
renders empty lists. Data first, switch second.
