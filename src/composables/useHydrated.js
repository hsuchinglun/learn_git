import { onMounted, ref } from "vue";

// Pages are rendered at build time with an empty store. A component that shows
// saved state (theme, favorites, progress) reads it only once mounted, so the
// first client render matches the HTML and the saved state follows right after.
export function useHydrated() {
  const hydrated = ref(false);
  onMounted(() => (hydrated.value = true));
  return hydrated;
}
