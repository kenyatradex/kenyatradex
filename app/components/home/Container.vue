<script setup lang="ts">
/**
 * The shipping container. Wide screens see its long side, narrow ones its doors, and the headline is painted on whichever
 * shows: it is the page's real heading, not a picture of one.
 */
defineProps<{ heading?: string; marks?: string[]; stamp?: { label: string; number: string } }>();
</script>

<template>
  <div class="container">
    <div class="face">
      <h1 class="paint">{{ heading }}</h1>
      <p class="marks">
        <span v-for="mark in marks" :key="mark">{{ mark }}</span>
      </p>
      <i class="ribs" aria-hidden="true" />
      <i class="doors" aria-hidden="true"><b /><b /><b /><b /></i>
      <i class="frame" aria-hidden="true"><b /><b /><b /><b /></i>
      <p v-if="stamp" class="stamp">
        <span>{{ stamp.label }}</span> <strong>{{ stamp.number }}</strong>
      </p>
    </div>
    <i class="end" aria-hidden="true"><i class="doors"><b /><b /><b /><b /></i></i>
  </div>
</template>

<style scoped>
.container {
  --red: #d3131d;
  --red-deep: #97090f;
  position: relative;
  width: 100%;
  height: 100%;
  transform-style: preserve-3d;
}

.face {
  position: absolute;
  inset: 0;
  overflow: hidden;
  background: linear-gradient(#df1a24, var(--red) 40%, #c00f18);
  color: white;
  container-type: size;
}

.paint {
  position: absolute;
  inset: 0;
  z-index: 1;
  display: flex;
  margin: 0;
  align-items: flex-start;
  padding: 7cqh 7.5cqw 0;
  font-family: Anybody, Impact, sans-serif;
  font-size: min(14cqw, 12cqh);
  font-weight: 900;
  font-stretch: 75%;
  letter-spacing: -0.02em;
  line-height: 0.98;
}

.marks {
  position: absolute;
  right: 7.5cqw;
  bottom: 7cqh;
  left: 7.5cqw;
  z-index: 1;
  display: flex;
  flex-direction: column;
  max-width: 38cqw;
  font-size: clamp(0.68rem, 3cqw, 0.9rem);
  font-weight: 700;
  line-height: 1.2;
}

/* The steel lies over the paint, so the letters follow it. */
.ribs {
  position: absolute;
  inset: 0;
  z-index: 2;
  display: none;
  --rib: 2.6cqw;
  background: repeating-linear-gradient(
    90deg,
    rgb(255 255 255 / 0.07) 0 calc(var(--rib) * 0.36),
    rgb(60 0 4 / 0.28) calc(var(--rib) * 0.4) calc(var(--rib) * 0.48),
    rgb(60 0 4 / 0.09) calc(var(--rib) * 0.52) calc(var(--rib) * 0.86),
    rgb(255 255 255 / 0.3) calc(var(--rib) * 0.92) calc(var(--rib) * 0.98),
    rgb(255 255 255 / 0.07) var(--rib)
  );
}

.doors {
  position: absolute;
  inset: 0;
  background: linear-gradient(90deg, transparent 49.4%, rgb(50 0 4 / 0.7) 49.4% 50.6%, transparent 50.6%);
}

/* Locking bars. */
.doors b {
  position: absolute;
  inset-block: 3%;
  width: max(5px, 1.7%);
  background: linear-gradient(90deg, #f04a50, #c20f18 55%, #7c060b);
  box-shadow: 4px 3px 0 rgb(60 0 4 / 0.28);
}
.doors b:nth-child(1) {
  left: 11%;
}
.doors b:nth-child(2) {
  left: 38%;
}
.doors b:nth-child(3) {
  left: 60%;
}
.doors b:nth-child(4) {
  left: 87%;
}
.doors b::after {
  position: absolute;
  bottom: 21%;
  left: -60%;
  width: 720%;
  height: max(5px, 1.3%);
  background: #7c060b;
  content: "";
}
.doors b:nth-child(even)::after {
  right: -60%;
  left: auto;
}

/* Rails and corner posts, with a casting at each corner for the crane to hold. */
.frame {
  position: absolute;
  inset: 0;
  z-index: 3;
  border: solid var(--red-deep);
  border-width: max(7px, 2.6cqh) max(6px, 1cqw) max(9px, 3.6cqh);
  box-shadow:
    inset 0 5px 0 rgb(60 0 4 / 0.35),
    inset 4px 0 0 rgb(60 0 4 / 0.22);
}
.frame b {
  position: absolute;
  width: max(20px, 2.4cqw);
  height: max(20px, 6cqh);
  background: radial-gradient(ellipse 24% 32%, #2b0003 96%, transparent) #b50d16;
}
.frame b:nth-child(-n + 2) {
  top: calc(max(7px, 2.6cqh) * -1);
}
.frame b:nth-child(n + 3) {
  bottom: calc(max(9px, 3.6cqh) * -1);
}
.frame b:nth-child(odd) {
  left: calc(max(6px, 1cqw) * -1);
}
.frame b:nth-child(even) {
  right: calc(max(6px, 1cqw) * -1);
}

.stamp {
  position: absolute;
  right: 5cqw;
  bottom: 6.5cqh;
  z-index: 4;
  display: grid;
  margin: 0;
  border: 0.22em solid #0a1030;
  border-radius: 0.35em;
  padding: 0.5em 0.8em 0.55em;
  background: #ffc21a;
  color: #0a1030;
  font-size: clamp(0.7rem, min(3.9cqw, 4cqh), 1.5rem);
  line-height: 1.1;
  opacity: var(--stamp, 1);
  transform: rotate(-6deg) scale(calc(1.5 - 0.5 * var(--stamp, 1)));
  transition:
    opacity 0.18s,
    transform 0.32s cubic-bezier(0.3, 0, 0.2, 1);
}
.stamp strong {
  font-family: Anybody, Impact, sans-serif;
  font-size: 1.55em;
  font-weight: 900;
  font-stretch: 75%;
}

.end {
  display: none;
}

@media (min-width: 48rem) and (min-aspect-ratio: 1) {
  .face > .doors {
    display: none;
  }
  .ribs {
    display: block;
  }
  .paint {
    padding: 6.5cqh 4.5cqw 0;
    font-size: min(9.2cqw, 21cqh);
    line-height: 0.94;
  }
  .marks {
    right: 4.5cqw;
    left: 4.5cqw;
    bottom: 7.5cqh;
    flex-direction: row;
    max-width: none;
    gap: 2.5rem;
    font-size: clamp(0.75rem, 1.5cqw, 1.05rem);
  }
  .stamp {
    right: 4cqw;
    bottom: 11cqh;
    font-size: clamp(0.8rem, 2cqw, 1.35rem);
  }
  /* The door end, folded back from the right-hand edge. */
  .end {
    position: absolute;
    top: 0;
    left: 100%;
    display: block;
    width: 40%;
    height: 100%;
    background: linear-gradient(90deg, #86070d, #a80c14);
    box-shadow:
      inset 0 0 0 9px #72050a,
      inset 0 0 0 11px rgb(40 0 2 / 0.5);
    transform: rotateY(90deg);
    transform-origin: 0 50%;
    backface-visibility: hidden;
  }
}

@media (min-aspect-ratio: 1) and (max-height: 33rem) and (max-width: 63.99rem) {
  .paint {
    padding: 11cqh 6.5cqw 0;
    font-size: 8.4cqw;
  }
  .marks {
    display: none;
  }
  .stamp {
    font-size: 0.62rem;
  }
}
</style>
