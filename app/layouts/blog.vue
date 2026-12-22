<template>
  <div
    class="min-h-screen bg-[var(--color-background)] text-[var(--color-ink)]"
  >
    <a
      href="#main-content"
      class="absolute -top-24 left-1/2 z-[100] -translate-x-1/2 rounded-b-xl bg-[var(--color-brand-red)] px-6 py-3 font-bold text-white no-underline focus:top-0"
      >Skip to main content</a
    >
    <SiteHeader />
    <UMain id="main-content">
      <slot />
    </UMain>
    <SiteFooter />
  </div>
</template>
