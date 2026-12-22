<script setup lang="ts">
/** The page's picture, held by whatever carries cargo there: a ship, a cabin window, a customs file, a crane, a truck, a warehouse door. */
defineProps<{ of: Place; stamp?: { label: string; number: string } }>();

/** One long swell, a wave every 200, with a spare one on the left to drift in from. */
const swell = (y: number, lift: number) =>
  `M-200 ${y}Q-150 ${y - lift} -100 ${y}${Array.from({ length: 27 }, (_, i) => `T${i * 100} ${y}`).join("")}V90H-200Z`;
</script>

<template>
  <div class="scene" :class="`by-${of}`">
    <template v-if="of === 'sea'">
      <div class="vessel">
        <div class="picture box">
          <slot /><i aria-hidden="true"><b /><b /><b /><b /></i>
        </div>
        <svg viewBox="0 0 640 190" aria-hidden="true">
          <path d="M498 34V-128Q498 -138 508 -138H584Q594 -138 594 -128V34Z" fill="#fff" />
          <path d="M514 -114H578V-90H514Z" fill="#0a1030" />
          <path
            d="M514 -66H528V-52H514ZM540 -66H554V-52H540ZM566 -66H580V-52H566ZM514 -36H528V-22H514ZM540 -36H554V-22H540ZM566 -36H580V-22H566Z"
            fill="#9fd9d5"
          />
          <path d="M530 -186H566V-138H530Z" fill="#d3131d" />
          <path d="M530 -170H566V-158H530Z" fill="#fff" />
          <path d="M0 28H620Q640 28 634 46L604 190H66Q38 190 28 160Z" fill="#0a1030" />
          <path d="M16 104L28 160Q38 190 66 190H604L622 104Z" fill="#c8121c" />
          <path d="M0 28H624V42H0Z" fill="#2a3568" />
        </svg>
      </div>
      <svg class="waves" viewBox="0 0 2400 90" preserveAspectRatio="none" aria-hidden="true">
        <path class="far" :d="swell(34, 24)" fill="#23a7a6" />
        <path class="near" :d="swell(56, 22)" fill="#128f98" />
      </svg>
    </template>

    <template v-else-if="of === 'sky'">
      <svg class="cloud one" viewBox="0 0 200 80" aria-hidden="true">
        <path
          d="M30 80Q0 78 4 52 10 30 38 34 46 2 84 6 112 8 120 32 150 18 166 40 198 40 196 64 194 80 170 80Z"
          fill="#fff"
        />
      </svg>
      <svg class="cloud two" viewBox="0 0 200 80" aria-hidden="true">
        <path
          d="M30 80Q0 78 4 52 10 30 38 34 46 2 84 6 112 8 120 32 150 18 166 40 198 40 196 64 194 80 170 80Z"
          fill="#fff"
        />
      </svg>
      <div class="cabin">
        <div class="picture"><slot /><i class="blind" aria-hidden="true" /></div>
      </div>
    </template>

    <template v-else-if="of === 'customs'">
      <i class="page" aria-hidden="true" />
      <div class="file">
        <div class="picture"><slot /></div>
        <i class="lines" aria-hidden="true" />
        <svg class="clip" viewBox="0 0 40 96" aria-hidden="true">
          <path
            d="M30 24V70A11 11 0 0 1 8 70V20A8 8 0 0 1 24 20V64A4 4 0 0 1 16 64V28"
            fill="none"
            stroke="#24408f"
            stroke-width="4.5"
            stroke-linecap="round"
          />
        </svg>
        <p v-if="stamp" class="stamp">
          <span>{{ stamp.label }}</span> <strong>{{ stamp.number }}</strong>
        </p>
      </div>
    </template>

    <template v-else-if="of === 'port'">
      <div class="hung">
        <div class="picture box blue">
          <slot /><i aria-hidden="true"><b /><b /><b /><b /></i>
        </div>
      </div>
    </template>

    <template v-else-if="of === 'road'">
      <div class="lorry">
        <div class="picture box">
          <slot /><i aria-hidden="true"><b /><b /><b /><b /></i>
        </div>
        <svg viewBox="0 0 640 84" aria-hidden="true">
          <path d="M0 0H640V22H0Z" fill="#0a1030" />
          <path d="M520 -178H578C592 -178 600 -170 604 -156L624 -88C634 -84 638 -76 638 -64V22H520Z" fill="#fff" />
          <path d="M558 -156H578C586 -156 590 -152 593 -143L607 -92H558Z" fill="#0a1030" />
          <path d="M556 -80H560V20H556Z" fill="#c9cede" />
          <path d="M622 -30H640V-14H622Z" fill="#ffc21a" />
          <path d="M622 6H640V26H622Z" fill="#c9cede" />
          <g v-for="x in [66, 134, 202, 470, 580]" :key="x" class="wheel" :style="{ transformOrigin: `${x}px 46px` }">
            <circle :cx="x" cy="46" r="34" fill="#0a1030" />
            <circle :cx="x" cy="46" r="18" fill="#e6e8ef" />
            <path :d="`M${x - 11} 46H${x + 11}M${x} 35V57`" stroke="#0a1030" stroke-width="4" />
          </g>
        </svg>
      </div>
    </template>

    <template v-else>
      <div class="shed">
        <svg viewBox="0 0 640 110" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 110V74L320 6 640 74V110Z" fill="#0a1030" />
          <path d="M30 110V92L320 32 610 92V110Z" fill="#f4f3ee" />
        </svg>
        <div class="wall">
          <div class="picture"><slot /><i class="shutter" aria-hidden="true" /></div>
        </div>
      </div>
    </template>
  </div>
</template>

<style scoped>
.scene {
  position: relative;
  width: 100%;
  max-width: 36rem;
  margin-inline: auto;
}
.picture {
  position: relative;
  overflow: hidden;
}
.picture :deep(img) {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
}
svg {
  display: block;
  overflow: visible;
}

/* A container with a picture for a side. */
.box {
  --paint: #d3131d;
  --edge: #97090f;
  overflow: visible;
  border: solid var(--edge);
  border-width: 0.45rem 0.45rem 0.65rem;
  background: var(--paint);
}
.box.blue {
  --paint: #24408f;
  --edge: #142a68;
}
.box > i {
  position: absolute;
  inset: -0.45rem -0.45rem -0.65rem;
}
.box b {
  position: absolute;
  width: 1.4rem;
  height: 1.4rem;
  background: radial-gradient(ellipse 24% 32%, var(--color-ink) 96%, transparent) var(--paint);
}
.box b:nth-child(odd) {
  left: 0;
}
.box b:nth-child(even) {
  right: 0;
}
.box b:nth-child(-n + 2) {
  top: 0;
}
.box b:nth-child(n + 3) {
  bottom: 0;
}

/* The ship. */
.by-sea {
  padding-bottom: 1.2rem;
}
.vessel .picture {
  width: 75%;
  margin-left: 2.5%;
  aspect-ratio: 16 / 9.6;
}
.vessel svg {
  width: 100%;
  margin-top: -4.4%;
}
.waves {
  position: absolute;
  bottom: -0.5rem;
  --long: max(200vw, 100rem);
  left: calc(50% - var(--long) / 2);
  width: var(--long);
  height: 4.5rem;
}

/* The cabin window. */
.cabin {
  position: relative;
  width: min(100%, 27rem);
  margin-inline: auto;
  border-radius: 42% / 38%;
  padding: 1.5rem;
  background: #fff;
  box-shadow:
    inset 0 0 0 0.35rem #dfe6f0,
    0 1.2rem 0 rgb(10 16 48 / 0.12);
}
.cabin .picture {
  border-radius: 40% / 37%;
  aspect-ratio: 1 / 1.08;
  background: #cfe6ff;
  box-shadow: 0 0 0 0.4rem #b9c4d6;
}
.blind {
  position: absolute;
  inset: 0;
  background: linear-gradient(#f4f6fa calc(100% - 1.4rem), #cfd6e2 calc(100% - 1.4rem));
  transform: translateY(-88%);
}
.cloud {
  position: absolute;
  width: 11rem;
}
.cloud.one {
  top: 8%;
  left: -14%;
}
.cloud.two {
  right: -12%;
  bottom: 6%;
  z-index: 1;
  width: 14rem;
}

/* The customs file. */
.by-customs {
  max-width: 31rem;
  padding: 1rem 0.75rem 1.5rem;
}
.page,
.file {
  background: #fffdf7;
  box-shadow: 0 0.5rem 0 rgb(10 16 48 / 0.16);
}
.page {
  position: absolute;
  inset: 1rem 0.75rem 1.5rem;
  background: #f1e8d2;
  transform: rotate(4deg);
}
.file {
  position: relative;
  padding: 1.6rem 1.6rem 1.4rem;
  transform: rotate(-2deg);
}
.file .picture {
  aspect-ratio: 4 / 3;
}
.lines {
  display: block;
  width: 58%;
  height: 4.2rem;
  margin-top: 1.3rem;
  background: repeating-linear-gradient(#c5c8d3 0 0.4rem, transparent 0.4rem 1.25rem);
}
.clip {
  position: absolute;
  top: -1.4rem;
  left: 2.2rem;
  width: 2.2rem;
}
.stamp {
  position: absolute;
  right: 1rem;
  bottom: 1.4rem;
  display: grid;
  border: 0.2rem solid #c8121c;
  border-radius: 0.4rem;
  padding: 0.45rem 0.8rem;
  background: #fffdf7;
  color: #b00e17;
  font-size: clamp(0.8rem, 2.4vw, 1rem);
  font-weight: 600;
  line-height: 1.15;
  transform: rotate(-7deg);
}
.stamp strong {
  font-family: var(--font-paint);
  font-size: 1.5em;
  font-weight: 900;
  font-stretch: 75%;
}

/* Under the crane. */
.hung {
  position: relative;
}
.hung .picture {
  aspect-ratio: 4 / 3;
}

/* The truck. */
.lorry .picture {
  width: 80%;
  aspect-ratio: 16 / 9.4;
}
.lorry svg {
  width: 100%;
}

/* The warehouse. */
.shed > svg {
  width: 100%;
  height: clamp(4.5rem, 14vw, 7rem);
}
.wall {
  padding: 1.6rem 9% 0;
  background: repeating-linear-gradient(90deg, transparent 0 1.4rem, rgb(10 16 48 / 0.08) 1.4rem 1.55rem), #f4f3ee;
  box-shadow:
    inset 0.5rem 0 var(--color-ink),
    inset -0.5rem 0 var(--color-ink);
}
.wall .picture {
  border: solid #ffc21a;
  border-width: 0.6rem 0.6rem 0;
  aspect-ratio: 16 / 10.5;
}
.shutter {
  position: absolute;
  inset: 0;
  background: repeating-linear-gradient(#dfe3ec 0 0.9rem, #aab2c5 0.9rem 1.05rem);
  transform: translateY(-90%);
}

@media (min-width: 64rem) {
  /* Two cables from the crane's arm, just under the menu. */
  .hung::before {
    position: absolute;
    right: 26%;
    bottom: 100%;
    left: 26%;
    height: 40rem;
    border: solid var(--color-ink);
    border-width: 0 4px;
    content: "";
  }
  .hung .box::before {
    position: absolute;
    right: -0.45rem;
    bottom: calc(100% + 0.45rem);
    left: -0.45rem;
    height: 0.8rem;
    background: linear-gradient(#fff 45%, #cfd4e2 45%);
    content: "";
  }
}

/* Each arrives once in its own way, then rests. Only the sea and the clouds keep drifting, slowly. */
@media (prefers-reduced-motion: no-preference) {
  .hung {
    animation: lower 1.1s cubic-bezier(0.2, 0.7, 0.2, 1);
  }
  .vessel {
    animation: sail 1.6s cubic-bezier(0.2, 0.7, 0.2, 1);
  }
  .far {
    animation: drift 14s linear infinite;
  }
  .near {
    animation: drift 9s linear infinite reverse;
  }
  .cloud {
    animation: float 24s ease-in-out infinite alternate;
  }
  .cloud.two {
    animation-duration: 32s;
    animation-direction: alternate-reverse;
  }
  .blind {
    animation: raise 1.2s 0.15s cubic-bezier(0.5, 0, 0.2, 1) backwards;
  }
  .shutter {
    animation: raise 1.4s 0.15s cubic-bezier(0.5, 0, 0.2, 1) backwards;
  }
  .lorry {
    animation: arrive 1.7s cubic-bezier(0.15, 0.7, 0.2, 1);
  }
  .wheel {
    animation: roll 1.7s cubic-bezier(0.15, 0.7, 0.2, 1);
  }
  .page {
    animation: slip 0.8s cubic-bezier(0.2, 0.7, 0.2, 1);
  }
  .stamp {
    animation: press 0.4s 0.75s cubic-bezier(0.3, 0, 0.2, 1) backwards;
  }
}
@keyframes lower {
  from {
    transform: translateY(-2.5rem);
  }
}
@keyframes sail {
  from {
    transform: translateX(5rem);
  }
}
@keyframes drift {
  to {
    transform: translateX(200px);
  }
}
@keyframes float {
  to {
    transform: translateX(3.5rem);
  }
}
@keyframes raise {
  from {
    transform: translateY(-35%);
  }
}
@keyframes arrive {
  from {
    transform: translateX(-9rem);
  }
}
@keyframes roll {
  from {
    transform: rotate(-300deg);
  }
}
@keyframes slip {
  from {
    transform: rotate(-2deg);
  }
}
@keyframes press {
  from {
    opacity: 0;
    transform: rotate(-7deg) scale(1.5);
  }
}
</style>
