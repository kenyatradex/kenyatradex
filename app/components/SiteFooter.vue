<script setup lang="ts">
const { data: site } = await useContentItem("site", "settings");
const contact = computed(() => site.value?.contact);
const name = computed(() => site.value?.brand?.name || "Kenya Tradex");
</script>

<template>
  <footer>
    <div class="site-container">
      <div class="parts">
        <div class="about">
          <NuxtLink class="brand" to="/">
            <img src="/images/drawn/logo-mark.webp" :alt="`${name} Logo`" width="54" height="54" loading="lazy" />
            <span>{{ name }}<small>{{ site?.brand?.tagline }}</small></span>
          </NuxtLink>
          <p>Freight forwarding, customs clearance and logistics support for cargo moving through Kenya into regional East and Central African markets.</p>
          <div class="credentials" aria-label="Operating credentials">
            <span v-for="credential in site?.credentials" :key="credential">{{ credential }}</span>
          </div>
          <p v-if="site?.proof">{{ site.proof }}</p>
        </div>
        <div class="services">
          <h4>Services</h4>
          <div class="links">
            <NuxtLink v-for="link in site?.services" :key="link.href" :to="link.href">{{ link.label }}</NuxtLink>
          </div>
        </div>
        <div class="more">
          <h4>More services</h4>
          <div class="links">
            <NuxtLink v-for="link in site?.moreServiceLinks" :key="link.href" :to="link.href">{{ link.label }}</NuxtLink>
          </div>
        </div>
        <div v-if="contact" class="contact">
          <h4>Contact</h4>
          <div class="ways">
          <a :href="`tel:${contact.phoneHref}`"><Icon name="lucide:phone" aria-hidden="true" /> {{ contact.phone }}</a>
          <a :href="`${contact.whatsapp}?text=Track%20BL%20No%3A`" target="_blank" rel="noopener"><Icon name="lucide:crosshair" aria-hidden="true" /> Track cargo by BL</a>
          <a href="https://maps.app.goo.gl/FgwAR5uw3TTwHLpTA" target="_blank" rel="noopener"><Icon name="lucide:map" aria-hidden="true" /> Find us on Google Maps</a>
          <a :href="`mailto:${contact.email}`"><Icon name="lucide:mail" aria-hidden="true" /> {{ contact.email }}</a>
          <NuxtLink to="/#quote-form"><Icon name="lucide:send" aria-hidden="true" /> Get Quote</NuxtLink>
          <p class="address"><Icon name="lucide:map-pin" aria-hidden="true" /> {{ contact.address }}</p>
          </div>
        </div>
        <div class="files"><a href="/sitemap.xml">Sitemap</a><a href="/robots.txt">Robots.txt</a></div>
        <p class="rights">© 2026 Kenya Tradex | Freight forwarding & logistics from Mombasa, Kenya</p>
      </div>
    </div>
  </footer>
</template>

<style scoped>
/* The ground under the last truck (the scene "foot", in StoryContact.vue). */
footer {
  padding-block: 2.5rem 5.5rem;
  background: #33224a;
  color: rgb(255 255 255 / 0.85);
  font-size: 0.95rem;
}
/* Who and where first, then everywhere the site goes. */
.parts {
  display: grid;
  gap: 2.25rem;
}
h4 {
  margin-bottom: 0.6rem;
  color: #ffd873;
}
a {
  color: inherit;
  text-decoration: none;
  text-underline-offset: 0.25em;
}
a:hover {
  color: white;
  text-decoration: underline;
}
.brand {
  display: inline-flex;
  align-items: center;
  gap: 0.75rem;
  color: white;
}
.brand span {
  display: grid;
  font-family: var(--font-story);
  font-size: 1.5rem;
  line-height: 1.2;
}
.brand small {
  font-family: Inter, sans-serif;
  font-size: 0.8rem;
  font-weight: 600;
}
.about p {
  max-width: 34rem;
  margin-top: 0.9rem;
}
.credentials {
  display: flex;
  flex-wrap: wrap;
  gap: 0.2rem 1.4rem;
  margin-top: 0.9rem;
  color: #ffd873;
  font-size: 0.8rem;
  font-weight: 600;
}
.ways {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(14rem, 1fr));
  column-gap: 1.5rem;
}
.ways > * {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  min-height: 2.6rem;
}
.iconify {
  flex: none;
  color: #ff8f70;
  font-size: 1.15em;
}
.links {
  columns: 2;
  column-gap: 1.5rem;
}
.links a {
  display: block;
  break-inside: avoid;
  padding-block: 0.55rem;
  line-height: 1.35;
}
.files {
  display: flex;
  gap: 1.5rem;
}
.rights,
.files {
  font-size: 0.85rem;
}
@media (min-width: 64rem) {
  footer {
    padding-bottom: 2.5rem;
  }
  .parts {
    grid-template-columns: 1fr 1fr 1fr 1fr 1fr;
    grid-template-areas:
      "about about about contact contact"
      "services services more more more"
      "rights rights rights files files";
    gap: 2.75rem 2.5rem;
  }
  .about { grid-area: about; }
  .contact { grid-area: contact; }
  .services { grid-area: services; }
  .more { grid-area: more; }
  .more .links { columns: 3; }
  .links a { padding-block: 0.4rem; }
  .rights { grid-area: rights; }
  .files { grid-area: files; }
}
</style>
