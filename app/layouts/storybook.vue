<script setup lang="ts">
/** The illustrated homepage's own frame, so nothing of it reaches the rest of the site. */
</script>

<template>
  <div class="story">
    <a href="#main-content" class="skip">Skip to main content</a>
    <StoryHeader />
    <UMain id="main-content"><slot /></UMain>
    <SiteFooter />
  </div>
</template>

<!-- Not scoped: it dresses the site's shared pieces (form, questions, footer, chat button) while they're in this frame. -->
<style>
.story {
  --ink: #2b1b3d;
  --color-ink: var(--ink);
  --color-text-primary: var(--ink);
  --color-text-muted: #5d4d70;
  --font-story: "Young Serif", Georgia, serif;
  --wonky: 1.6rem 1.1rem 1.8rem 0.9rem / 1rem 1.7rem 1.1rem 1.6rem;
  --wave: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 600 40' preserveAspectRatio='none'%3E%3Cpath d='M0 0H600V18C560 34 520 8 470 20S390 38 340 22 250 6 200 20 110 38 70 24 20 10 0 18Z'/%3E%3C/svg%3E");
  min-height: 100vh;
  background: #fffaf3;
  color: var(--ink);
}
.story .skip {
  position: absolute;
  top: -6rem;
  left: 50%;
  z-index: 100;
  translate: -50% 0;
  border-radius: 0 0 1rem 1rem;
  padding: 0.75rem 1.5rem;
  background: var(--ink);
  color: white;
  font-weight: 700;
}
.story .skip:focus {
  top: 0;
}

/* Lettering. :where keeps it easy for a page to overrule. */
.story :where(h1, h2, h3, .section-title) {
  font-family: var(--font-story);
  font-weight: 400;
  letter-spacing: -0.02em;
  text-wrap: balance;
}
.story .section-title {
  font-family: var(--font-story);
  font-weight: 400;
  font-stretch: 100%;
  letter-spacing: -0.02em;
}
.story :where(h2, .section-title),
.story .section-title {
  max-width: 18em;
  font-size: clamp(2rem, 3.7vw, 3.5rem);
  line-height: 1.1;
}
.story :where(h3) {
  font-size: 1.4rem;
  line-height: 1.2;
}
.story .eyebrow {
  margin-bottom: 0.7rem;
  font-weight: 700;
}
.story .lead {
  font-family: var(--font-story);
  font-size: clamp(1.25rem, 1.9vw, 1.7rem);
  line-height: 1.45;
}
.story .small {
  margin-top: 1rem;
  font-size: 0.95rem;
}
.story .middle {
  display: grid;
  justify-items: center;
  margin-bottom: 3rem;
  text-align: center;
}
.story .middle > h2 ~ p {
  max-width: 44em;
  margin-top: 1rem;
  font-size: 1.1rem;
}
.story .faq h3 {
  font-family: inherit;
  font-size: 1.15rem;
  font-weight: 800;
  letter-spacing: 0;
}

/* Sections meet along a hand-cut edge. */
.story .wavy {
  position: relative;
}
.story .wavy::before,
.story .wavy-end::after {
  position: absolute;
  top: -1px;
  right: 0;
  left: 0;
  z-index: 1;
  height: 2.6rem;
  background: #fffaf3;
  mask: var(--wave) 0 0 / 38rem 100% repeat-x;
  content: "";
  pointer-events: none;
}
.story .wavy-end::after {
  top: auto;
  bottom: -1px;
  rotate: 180deg;
}

/* A button is an ink outline with the colour printed slightly off it. Pointing at it brings the two into line. */
.story :is(.inked, .button, .signs button, form button[type="submit"], .chat) {
  --paint: #ff8f70;
  position: relative;
  z-index: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.6rem;
  min-height: 3.1rem;
  border: 0;
  border-radius: var(--wonky);
  padding: 0.5rem 1.5rem;
  box-shadow: none;
  color: var(--ink);
  font-size: 1rem;
  font-weight: 800;
  text-decoration: none;
  cursor: pointer;
}
.story main a.chat {
  --paint: #8fd6a4;
  position: fixed;
  z-index: 40;
  min-height: 3.4rem;
  border-radius: 2rem 1.8rem 0.5rem 2.1rem;
  padding-inline: 1rem;
}
.story :is(.inked, .button, .signs button, form button[type="submit"], .chat)::before {
  position: absolute;
  inset: 0;
  z-index: -1;
  border-radius: inherit;
  background: var(--paint);
  content: "";
  transform: translate(5px, 5px);
  transition: transform 0.25s cubic-bezier(0.3, 1.5, 0.5, 1);
}
/* The outline goes over the colour. */
.story :is(.inked, .button, .signs button, form button[type="submit"], .chat)::after {
  position: absolute;
  inset: 0;
  border: 2.5px solid var(--ink);
  border-radius: inherit;
  content: "";
  pointer-events: none;
}
.story :is(.inked, .button, .signs button, form button[type="submit"], .chat):is(:hover, :focus-visible, [aria-pressed="true"])::before {
  transform: none;
}
.story :is(.inked, .button, .signs button, form button[type="submit"], .chat):active {
  translate: 0 2px;
}
.story :is(.inked.plain, .signs button) {
  --paint: white;
}
/* The words need their own paper where the colour doesn't reach. */
.story :is(.inked, .button, .signs button, form button[type="submit"], .chat) {
  background: color-mix(in oklab, var(--paint) 55%, white);
}

/* The form is filled in by hand. */
.story form :is(input:not([type="hidden"]), textarea, [role="combobox"]) {
  min-height: 3rem;
  border: 2px solid color-mix(in oklab, var(--ink) 70%, white);
  border-radius: 0.9rem 0.6rem 1rem 0.5rem / 0.6rem 0.9rem 0.6rem 0.9rem;
  background: #fffaf3;
  box-shadow: none;
  color: var(--ink);
  font-size: 1rem;
}
.story form :is(input, textarea, [role="combobox"]):focus-visible {
  border-color: var(--ink);
  background: white;
  outline: 3px solid #ffd873;
  outline-offset: 0;
}
.story form h3 {
  font-family: var(--font-story);
  font-size: 1.7rem;
  font-weight: 400;
}

.story .faq {
  display: grid;
  gap: 0.8rem;
  border: 0;
}
.story .faq details {
  border: 0;
  border-radius: var(--wonky);
  padding-inline: 1.4rem;
  background: #fff0dc;
  transition: background 0.25s;
}
.story .faq details[open] {
  background: #ffe3bf;
}
.story .faq summary > i {
  border: 2.5px solid var(--ink);
  border-radius: 52% 48% 55% 45%;
  background: #ff8f70;
}
.story .faq summary > i:is(::before, ::after) {
  background: var(--ink);
}
.story .faq summary > i::before,
.story .faq summary > i::after {
  inset: calc(50% - 1.5px) 0.4rem;
  background: var(--ink);
}

/* The last truck (scenes "foot") has already driven in above; this is the road it's on. */
.story footer .footer-road {
  display: none;
}
.story footer > div:last-child {
  background: #33224a;
  padding-top: 2.5rem;
}
.story footer h4 {
  font-family: var(--font-story);
  font-size: 1.4rem;
  font-weight: 400;
  color: #ffd873;
}
.story footer a > span:first-of-type {
  font-family: var(--font-story);
  font-size: 1.3rem;
  font-weight: 400;
}
.story footer a small {
  font-family: Inter, sans-serif;
}
.story footer img {
  content: url("/images/drawn/logo-mark.webp");
}
</style>
