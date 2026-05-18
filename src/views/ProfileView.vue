<script setup>
import { computed, ref } from 'vue';
import { TEAM } from '../data/items.js';
import CardGrid from '../components/CardGrid.vue';
import EmptyState from '../components/EmptyState.vue';
import Avatar from '../components/Avatar.vue';

const props = defineProps({
  handle: { type: String, required: true },
  items: { type: Array, required: true },
  playlists: { type: Array, required: true },
  favoriteIds: { type: Set, required: true },
  layout: { type: String, default: 'grid' },
});

const emit = defineEmits(['back', 'open', 'fav', 'add-pl', 'update:layout']);

const tab = ref('shares');

const user = computed(() => TEAM[props.handle]);
const mine = computed(() => props.items.filter((i) => i.author === props.handle));
const favItems = computed(() =>
  props.items.filter((i) => props.favoriteIds.has(i.id)),
);
const myPlaylists = computed(() =>
  props.playlists.filter((p) => p.owner === props.handle),
);
</script>

<template>
  <div v-if="!user" class="fg-view">
    <EmptyState />
  </div>

  <div v-else class="fg-view">
    <button class="fg-back" @click="emit('back')">← back</button>
    <div class="fg-profile-head">
      <Avatar :handle="handle" :size="72" />
      <div class="fg-profile-info">
        <h1 class="fg-profile-h1">{{ user.name }}</h1>
        <div class="fg-profile-handle">@{{ user.handle }}</div>
        <div class="fg-profile-stats">
          <span><b>{{ mine.length }}</b> shares</span>
          <span class="fg-row-dot">·</span>
          <span><b>{{ favItems.length }}</b> favorites</span>
          <span class="fg-row-dot">·</span>
          <span><b>{{ myPlaylists.length }}</b> playlists</span>
        </div>
        <p class="fg-profile-bio">
          {{ handle === 'yara' ? 'Infra @ Forge. Likes message brokers, dislikes flaky tests. Currently obsessed with SQLite.' : 'Engineer at Forge.' }}
        </p>
      </div>
    </div>

    <div class="fg-tabs">
      <button
        :class="['fg-tab', { 'is-active': tab === 'shares' }]"
        @click="tab = 'shares'"
      >Shares <span class="fg-tab-count">{{ mine.length }}</span></button>
      <button
        :class="['fg-tab', { 'is-active': tab === 'favs' }]"
        @click="tab = 'favs'"
      >Favorites <span class="fg-tab-count">{{ favItems.length }}</span></button>
      <button
        :class="['fg-tab', { 'is-active': tab === 'playlists' }]"
        @click="tab = 'playlists'"
      >Playlists <span class="fg-tab-count">{{ myPlaylists.length }}</span></button>
    </div>

    <CardGrid
      v-if="tab === 'shares'"
      :items="mine"
      :layout="layout"
      @open="emit('open', $event)"
      @fav="emit('fav', $event)"
      @add-pl="emit('add-pl', $event)"
      @update:layout="emit('update:layout', $event)"
    />
    <CardGrid
      v-else-if="tab === 'favs'"
      :items="favItems"
      :layout="layout"
      @open="emit('open', $event)"
      @fav="emit('fav', $event)"
      @add-pl="emit('add-pl', $event)"
      @update:layout="emit('update:layout', $event)"
    />
    <div v-else class="fg-playlists-grid">
      <button
        v-for="p in myPlaylists"
        :key="p.id"
        class="fg-pl-card-lg"
        :style="{ '--accent': p.color }"
      >
        <div class="fg-pl-card-lg-name">{{ p.name }}</div>
        <div class="fg-pl-card-lg-desc">{{ p.desc }}</div>
        <div class="fg-pl-card-lg-foot"><span>{{ p.items.length }} items</span></div>
      </button>
    </div>
  </div>
</template>
