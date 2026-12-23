# Kenya Tradex

The website of Kenya Tradex, freight forwarding and customs clearance in Mombasa and Nairobi. Built with [Nuxt](https://nuxt.com) and [Nuxt Content](https://content.nuxt.com).

## Run it

You need Node 24 or newer and [pnpm](https://pnpm.io).

```sh
pnpm install
cp .env.example .env
pnpm dev
```

## Where things are

| Folder | What's in it |
| --- | --- |
| `content` | The words of every page and blog post |
| `app` | Pages, components and styles |
| `art` | The drawings, as code |
| `server` | Forms, the newsletter and the admin pages |
| `tests`, `scripts` | Tests and content checks |

Shared looks (buttons, forms, tables, headings) are in `app/assets/css/story.css`. Anything only one component uses is in that component.

## Check it

```sh
pnpm verify
```

This runs the linter, type check, content and SEO checks, tests and a build. Each also runs by itself; see `package.json`.

## The drawings

Every cartoon is drawn by code. The scenes are in `art/scenes.mjs` and `art/places.mjs`, and the pens and colours in `art/pen.mjs`. To change one, edit it and redraw it by name:

```sh
node art/render.mjs hero butterfly   # no name redraws them all
```

This needs [Playwright](https://playwright.dev); if it's installed elsewhere, set `PLAYWRIGHT` to its folder. Commit the pictures it writes to `public/images/drawn` together with `app/data/drawn.json`, which says where each part goes.

In a drawing, `pet()` marks where an animal can be petted and `look()` holds its usual face and its petted one. `app/composables/usePetting.ts` decides how each one answers.
