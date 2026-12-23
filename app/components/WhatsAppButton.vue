<script setup lang="ts">
/** The floating button. Each page brings its own ready-written message. */
withDefaults(defineProps<{ label?: string; href?: string }>(), {
  label: "WhatsApp",
  href: "https://wa.me/254721596259?text=Hello%20Kenya%20Tradex%2C%20I%20need%20a%20freight%20quote",
});

const reading = ref(false);
const look = () => (reading.value = scrollY > 500);
onMounted(() => {
  addEventListener("scroll", look, { passive: true });
  look();
});
onBeforeUnmount(() => removeEventListener("scroll", look));
</script>

<template>
  <a :href="href" :aria-label="label" class="chat" :class="{ reading }" target="_blank" rel="noopener">
    <Icon class="size-6 shrink-0" name="lucide:message-circle" aria-hidden="true" />
    <span
      ><span>{{ label }}</span></span
    >
  </a>
</template>

<style scoped>
.chat {
  position: fixed;
  right: 1rem;
  bottom: 1rem;
  z-index: 40;
  display: inline-flex;
  align-items: center;
  min-height: 3.5rem;
  border-radius: 999px;
  padding-inline: 1rem;
  background: #0b6f3a;
  box-shadow:
    0 0 0 3px white,
    0 0.5rem 1.2rem rgb(10 16 48 / 0.25);
  color: white;
  font-weight: 800;
  text-decoration: none;
}
.chat:hover {
  background: #095c30;
}
/* Once you're reading, the words fold away and the icon stays. */
.chat > span:last-child {
  display: grid;
  grid-template-columns: 1fr;
  transition: grid-template-columns 0.3s cubic-bezier(0.3, 0, 0.1, 1);
}
.chat > span:last-child > span {
  overflow: hidden;
  padding-left: 0.6rem;
  white-space: nowrap;
}
.reading:not(:hover, :focus-visible) > span:last-child {
  grid-template-columns: 0fr;
}
.reading:not(:hover, :focus-visible) > span:last-child > span {
  padding-left: 0;
}
@media (max-width: 39.99rem) {
  .chat > span:last-child {
    display: none;
  }
}
</style>
