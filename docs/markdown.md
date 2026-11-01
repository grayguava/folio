# Blog markdown

One markdown file in the posts directory is one post. The filename
is the slug, and frontmatter carries the title and date:

```
---
title: Example: shipping with fake data
date: 2026-07-15
---
```

The date is raw ISO in the file, rendered as Jul 08, 2026 on the
list and the post meta row. The body is everything after the second
frontmatter fence. Don't put an h1 in the body: the title from
frontmatter is the page heading, and a leading h1 (plus an optional
bold standfirst line) is stripped at build time.

Everything below is per-post-body markdown. Bodies are prerendered
at build time by **prerender.js** (marked + highlight.js), so what
you write is what ships in `dist/blog/<slug>/index.html`.
**post.js** only adds runtime chrome on top: copy buttons, callouts,
image upgrades. No client-side markdown parsing, no lazy-loaded
libs.

## Code blocks

Fenced blocks get highlighted at build time. Unknown languages
stay plain, and so do these two on purpose:

    ```plaintext
    no highlighting here
    ```

    ```nohighlight
    no highlighting here either
    ```

At runtime each code block gets a toolbar: language label on the
left, copy button on the right (copies the raw code text, flips to a
check for 1.5s). The **plaintext** and **nohighlight** blocks get the
toolbar with an empty label.

## Links

Text links get a link-text wrapper at build time so only the text
underlines on hover:

```md
[example](https://example.com)
```

- External links open in a new tab with noopener and noreferrer.
- Links wrapping an image stay unwrapped, so images do not get an
  underline.
- Old hash-router links are rewritten: `/#blog?p=slug` becomes
  `/blog/slug/`.

Inline links never get an arrow, and the blog and project lists
stay plain rows with no extra link glyphs.

## Post page Chrome

The article HTML ships prerendered, including highlighting and link
chrome. At runtime **post.js** only runs three upgrades on the post
content, and only when it is marked as prerendered:

1. **addCopyButtons** adds the code toolbar described above.
2. **upgradeCallouts** upgrades note blockquotes.
3. **upgradeImages** adds image flags and click-through.

## Callouts

```md
> [!NOTE]
> this renders as a blue-accent callout, not a plain quote.
```

- The marker is case-insensitive, must be the first thing in the
  blockquote's first paragraph, and is removed from the output.
- An empty first paragraph after removal is dropped.
- Plain blockquotes without the marker are untouched.

## Images

Every image is wrapped in a new-tab link at runtime. Sizing and
position come from pipe flags in the alt text:

```md
![a cat | small | right](cat.jpg)
```

- Sizes: small (200px), medium (380px), large (560px), full (100%).
  Default is natural size, max 500px tall.
- Positions: left and right float at max 45% wide; center is
  shrink-wrapped and centered. Floats collapse to full width under
  600px. h2 to h4 headings and horizontal rules clear floats.
- Flag order doesn't matter, unknown flags are ignored, and the alt
  text keeps only the part before the first pipe.
- Flagged images get a figure with the img-wrap class; unflagged
  ones just get the link. A wrapping paragraph with no other
  children is unwrapped.

## Tables

GitHub-style tables, rendered by marked, scroll horizontally on
narrow screens:

```md
| name | role |
| ---- | ---- |
| demo | test |
```

There is no ascii-table variant. The old table-ascii CSS is gone.
Plain fenced blocks stay as code, they are never restyled into
tables.

## Details / summary

Raw HTML passthrough, styled as collapsibles:

```html
<details>
<summary>click to open</summary>
<p>hidden content, markdown inside html blocks is not parsed.</p>
</details>
```

## Lists

- Unordered list markers are accent-colored; ordered list markers
  are muted.
- Nesting works: a list inside a list gets tighter spacing.
- Definition lists are styled too.

## Inline code

Single backticks render as chips (tinted background, border, no
ligatures). Heading code is scaled to 0.85em so it does not blow up
the heading size.

## Reading time

Each post meta row shows a dot followed by the reading time, for
example, · 4 min read. It is computed at build time:

```
max(1, ceil(words / 220 + codeBlocks * 0.3))
```

Code fences are excluded from the word count before dividing.
There is no client-side recount. The number is baked into the
prerendered HTML.
