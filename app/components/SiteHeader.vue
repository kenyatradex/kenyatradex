<script setup lang="ts">
const open = ref(false)
const route = useRoute()
const { data: site } = await useAsyncData('site:settings:header', () => queryCollection('site').where('slug', '=', 'settings').first())
const navLinks = computed(() => site.value?.navLinks || [])
const brand = computed(() => site.value?.brand || { name: 'Kenya Tradex', headerTagline: 'Freight, Customs & Regional Logistics', logo: '/images/kenya-tradex-logo-header.png' })
const button = computed(() => site.value?.headerButtons?.find(({ path }) => path === route.path) || site.value?.headerButton)
const onWhatsApp = computed(() => button.value?.href.startsWith('https://wa.me/'))

// Pages open on a full-width colour that runs up behind the header; once you scroll, the header floats over the page.
const afloat = ref(false)
function float() {
  afloat.value = window.scrollY > 24
}

watch(open, (value) => {
  if (import.meta.client) document.body.classList.toggle('menu-open', value)
})

watch(() => route.fullPath, () => {
  open.value = false
})

function closeOnEscape(event: KeyboardEvent) {
  if (event.key === 'Escape') open.value = false
}

onMounted(() => {
  window.addEventListener('keydown', closeOnEscape)
  window.addEventListener('scroll', float, { passive: true })
  float()
})

onBeforeUnmount(() => {
  if (import.meta.client) window.removeEventListener('keydown', closeOnEscape)
  if (import.meta.client) window.removeEventListener('scroll', float)
  if (import.meta.client) document.body.classList.remove('menu-open')
})
</script>

<template>
  <header class="site-header sticky top-0 z-50" :class="{ afloat, open }">
    <div class="bar site-container flex min-h-18 items-center justify-between gap-4">
      <NuxtLink class="inline-flex items-center gap-3 no-underline" to="/">
        <span class="grid h-11 w-11 place-items-center overflow-hidden rounded-xl bg-white p-1"><NuxtImg :src="brand.logo" :alt="`${brand.name} Logo`" width="50" height="50" /></span>
        <span class="flex flex-col text-lg font-extrabold leading-tight">{{ brand.name }}<small class="hidden text-xs font-medium opacity-75 sm:block">{{ brand.headerTagline }}</small></span>
      </NuxtLink>
      <button class="inline-grid h-11 w-11 place-items-center rounded-xl border border-current/25 bg-current/10 text-current xl:hidden" type="button" aria-label="Menu" :aria-expanded="open" aria-controls="site-navigation" @click="open = !open">
        <Icon class="h-[1.1em] w-[1.1em] shrink-0" :name="open ? 'lucide:x' : 'lucide:menu'" aria-hidden="true" />
      </button>
      <button v-if="open" class="fixed inset-0 top-18 -z-10 bg-black/45 xl:hidden" type="button" aria-label="Close menu" @click="open = false" />
      <ul id="site-navigation" class="menu fixed inset-x-4 top-21 max-h-[calc(100dvh-6rem)] list-none flex-col gap-1 overflow-y-auto rounded-2xl border border-black/15 bg-white p-4 shadow-2xl xl:static xl:flex xl:max-h-none xl:flex-row xl:items-center xl:overflow-visible xl:border-0 xl:bg-transparent xl:p-0 xl:shadow-none" :class="open ? 'flex' : 'hidden xl:flex'">
        <li v-for="link in navLinks" :key="link.href">
          <a v-if="link.external" class="block rounded-full px-4 py-3 text-sm font-bold text-current no-underline transition hover:bg-current/10 " :href="link.href" target="_blank" rel="noopener" @click="open = false">{{ link.label }}</a>
          <NuxtLink v-else class="block rounded-full px-4 py-3 text-sm font-bold text-current no-underline transition hover:bg-current/10 " :to="link.href" @click="open = false">{{ link.label }}</NuxtLink>
        </li>
        <li v-if="button" class="xl:ml-2"><a class="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[var(--color-brand-red)] px-5 py-3 font-extrabold text-white no-underline transition hover:bg-[var(--color-brand-red-dark)]" :href="button.href" :target="onWhatsApp ? '_blank' : undefined" :rel="onWhatsApp ? 'noopener' : undefined"><Icon class="h-[1.1em] w-[1.1em] shrink-0" :name="onWhatsApp ? 'lucide:message-circle' : 'lucide:send'" aria-hidden="true" /> {{ button.label }}</a></li>
      </ul>
    </div>
  </header>
</template>

<style scoped>
.site-header {
  color: #0a1030;
}
.site-header .bar {
  position: relative;
}
/* The floating pane. It is always there and fades in, so nothing changes size. */
.site-header .bar::before {
  position: absolute;
  inset: 0.4rem -1rem;
  z-index: -1;
  border-radius: 1.1rem;
  background: rgb(255 255 255 / 0.95);
  box-shadow: 0 0.6rem 1.6rem rgb(10 16 48 / 0.16);
  backdrop-filter: blur(14px) saturate(1.4);
  content: "";
  opacity: 0;
  transition: opacity 0.25s;
}
.site-header:is(.afloat, .open) .bar::before {
  opacity: 1;
}
/* Where the browser can, the scroll itself brings the pane in, before any script has run. */
@supports (animation-timeline: scroll()) {
  .site-header .bar::before {
    animation: pane linear both;
    animation-range: 0 3rem;
    animation-timeline: scroll(root);
  }
}
.site-header.open .bar::before {
  animation: none;
}
@keyframes pane {
  to {
    opacity: 1;
  }
}
/* Without script nothing can tell it to appear, so it always shows. */
@media (scripting: none) {
  .site-header .bar::before {
    opacity: 1;
  }
}
@media (max-width: 79.99rem) {
  .menu {
    gap: 0;
  }
  .menu li + li {
    border-top: 1px solid rgb(10 16 48 / 0.15);
  }
  .menu li:last-child {
    border: 0;
    padding-top: 1rem;
  }
  .menu li a {
    border-radius: 0.5rem;
    font-size: 1.125rem;
  }
  .menu li:last-child a {
    width: 100%;
  }
  .open .menu {
    transition:
      opacity 0.22s,
      transform 0.32s cubic-bezier(0.2, 0.7, 0.2, 1);
    @starting-style {
      opacity: 0;
      transform: translateY(-0.75rem);
    }
  }
  .site-header .bar::before {
    inset-inline: -0.5rem;
  }
}
</style>
