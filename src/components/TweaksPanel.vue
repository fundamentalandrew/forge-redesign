<script setup>
import { ref, watch } from 'vue';
import ToggleSwitch from 'primevue/toggleswitch';

const props = defineProps({
  tweaks: { type: Object, required: true },
});

const open = ref(false);
const swatches = ['#ff7a45', '#7c5cff', '#3ddc84', '#5eb3ff'];
</script>

<template>
  <button
    class="twk-fab"
    :title="open ? 'Close tweaks' : 'Open tweaks'"
    @click="open = !open"
  >
    <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round">
      <circle cx="8" cy="8" r="1.2" />
      <path d="M8 2 V4 M8 12 V14 M2 8 H4 M12 8 H14 M3.5 3.5 L4.9 4.9 M11.1 11.1 L12.5 12.5 M3.5 12.5 L4.9 11.1 M11.1 4.9 L12.5 3.5" />
    </svg>
  </button>

  <div v-if="open" class="twk-panel">
    <div class="twk-hd">
      <b>Tweaks</b>
      <button class="twk-x" aria-label="Close tweaks" @click="open = false">✕</button>
    </div>
    <div class="twk-body">
      <div class="twk-sect">Accent</div>
      <div class="twk-chips" role="radiogroup">
        <button
          v-for="c in swatches"
          :key="c"
          type="button"
          class="twk-chip"
          :data-on="c.toLowerCase() === tweaks.accent.toLowerCase() ? '1' : '0'"
          :style="{ background: c }"
          :aria-label="c"
          @click="tweaks.accent = c"
        />
      </div>

      <div class="twk-sect">Display</div>
      <div class="twk-row twk-row-h">
        <div class="twk-lbl"><span>AI markers</span></div>
        <ToggleSwitch v-model="tweaks.aiMarkers" />
      </div>
    </div>
  </div>
</template>

<style>
.twk-fab {
  position: fixed;
  right: 16px;
  bottom: 16px;
  z-index: 2147483645;
  width: 36px;
  height: 36px;
  display: grid;
  place-items: center;
  background: var(--surface);
  color: var(--fg-muted);
  border: 1px solid var(--border-soft);
  border-radius: 999px;
  cursor: pointer;
  transition: color 0.12s ease, border-color 0.12s ease, background 0.12s ease;
}
.twk-fab:hover {
  color: var(--accent);
  border-color: var(--accent);
}

.twk-panel {
  position: fixed;
  right: 16px;
  bottom: 64px;
  z-index: 2147483646;
  width: 280px;
  background: var(--bg-2);
  color: var(--fg);
  border: 1px solid var(--border);
  border-radius: 14px;
  box-shadow: 0 12px 40px rgba(0, 0, 0, 0.4);
  font-size: 11.5px;
  overflow: hidden;
}
.twk-hd {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 8px 10px 14px;
  user-select: none;
  border-bottom: 1px solid var(--border-soft);
}
.twk-hd b {
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.01em;
}
.twk-x {
  appearance: none;
  border: 0;
  background: transparent;
  color: var(--fg-muted);
  width: 22px;
  height: 22px;
  border-radius: 6px;
  cursor: pointer;
  font-size: 13px;
  line-height: 1;
}
.twk-x:hover {
  background: var(--surface);
  color: var(--fg);
}
.twk-body {
  padding: 6px 14px 14px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.twk-sect {
  font-size: 10px;
  font-weight: 600;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--fg-dim);
  padding: 10px 0 0;
}
.twk-sect:first-child {
  padding-top: 0;
}
.twk-row {
  display: flex;
  flex-direction: column;
  gap: 5px;
}
.twk-row-h {
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}
.twk-lbl {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  color: var(--fg-2);
}
.twk-lbl > span:first-child {
  font-weight: 500;
}

.twk-chips {
  display: flex;
  gap: 6px;
}
.twk-chip {
  position: relative;
  appearance: none;
  flex: 1;
  min-width: 0;
  height: 46px;
  padding: 0;
  border: 0;
  border-radius: 6px;
  overflow: hidden;
  cursor: pointer;
  box-shadow:
    0 0 0 0.5px rgba(255, 255, 255, 0.08),
    0 1px 2px rgba(0, 0, 0, 0.3);
  transition: transform 0.12s ease, box-shadow 0.12s ease;
}
.twk-chip:hover {
  transform: translateY(-1px);
}
.twk-chip[data-on='1'] {
  box-shadow:
    0 0 0 2px var(--fg),
    0 2px 6px rgba(0, 0, 0, 0.3);
}
</style>
