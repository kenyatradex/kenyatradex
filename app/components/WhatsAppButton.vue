<script setup lang="ts">
/**
 * The floating button. It starts out as plain paper, and the green spreads like a drop from where the butterfly lands
 * (ButterflyLoop.vue). Each page brings its own ready-written message.
 */
withDefaults(defineProps<{ label?: string; href?: string }>(), {
  label: "WhatsApp",
  href: "https://wa.me/254721596259?text=Hello%20Kenya%20Tradex%2C%20I%20need%20a%20freight%20quote",
});

const landed = useState("butterfly", () => false);
/** It was already green on the page before. */
const settled = landed.value;
const reading = ref(false);
const look = () => (reading.value = scrollY > 500);
onMounted(() => {
  addEventListener("scroll", look, { passive: true });
  look();
});
onBeforeUnmount(() => removeEventListener("scroll", look));
</script>

<template>
  <a :href="href" :aria-label="label" class="inked chat" :class="{ reading, settled, touched: landed && !settled }" target="_blank" rel="noopener">
    <span class="drop" aria-hidden="true" />
    <Icon class="size-6 shrink-0" name="lucide:message-circle" aria-hidden="true" />
    <span class="words"
      ><span>{{ label }}</span></span
    >
  </a>
</template>

<style scoped>
.story main a.chat {
  --paint: #ffe7c4;
  position: fixed;
  z-index: 40;
  border-radius: 2rem 1.8rem 0.5rem 2.1rem;
  right: 1.25rem;
  bottom: 1.25rem;
  gap: 0;
  min-height: 3.9rem;
  padding-inline: 1.4rem;
  font-size: 1.15rem;
}
/* The same print as the paper under it, in green, let through a growing circle. */
.drop {
  --green: #4fdc7f;
  position: absolute;
  inset: 0;
  z-index: -1;
  border-radius: inherit;
  background: color-mix(in oklab, var(--green) 72%, white);
}
.drop::before {
  position: absolute;
  inset: 0;
  z-index: -1;
  border-radius: inherit;
  background: var(--green);
  content: "";
  transform: translate(5px, 5px);
  transition: transform 0.25s cubic-bezier(0.3, 1.5, 0.5, 1);
}
.chat:is(:hover, :focus-visible) .drop::before {
  transform: none;
}
/* Once you're reading the words fold away and the icon stays. */
.words {
  display: grid;
  grid-template-columns: 1fr;
  transition: grid-template-columns 0.3s cubic-bezier(0.3, 0, 0.1, 1);
}
.words > span {
  overflow: hidden;
  padding-left: 0.6rem;
  white-space: nowrap;
  transition: padding 0.3s;
}
.reading:not(:focus-visible) .words {
  grid-template-columns: 0fr;
}
.reading:not(:focus-visible) .words > span {
  padding-left: 0;
}
@media (hover: hover) {
  .reading:hover .words {
    grid-template-columns: 1fr !important;
  }
  .reading:hover .words > span {
    padding-left: 0.6rem !important;
  }
}
@media (max-width: 47.99rem) {
  .story main a.chat {
    right: 0.9rem;
    bottom: 1rem;
    min-height: 3.5rem;
    padding-inline: 1.1rem;
    font-size: 1rem;
  }
}

@media (prefers-reduced-motion: no-preference) {
  /* If the butterfly can't come, the green does by itself. */
  .chat:not(.settled) .drop {
    animation: spread 1.1s 12s cubic-bezier(0.3, 0, 0.2, 1) both;
  }
  .chat.touched .drop {
    animation: touched 1.1s cubic-bezier(0.3, 0, 0.2, 1) both;
  }
}
@keyframes spread {
  from {
    clip-path: circle(0 at 2rem 0);
  }
  to {
    clip-path: circle(18rem at 2rem 0);
  }
}
@keyframes touched {
  from {
    clip-path: circle(0 at 2rem 0);
  }
  to {
    clip-path: circle(18rem at 2rem 0);
  }
}
</style>
