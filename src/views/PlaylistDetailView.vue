<script setup>
import { computed } from 'vue';
import { TEAM } from '../data/items.js';
import CardGrid from '../components/CardGrid.vue';
import EmptyState from '../components/EmptyState.vue';
import Avatar from '../components/Avatar.vue';

const props = defineProps({
  playlistId: { type: String, required: true },
  playlists: { type: Array, required: true },
  items: { type: Array, required: true },
  layout: { type: String, default: 'grid' },
});

const emit = defineEmits(['back', 'open', 'fav', 'add-pl', 'update:layout']);

const playlist = computed(() => props.playlists.find((p) => p.id === props.playlistId));
const its = computed(() =>
  playlist.value
    ? playlist.value.items
        .map((id) => props.items.find((x) => x.id === id))
        .filter(Boolean)
    : [],
);
</script>

<template>
  <div v-if="!playlist" class="fg-view">
    <EmptyState />
  </div>

  <div v-else class="fg-view">
    <button class="fg-back" @click="emit('back')">← back to playlists</button>
    <div class="fg-pl-detail-head" :style="{ '--accent': playlist.color }">
      <div>
        <div class="fg-pl-detail-eyebrow">Playlist · {{ its.length }} items</div>
        <h1 class="fg-pl-detail-name">{{ playlist.name }}</h1>
        <p class="fg-pl-detail-desc">{{ playlist.desc }}</p>
        <div class="fg-pl-detail-meta">
          <Avatar :handle="playlist.owner" :size="22" />
          <span>curated by {{ TEAM[playlist.owner].name }}</span>
        </div>
      </div>
      <button class="fg-pl-detail-follow">+ follow</button>
    </div>
    <CardGrid
      :items="its"
      :layout="layout"
      @open="emit('open', $event)"
      @fav="emit('fav', $event)"
      @add-pl="emit('add-pl', $event)"
      @update:layout="emit('update:layout', $event)"
    />
  </div>
</template>
