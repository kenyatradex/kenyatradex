# kenyatradex

## Newsletter Pipeline

Production requires `NUXT_NEWSLETTER_SECRET`, `NUXT_NEWSLETTER_PIPELINE_SECRET`, and `NUXT_NEWSLETTER_FROM`. Add the same pipeline secret to GitHub Actions as `NEWSLETTER_PIPELINE_SECRET`.

Blog posts are included in the next monthly digest only when `newsletterVersion` is greater than zero. Increment the version for each significant update that should be announced; routine edits must keep the current version to avoid another publication event.

## Release verification and newsletter failures

The Deploy workflow builds the tested commit into the image with `RELEASE_SHA`. It reports success only after the public `/api/release` response and home-page `X-Release-Commit` header match that commit in three consecutive checks. Release metadata is a built-in image asset, not a runtime secret or mutable environment override. Docker builds must supply the full commit SHA as a build argument.

Only a successful, verified deployment starts the separate **Newsletter Publications** workflow. It reads the verified commit artifact, rechecks the public release, then signs the exact publication payload using the existing timestamped HMAC protocol. Transient failures have bounded retries; authentication/configuration failures stop immediately. A newsletter failure sends its own notification and does not change the website deployment result. Rerun that failed workflow after recovery, rather than redeploying the website. Existing article/version duplicate protection and the 15-minute Newsletter Worker are unchanged.

No database migrations, stored records, subscriber consent, credentials or permissions are changed by this fix. Run `pnpm run test:newsletter` and `pnpm run test:release` for focused regressions.

## The drawings

Every cartoon is code. The scenes are in `art/scenes.mjs` and `art/places.mjs`, and the pens and colours in `art/pen.mjs`. To change one, edit it and redraw it by name:

```sh
node art/render.mjs hero butterfly   # no name redraws them all
```

This needs [Playwright](https://playwright.dev); if it's installed elsewhere, set `PLAYWRIGHT` to its folder. It writes the pictures to `public/images/drawn` and the place of each moving part to `app/data/drawn.json`. Commit both. `app/components/DrawnScene.vue` puts the parts together and moves them.

Animals can be petted. In a drawing, `pet()` marks where and `look()` holds the usual face and the petted one (`eye()` already has both); the redraw saves the second as `…-glad.webp`. `app/composables/usePetting.ts` decides how each animal, truck or cloud answers.

Shared looks (buttons, forms, tables, headings) are in `app/assets/css/story.css`. Anything only one component uses is in that component.
