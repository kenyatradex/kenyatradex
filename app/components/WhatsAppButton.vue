<script setup lang="ts">
/** The floating button. Each page brings its own ready-written message. */
withDefaults(defineProps<{ label?: string; href?: string }>(), {
  label: "WhatsApp",
  href: "https://wa.me/254721596259?text=Hello%20Kenya%20Tradex%2C%20I%20need%20a%20freight%20quote",
});
</script>

<template>
  <a
    :href="href"
    :aria-label="label"
    class="fixed right-4 bottom-4 z-40 inline-flex min-h-12 items-center gap-2 rounded-full bg-[#0b6f3a] px-4 font-extrabold text-white no-underline shadow-lg hover:bg-[#095c30] sm:px-5"
    target="_blank"
    rel="noopener"
  >
    <Icon class="size-5 shrink-0" name="lucide:message-circle" aria-hidden="true" />
    <span class="max-sm:sr-only">{{ label }}</span>
  </a>
</template>
