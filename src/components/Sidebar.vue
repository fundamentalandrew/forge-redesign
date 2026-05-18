<script setup>
import { TEAM, CURRENT_USER } from '../data/items.js';
import Avatar from './Avatar.vue';

const props = defineProps({
  view: { type: Object, required: true },
  collapsed: { type: Boolean, default: false },
  playlists: { type: Array, default: () => [] },
});

const emit = defineEmits(['set-view', 'toggle-collapsed', 'share', 'open-playlist']);

const navItems = [
  { id: 'home', label: 'Discover', glyph: '◆' },
  { id: 'trending', label: 'Trending', glyph: '↗' },
  { id: 'foryou', label: 'For you', glyph: '✦' },
  { id: 'search', label: 'Search', glyph: '⌕' },
];

const libItems = [
  { id: 'playlists', label: 'Playlists', glyph: '☰' },
  { id: 'favorites', label: 'Favorites', glyph: '★' },
  { id: 'mine', label: 'My shares', glyph: '◇' },
];
</script>

<template>
  <aside :class="['fg-sidebar', { 'is-collapsed': collapsed }]">
    <div class="fg-brand">
      <div class="fg-brand-mark" aria-hidden="true">
        <svg viewBox="0 0 24 24" width="22" height="22">
          <path
            d="M5 17 L12 4 L19 17 L15.5 17 L12 11 L8.5 17 Z"
            fill="var(--accent, #ff7a45)"
          />
          <rect x="6" y="18.5" width="12" height="2" rx="1" fill="var(--accent, #ff7a45)" opacity="0.55" />
        </svg>
      </div>
      <div v-if="!collapsed" class="fg-brand-text">
        <div class="fg-brand-name">forge</div>
        <div class="fg-brand-sub">share what's worth sharing</div>
      </div>
      <button
        class="fg-side-collapse"
        :title="collapsed ? 'Expand sidebar' : 'Collapse sidebar'"
        :aria-label="collapsed ? 'Expand sidebar' : 'Collapse sidebar'"
        @click="emit('toggle-collapsed')"
      >
        <svg
          width="14"
          height="14"
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          stroke-width="1.6"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <rect x="2" y="3" width="12" height="10" rx="1.5" />
          <line :x1="collapsed ? 6 : 10" y1="3" :x2="collapsed ? 6 : 10" y2="13" />
          <polyline v-if="collapsed" points="9 6 11 8 9 10" />
          <polyline v-else points="6 6 4 8 6 10" />
        </svg>
      </button>
    </div>

    <button class="fg-share-btn" title="Share something" @click="emit('share')">
      <span class="fg-share-glyph">+</span>
      <span v-if="!collapsed">Share something</span>
      <span v-if="!collapsed" class="fg-kbd">N</span>
    </button>

    <nav class="fg-nav">
      <div v-if="!collapsed" class="fg-nav-section">Browse</div>
      <button
        v-for="n in navItems"
        :key="n.id"
        :class="['fg-nav-item', { 'is-active': view.name === n.id }]"
        :title="n.label"
        @click="emit('set-view', { name: n.id })"
      >
        <span class="fg-nav-glyph">{{ n.glyph }}</span>
        <span v-if="!collapsed">{{ n.label }}</span>
      </button>

      <div v-if="!collapsed" class="fg-nav-section">Library</div>
      <button
        v-for="n in libItems"
        :key="n.id"
        :class="['fg-nav-item', { 'is-active': view.name === n.id }]"
        :title="n.label"
        @click="emit('set-view', { name: n.id })"
      >
        <span class="fg-nav-glyph">{{ n.glyph }}</span>
        <span v-if="!collapsed">{{ n.label }}</span>
      </button>

      <template v-if="!collapsed">
        <div class="fg-nav-section">Playlists</div>
        <button
          v-for="p in playlists"
          :key="p.id"
          class="fg-nav-item fg-nav-playlist"
          @click="emit('open-playlist', p.id)"
        >
          <span class="fg-nav-glyph" :style="{ color: p.color }">▤</span>
          <span class="fg-nav-pl-label">{{ p.name }}</span>
          <span class="fg-nav-pl-count">{{ p.items.length }}</span>
        </button>
      </template>
    </nav>

    <div class="fg-side-foot">
      <button
        class="fg-profile-btn"
        @click="emit('set-view', { name: 'profile', handle: 'yara' })"
      >
        <Avatar :handle="'yara'" :size="26" />
        <span v-if="!collapsed" class="fg-profile-meta">
          <span class="fg-profile-name">{{ TEAM[CURRENT_USER].name }}</span>
          <span class="fg-profile-sub">12 shares · 84 favorites</span>
        </span>
      </button>
    </div>
  </aside>
</template>
