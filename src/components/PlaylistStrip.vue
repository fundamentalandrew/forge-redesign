<script setup>
import { TEAM, TYPE_META } from '../data/items.js';
import Avatar from './Avatar.vue';

const props = defineProps({
  playlists: { type: Array, required: true },
  items: { type: Array, required: true },
});

const emit = defineEmits(['open-playlist']);

function findItem(id) {
  return props.items.find((x) => x.id === id);
}
</script>

<template>
  <div class="fg-pl-strip">
    <button
      v-for="p in playlists"
      :key="p.id"
      class="fg-pl-card"
      :style="{ '--accent': p.color }"
      @click="emit('open-playlist', p.id)"
    >
      <div class="fg-pl-stack">
        <template v-for="id in p.items.slice(0, 4)" :key="id">
          <span
            v-if="findItem(id)"
            class="fg-pl-chip"
            :style="{
              background: TYPE_META[findItem(id).type].soft,
              color: TYPE_META[findItem(id).type].color,
              borderColor: TYPE_META[findItem(id).type].color + '44',
            }"
          >{{ TYPE_META[findItem(id).type].glyph }}</span>
        </template>
        <span class="fg-pl-more">{{ p.items.length }} items</span>
      </div>
      <div class="fg-pl-name">{{ p.name }}</div>
      <div class="fg-pl-desc">{{ p.desc }}</div>
      <div class="fg-pl-foot">
        <Avatar :handle="p.owner" :size="18" />
        <span class="fg-pl-owner">curated by {{ TEAM[p.owner].name.split(' ')[0] }}</span>
      </div>
    </button>
  </div>
</template>
