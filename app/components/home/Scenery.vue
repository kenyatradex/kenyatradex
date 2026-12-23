<script setup lang="ts">
/** What's around the container at each stop. All decoration: the words are in Opening.vue. */
defineProps<{ of: string; moving?: boolean }>();
</script>

<template>
  <div class="scenery" :class="of" aria-hidden="true">
    <template v-if="of === 'ship'">
      <i class="sea" />
      <span class="stack left"><i class="white" /><i class="yellow" /><i class="navy" /></span>
      <span class="stack right"><i class="orange" /><i class="white" /><i class="navy" /><i class="yellow" /></span>
      <i class="hull" />
    </template>

    <template v-else-if="of === 'customs'">
      <svg class="crane" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice">
        <path d="M0 90H1600V150H0Z" fill="#0a1030" />
        <path d="M0 150 L80 210 L160 150 L240 210 L320 150 L400 210 L480 150 L560 210 L640 150 L720 210 L800 150 L880 210 L960 150 L1040 210 L1120 150 L1200 210 L1280 150 L1360 210 L1440 150 L1520 210 L1600 150" fill="none" stroke="#0a1030" stroke-width="14" />
        <path d="M0 205H1600V225H0Z" fill="#0a1030" />
        <path d="M250 225H310V900H250ZM1290 225H1350V900H1290Z" fill="#0a1030" />
        <path d="M280 540 L600 215 M1320 540 L1000 215" stroke="#0a1030" stroke-width="26" />
      </svg>
      <i class="quay" />
    </template>

    <template v-else>
      <i class="sun" />
      <svg class="hills" viewBox="0 0 1600 420" preserveAspectRatio="none">
        <path d="M0 210C180 90 330 80 520 170S860 280 1050 150 1420 40 1600 130V420H0Z" fill="#7dbb6a" />
        <path d="M0 300C240 200 420 250 640 270S1080 190 1260 220 1500 290 1600 250V420H0Z" fill="#2f8f55" />
      </svg>
      <i class="tarmac"><i class="lines" :class="{ moving }" /></i>
      <!-- From the side, for the container's long side. -->
      <svg class="truck side" viewBox="0 0 1330 250">
        <path d="M0 0H1060V26H0Z" fill="#0a1030" />
        <path d="M60 26H1040V44H60Z" fill="#2a3157" />
        <path d="M1050 -330H1185C1215 -330 1232 -314 1240 -286L1272 -160C1290 -152 1300 -138 1300 -116V72H1050Z" fill="#fff" />
        <path d="M1130 -290H1184C1200 -290 1208 -282 1213 -264L1238 -164H1130Z" fill="#0a1030" />
        <path d="M1130 -150H1138V60H1130ZM1262 -80H1300V-30H1262Z" fill="#c9cede" />
        <path d="M1050 40H1312V84H1050Z" fill="#0a1030" />
        <path d="M1286 0H1306V26H1286Z" fill="#ffc21a" />
        <g v-for="x in [150, 262, 374, 940, 1196]" :key="x">
          <circle :cx="x" cy="76" r="58" fill="#0a1030" /><circle :cx="x" cy="76" r="30" fill="#e6e8ef" /><circle :cx="x" cy="76" r="9" fill="#0a1030" />
        </g>
      </svg>
      <!-- From behind, for its doors. -->
      <svg class="truck back" viewBox="0 0 400 110">
        <path d="M8 0H392V20H8Z" fill="#0a1030" />
        <path d="M24 20H104V100Q104 108 96 108H32Q24 108 24 100ZM296 20H376V100Q376 108 368 108H304Q296 108 296 100Z" fill="#0a1030" />
        <path d="M62 24H66V108H62ZM334 24H338V108H334Z" fill="#2a3157" />
        <path d="M104 40H296V62H104Z" fill="#fff" />
        <path d="M104 40H128L112 62H104ZM152 40H176L160 62H136ZM200 40H224L208 62H184ZM248 40H272L256 62H232Z" fill="#d3131d" />
        <path d="M30 5H66V15H30ZM334 5H370V15H334Z" fill="#ff4a3d" />
      </svg>
    </template>
  </div>
</template>

<style scoped>
.scenery,
.scenery > * {
  position: absolute;
}
.scenery {
  inset: 0;
}

.sea {
  top: calc(var(--ground) - 5rem);
  right: 0;
  left: 0;
  height: 6rem;
  background: #128f98;
}
.hull {
  top: var(--ground);
  right: 0;
  bottom: 0;
  left: 0;
  border-top: 0.9rem solid #2a3568;
  background: #0a1030;
}
/* The welded plates of the ship's side. */
.hull::after {
  position: absolute;
  inset: 0;
  background: repeating-linear-gradient(90deg, transparent 0 17.8vw, rgb(255 255 255 / 0.07) 17.8vw 18vw);
  content: "";
}

/* The neighbours. */
.stack {
  bottom: calc(100% - var(--ground));
  display: flex;
  flex-direction: column;
  width: 34vw;
}
.stack.left {
  right: calc(50% + var(--box-width) / 2 + 0.6rem);
}
.stack.right {
  left: calc(50% + var(--box-width) / 2 + 0.6rem);
}
.stack i {
  height: calc(var(--box-height) * 0.5);
  border: solid rgb(10 16 48 / 0.35);
  border-width: 5px 5px 7px;
  background:
    repeating-linear-gradient(90deg, rgb(255 255 255 / 0.16) 0 5px, transparent 5px 11px, rgb(10 16 48 / 0.24) 11px 14px, rgb(10 16 48 / 0.08) 14px 22px),
    var(--paint);
}
.stack .white {
  --paint: #f3f4f1;
}
.stack .yellow {
  --paint: #ffb80f;
}
.stack .navy {
  --paint: #24408f;
}
.stack .orange {
  --paint: #f4702a;
}

.crane {
  bottom: calc(100% - var(--ground) - 2.5rem);
  left: 0;
  width: 100%;
  height: var(--ground);
  opacity: 1;
}
.quay {
  top: calc(var(--ground) + 0.6rem);
  right: 0;
  bottom: 0;
  left: 0;
  border-top: 1rem solid;
  border-image: repeating-linear-gradient(115deg, #0a1030 0 1.4rem, #ffc21a 1.4rem 2.8rem) 16;
  background: #f4efe4;
}

.sun {
  top: 6rem;
  right: 6vw;
  width: 15rem;
  height: 15rem;
  border-radius: 50%;
  background: #ff9d3c;
}
.hills {
  bottom: calc(100% - var(--ground) - 4rem);
  left: 0;
  width: 100%;
  height: calc(var(--ground) * 0.6);
}
.tarmac {
  top: calc(var(--ground) + 3.4rem);
  right: 0;
  bottom: 0;
  left: 0;
  border-top: 0.7rem solid;
  border-image: repeating-linear-gradient(90deg, #0a1030 0 3rem, #fff 3rem 6rem) 12;
  background: #262b42;
}
/* On phones the truck is seen from behind, and the lines at the road's edges run towards you as it pulls away. */
.lines {
  position: absolute;
  inset: 0;
  overflow: hidden;
}
.lines::before,
.lines::after {
  position: absolute;
  inset: 0 auto 0 0.3rem;
  width: 0.5rem;
  background: repeating-linear-gradient(#fff 0 2.6rem, transparent 2.6rem 5.2rem);
  content: "";
  transform: skewX(-1.5deg);
}
.lines::after {
  inset: 0 0.3rem 0 auto;
  transform: skewX(1.5deg);
}
@media (prefers-reduced-motion: no-preference) {
  .moving::before,
  .moving::after {
    animation: road 4.8s cubic-bezier(0.3, 0.3, 0.3, 1);
  }
}
@keyframes road {
  to {
    background-position-y: 83.2rem;
  }
}
.truck {
  overflow: visible;
}
.truck.side {
  display: none;
}
.truck.back {
  top: var(--ground);
  left: calc(50% - var(--box-width) / 2);
  width: var(--box-width);
  height: 5.4rem;
}

@media (min-width: 48rem) and (min-aspect-ratio: 1) {
  .stack.left {
    right: calc(92vw + 0.8rem);
  }
  .stack.right {
    left: calc(8vw + var(--box-width) + 4.5vw);
  }
  .stack {
    width: 44vw;
  }
  .tarmac {
    top: calc(var(--ground) + var(--box-height) * 0.29);
  }
  .truck.back,
  .lines {
    display: none;
  }
  .truck.side {
    top: var(--ground);
    left: 8vw;
    display: block;
    width: calc(var(--box-width) * 1.255);
  }
}

@media (min-aspect-ratio: 1) and (max-height: 33rem) and (max-width: 63.99rem) {
  .stack.right,
  .crane,
  .sun {
    display: none;
  }
  .truck.side {
    left: 4vw;
  }
  .stack.left {
    display: none;
  }
}
</style>
