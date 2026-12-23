<script setup lang="ts">
/**
 * The floating button. It starts out as plain paper; a butterfly flies in, and where it lands the green spreads like a drop.
 * That happens once a visit: on the next pages it's already sitting there. Each page brings its own ready-written message.
 */
withDefaults(defineProps<{ label?: string; href?: string }>(), {
  label: "WhatsApp",
  href: "https://wa.me/254721596259?text=Hello%20Kenya%20Tradex%2C%20I%20need%20a%20freight%20quote",
});

const landed = useState("butterfly", () => false);
const settled = landed.value;
const reading = ref(false);
const look = () => (reading.value = scrollY > 500);
onMounted(() => {
  landed.value = true;
  addEventListener("scroll", look, { passive: true });
  look();
});
onBeforeUnmount(() => removeEventListener("scroll", look));
</script>

<template>
  <a :href="href" :aria-label="label" class="chat" :class="{ reading, settled }" target="_blank" rel="noopener">
    <span class="drop" aria-hidden="true" />
    <span class="flight" aria-hidden="true"><span class="bob"><DrawnScene name="butterfly" eager /></span></span>
    <Icon class="size-6 shrink-0" name="lucide:message-circle" aria-hidden="true" />
    <span class="words"
      ><span>{{ label }}</span></span
    >
  </a>
</template>

<style scoped>
.story main a.chat {
  --paint: #ffe7c4;
  --land: 5s;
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
.flight {
  position: absolute;
  top: -2.35rem;
  left: 0.5rem;
  width: 3.7rem;
  rotate: -16deg;
  pointer-events: none;
}
.bob {
  display: block;
  transition: translate 0.45s cubic-bezier(0.3, 1.4, 0.5, 1);
}
.chat:is(:hover, :focus-visible) .bob {
  translate: 0.2rem -0.8rem;
}

/* On a phone the words fold away once you're reading, and the icon stays. */
.words {
  display: grid;
  grid-template-columns: 1fr;
  transition: grid-template-columns 0.3s cubic-bezier(0.3, 0, 0.1, 1);
}
.words > span {
  overflow: hidden;
  padding-left: 0.6rem;
  white-space: nowrap;
}
@media (max-width: 47.99rem) {
  .story main a.chat {
    right: 0.9rem;
    bottom: 1rem;
    min-height: 3.5rem;
    padding-inline: 1.1rem;
    font-size: 1rem;
  }
  .reading:not(:focus-visible) .words {
    grid-template-columns: 0fr;
  }
  .reading:not(:focus-visible) .words > span {
    padding-left: 0;
  }
  .flight {
    top: -2rem;
    left: 0.1rem;
    width: 3.1rem;
  }
}

@media (prefers-reduced-motion: no-preference) {
  .chat :deep(.part) {
    animation: fold-left 2.6s ease-in-out infinite alternate;
  }
  .chat :deep(.wing-r) {
    animation-name: fold-right;
  }
  .chat :deep(.body) {
    animation: none;
  }
  .chat:is(:hover, :focus-visible) :deep(.part) {
    animation-duration: 0.13s;
  }
  .chat:not(.settled) {
    animation: touched 0.7s var(--land) both;
  }
  .chat:not(.settled) .drop {
    animation: spread 1.1s var(--land) cubic-bezier(0.3, 0, 0.2, 1) both;
  }
  .chat:not(.settled) .flight {
    offset-path: path("M-1150 -330C-900 -560 -760 -120 -560 -260S-420 -520 -300 -400S-330 -190 -230 -200S-40 -250 0 0");
    offset-rotate: 0deg;
    offset-anchor: 0 0;
    offset-position: normal;
    animation: come 4s calc(var(--land) - 4s) cubic-bezier(0.35, 0.1, 0.35, 1) both;
  }
  /* Flapping hard until it's down, then slowly. */
  .chat:not(.settled, :hover, :focus-visible) :deep(.wing-l) {
    animation:
      fold-left 0.12s ease-in-out 42 alternate,
      fold-left 2.6s var(--land) ease-in-out infinite alternate;
  }
  .chat:not(.settled, :hover, :focus-visible) :deep(.wing-r) {
    animation:
      fold-right 0.12s ease-in-out 42 alternate,
      fold-right 2.6s var(--land) ease-in-out infinite alternate;
  }
}
@keyframes come {
  from {
    offset-distance: 0%;
    rotate: 24deg;
  }
  70% {
    rotate: 10deg;
  }
  to {
    offset-distance: 100%;
    rotate: -16deg;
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
  25% {
    transform: translateY(4px) scale(1.04, 0.93);
  }
  60% {
    transform: translateY(-3px) scale(0.98, 1.04);
  }
}
@keyframes fold-left {
  to {
    transform: scaleX(0.32) skewY(9deg);
  }
}
@keyframes fold-right {
  to {
    transform: scaleX(0.32) skewY(-9deg);
  }
}
</style>
