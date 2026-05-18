<script setup>
import { ref } from 'vue';
import { TEAM } from '../data/items.js';
import Dialog from 'primevue/dialog';

defineProps({
  playlists: { type: Array, required: true },
});
const emit = defineEmits(['close', 'pick']);
const visible = ref(true);

function onUpdate(v) {
  if (!v) emit('close');
}
</script>

<template>
  <Dialog
    :visible="visible"
    @update:visible="onUpdate"
    modal
    :style="{ width: 'min(480px, 100%)' }"
    :draggable="false"
  >
    <template #header>
      <div class="fg-modal-title flex flex-col gap-0.5">
        <span class="fg-modal-eyebrow">Save to playlist</span>
        <span class="fg-modal-step">Pick one or make a new one</span>
      </div>
    </template>

    <div class="fg-pl-picker-list">
      <button
        v-for="p in playlists"
        :key="p.id"
        class="fg-pl-picker-row"
        :style="{ '--accent': p.color }"
        @click="emit('pick', p.id)"
      >
        <span
          class="fg-pl-picker-glyph"
          :style="{
            background: p.color + '22',
            color: p.color,
            borderColor: p.color + '44',
          }"
        >▤</span>
        <div class="fg-pl-picker-meta">
          <div class="fg-pl-picker-name">{{ p.name }}</div>
          <div class="fg-pl-picker-sub">
            {{ p.items.length }} items · curated by {{ TEAM[p.owner].name.split(' ')[0] }}
          </div>
        </div>
        <span class="fg-pl-picker-add">+</span>
      </button>
      <button class="fg-pl-picker-row" @click="emit('pick', 'new')">
        <span class="fg-pl-picker-glyph fg-pl-picker-glyph-new">+</span>
        <div class="fg-pl-picker-meta">
          <div class="fg-pl-picker-name">New playlist…</div>
          <div class="fg-pl-picker-sub">Start a new collection</div>
        </div>
      </button>
    </div>
  </Dialog>
</template>
