<script setup lang="ts">
/** The same truck, still on its way: it drives across as you reach the end of the page. */
</script>

<template>
  <div class="footer-road" aria-hidden="true">
    <svg viewBox="0 0 330 122">
      <path d="M6 6H262V84H6Z" fill="#d3131d" />
      <path
        d="M16 12V76M28 12V76M40 12V76M52 12V76M64 12V76M76 12V76M88 12V76M100 12V76M112 12V76M124 12V76M136 12V76M148 12V76M160 12V76M172 12V76M184 12V76M196 12V76M208 12V76M220 12V76M232 12V76M244 12V76M254 12V76"
        stroke="#a80c14"
        stroke-width="2.5"
      />
      <path d="M6 6H262V84H6Z" fill="none" stroke="#97090f" stroke-width="5" />
      <path d="M4 86H326V98H4Z" fill="#0a1030" />
      <path d="M268 22H300C307 22 311 26 313 32L321 60C325 62 327 65 327 70V92H268Z" fill="#fff" />
      <path d="M286 32H300C303 32 305 34 306 38L312 60H286Z" fill="#0a1030" />
      <path d="M320 80H328V88H320Z" fill="#ffc21a" />
      <g v-for="x in [34, 62, 90, 236, 298]" :key="x">
        <circle :cx="x" cy="106" r="14" fill="#0a1030" />
        <circle :cx="x" cy="106" r="7" fill="#e6e8ef" />
      </g>
    </svg>
  </div>
</template>

<style scoped>
.footer-road {
  position: relative;
  overflow: clip;
  height: 9.5rem;
  background: linear-gradient(transparent calc(100% - 1.2rem), #262b42 0);
  view-timeline: --road;
}
svg {
  position: absolute;
  bottom: 0.5rem;
  left: var(--site-gutter);
  width: 20rem;
  max-width: 80vw;
}
@media (prefers-reduced-motion: no-preference) {
  @supports (animation-timeline: --road) {
    svg {
      animation: along linear both;
      animation-timeline: --road;
      animation-range: entry 0% exit -10%;
    }
  }
}
@keyframes along {
  from {
    transform: translateX(-24rem);
  }
  to {
    transform: translateX(calc(100vw - 24rem));
  }
}
</style>
