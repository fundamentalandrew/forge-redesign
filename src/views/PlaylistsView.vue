<script setup>
import { TEAM, TYPE_META } from '../data/items.js';
import SectionBanner from '../components/SectionBanner.vue';
import Avatar from '../components/Avatar.vue';

const props = defineProps({
  playlists: { type: Array, required: true },
  items: { type: Array, required: true },
});

const emit = defineEmits(['open-playlist', 'create']);

function findItem(id) {
  return props.items.find((x) => x.id === id);
}
</script>

<template>
  <div class="fg-view">
    <SectionBanner
      title="Playlists."
      sub="Curated bundles of articles, videos, prompts and code. Build your own — or borrow one of the team's."
    />
    <div class="fg-playlists-grid">
      <button class="fg-pl-new" @click="emit('create')">
        <span class="fg-pl-new-plus">+</span>
        <span>Create a playlist</span>
        <span class="fg-pl-new-hint">Group related shares.</span>
      </button>
      <button
        v-for="p in playlists"
        :key="p.id"
        class="fg-pl-card-lg"
        :style="{ '--accent': p.color }"
        @click="emit('open-playlist', p.id)"
      >
        <div class="fg-pl-card-lg-mosaic">
          <template v-for="id in p.items.slice(0, 6)" :key="id">
            <span
              v-if="findItem(id)"
              class="fg-pl-mosaic-tile"
              :style="{
                background: TYPE_META[findItem(id).type].soft,
                color: TYPE_META[findItem(id).type].color,
                borderColor: TYPE_META[findItem(id).type].color + '44',
              }"
            >{{ TYPE_META[findItem(id).type].glyph }}</span>
          </template>
        </div>
        <div class="fg-pl-card-lg-name">{{ p.name }}</div>
        <div class="fg-pl-card-lg-desc">{{ p.desc }}</div>
        <div class="fg-pl-card-lg-foot">
          <Avatar :handle="p.owner" :size="20" />
          <span>{{ TEAM[p.owner].name }}</span>
          <span class="fg-row-dot">·</span>
          <span>{{ p.items.length }} items</span>
        </div>
      </button>
    </div>
  </div>
</template>
