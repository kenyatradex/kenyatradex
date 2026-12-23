/** How far the window has scrolled through a tall element, 0 to 1, plus a way to scroll to a point in it. */
export function useTrack(track: Readonly<Ref<HTMLElement | null>>, hear: (at: number) => void) {
  function travel() {
    const box = track.value?.getBoundingClientRect();
    const room = box ? box.height - innerHeight : 0;
    return box && room > 0 ? { top: box.top, room, at: Math.min(1, Math.max(0, -box.top / room)) } : null;
  }
  function follow() {
    const now = travel();
    if (now) hear(now.at);
  }
  function go(at: number) {
    const now = travel();
    if (now) scrollTo({ top: scrollY + now.top + now.room * at });
  }
  onMounted(() => {
    addEventListener("scroll", follow, { passive: true });
    addEventListener("resize", follow, { passive: true });
    follow();
  });
  onBeforeUnmount(() => {
    removeEventListener("scroll", follow);
    removeEventListener("resize", follow);
  });
  return { go, follow };
}
