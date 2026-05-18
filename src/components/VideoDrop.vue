<script setup>
import { ref } from 'vue';

const props = defineProps({
  modelValue: { type: String, default: '' },
});
const emit = defineEmits(['update:modelValue']);

const dragging = ref(false);

function onDrop(e) {
  e.preventDefault();
  dragging.value = false;
  const f = e.dataTransfer.files?.[0];
  if (f) emit('update:modelValue', f.name);
}
</script>

<template>
  <div
    :class="[
      'fg-video-drop',
      { 'is-drag': dragging, 'has-file': !!modelValue },
    ]"
    @dragover.prevent="dragging = true"
    @dragleave="dragging = false"
    @drop="onDrop"
  >
    <template v-if="modelValue">
      <span class="fg-video-drop-glyph">▶</span>
      <div>
        <div class="fg-video-drop-name">{{ modelValue }}</div>
        <div class="fg-video-drop-sub">Ready to process · 142 MB</div>
      </div>
      <button class="fg-video-drop-x" @click="emit('update:modelValue', '')">change</button>
    </template>
    <template v-else>
      <div class="fg-video-drop-glyph">⤓</div>
      <div class="fg-video-drop-title">Drop a video here</div>
      <div class="fg-video-drop-sub">
        or
        <button
          class="fg-link-btn"
          @click="emit('update:modelValue', 'demo-friday-2026-05-12.mp4')"
        >browse files</button>
      </div>
    </template>
  </div>
</template>
