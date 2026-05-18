<script setup>
import { onMounted, onBeforeUnmount, watchEffect, computed } from 'vue';
import { useToast } from 'primevue/usetoast';
import { useAppState } from './composables/useAppState.js';
import { CURRENT_USER } from './data/items.js';

import Sidebar from './components/Sidebar.vue';
import AppHeader from './components/AppHeader.vue';
import DiscoverView from './views/DiscoverView.vue';
import TrendingView from './views/TrendingView.vue';
import ForYouView from './views/ForYouView.vue';
import SearchView from './views/SearchView.vue';
import PlaylistsView from './views/PlaylistsView.vue';
import PlaylistDetailView from './views/PlaylistDetailView.vue';
import ProfileView from './views/ProfileView.vue';
import DetailView from './views/DetailView.vue';
import FavoritesView from './views/FavoritesView.vue';
import MyView from './views/MyView.vue';
import ShareFlow from './components/ShareFlow.vue';
import PlaylistPicker from './components/PlaylistPicker.vue';
import TweaksPanel from './components/TweaksPanel.vue';

const {
  items,
  playlists,
  favorites,
  view,
  query,
  typeFilter,
  sort,
  activeTags,
  layout,
  sidebarCollapsed,
  tweaks,
  shareOpen,
  playlistPickerFor,
  filteredItems,
  setView,
  openItem,
  openPlaylist,
  backToHome,
  isFav,
  toggleFav,
  clearTag,
  addItem,
  addToPlaylist,
} = useAppState();

const toast = useToast();

const showHeaderFilters = computed(() =>
  ['home', 'trending', 'foryou'].includes(view.name),
);

const currentItem = computed(() =>
  items.value.find((i) => i.id === view.id),
);

const favItemsList = computed(() =>
  items.value.filter((i) => favorites.value.has(i.id)),
);

const myItemsList = computed(() =>
  items.value.filter((i) => i.author === CURRENT_USER),
);

function showToast(detail, severity = 'success') {
  toast.add({ severity, summary: detail, life: 2200 });
}

function onPublish(payload) {
  const newItem = {
    id: 'new-' + Date.now(),
    type: payload.type,
    author: CURRENT_USER,
    title: payload.title,
    summary: payload.summary,
    tags: payload.tags,
    ts: 'just now',
    favs: 0,
    views: 0,
    addedDays: 0,
    preview: { kind: payload.type, host: payload.source },
    ...payload,
    body: payload.raw,
  };
  addItem(newItem);
  showToast('Shared with the team');
  setView({ name: 'detail', id: newItem.id });
}

function onPickPlaylist(plId) {
  if (playlistPickerFor.value) {
    addToPlaylist(plId, playlistPickerFor.value);
    showToast('Saved to playlist');
    playlistPickerFor.value = null;
  }
}

function onToggleFav(id) {
  const wasFav = isFav(id);
  toggleFav(id);
  if (!wasFav) showToast('Favorited');
}

function onAddPl(id) {
  playlistPickerFor.value = id;
}

function onShare() {
  shareOpen.value = true;
}

function onToggleSidebar() {
  sidebarCollapsed.value = !sidebarCollapsed.value;
}

function onCreatePlaylist() {
  showToast('Playlist creation coming soon', 'info');
}

function onKey(e) {
  if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
  if (e.key === 'n' || e.key === 'N') {
    shareOpen.value = true;
  }
  if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
    e.preventDefault();
    setView({ name: 'search' });
  }
  if (e.key === 'Escape') {
    shareOpen.value = false;
    playlistPickerFor.value = null;
  }
}

onMounted(() => window.addEventListener('keydown', onKey));
onBeforeUnmount(() => window.removeEventListener('keydown', onKey));

watchEffect(() => {
  document.documentElement.style.setProperty('--accent', tweaks.accent);
  document.documentElement.style.setProperty(
    '--accent-soft',
    tweaks.accent + '1f',
  );
  document.documentElement.style.setProperty(
    '--accent-glow',
    tweaks.accent + '33',
  );
  document.documentElement.dataset.aiMarkers = tweaks.aiMarkers ? 'on' : 'off';
});
</script>

<template>
  <div :class="['fg-app', { 'is-no-sidebar': sidebarCollapsed }]">
    <Sidebar
      :view="view"
      :collapsed="sidebarCollapsed"
      :playlists="playlists"
      @set-view="setView"
      @toggle-collapsed="onToggleSidebar"
      @share="onShare"
      @open-playlist="openPlaylist"
    />

    <main class="fg-main">
      <AppHeader
        v-if="showHeaderFilters"
        v-model:query="query"
        v-model:type-filter="typeFilter"
        v-model:sort="sort"
        :active-tags="activeTags"
        @search-enter="setView({ name: 'search' })"
        @clear-tag="clearTag"
      />

      <div class="fg-main-scroll">
        <DiscoverView
          v-if="view.name === 'home'"
          :items="filteredItems"
          :playlists="playlists"
          :layout="layout"
          @update:layout="layout = $event"
          @open="openItem"
          @fav="onToggleFav"
          @add-pl="onAddPl"
          @open-playlist="openPlaylist"
        />
        <TrendingView
          v-else-if="view.name === 'trending'"
          :items="filteredItems"
          :layout="layout"
          @update:layout="layout = $event"
          @open="openItem"
          @fav="onToggleFav"
          @add-pl="onAddPl"
        />
        <ForYouView
          v-else-if="view.name === 'foryou'"
          :items="items"
          :favorite-ids="favorites"
          :layout="layout"
          @update:layout="layout = $event"
          @open="openItem"
          @fav="onToggleFav"
          @add-pl="onAddPl"
        />
        <SearchView
          v-else-if="view.name === 'search'"
          :items="items"
          :layout="layout"
          v-model:query="query"
          @update:layout="layout = $event"
          @open="openItem"
          @fav="onToggleFav"
          @add-pl="onAddPl"
        />
        <PlaylistsView
          v-else-if="view.name === 'playlists'"
          :playlists="playlists"
          :items="items"
          @open-playlist="openPlaylist"
          @create="onCreatePlaylist"
        />
        <PlaylistDetailView
          v-else-if="view.name === 'playlist'"
          :playlist-id="view.id"
          :playlists="playlists"
          :items="items"
          :layout="layout"
          @update:layout="layout = $event"
          @back="setView({ name: 'playlists' })"
          @open="openItem"
          @fav="onToggleFav"
          @add-pl="onAddPl"
        />
        <FavoritesView
          v-else-if="view.name === 'favorites'"
          :items="favItemsList"
          :layout="layout"
          @update:layout="layout = $event"
          @open="openItem"
          @fav="onToggleFav"
          @add-pl="onAddPl"
        />
        <MyView
          v-else-if="view.name === 'mine'"
          :items="myItemsList"
          :layout="layout"
          @update:layout="layout = $event"
          @open="openItem"
          @fav="onToggleFav"
          @add-pl="onAddPl"
        />
        <ProfileView
          v-else-if="view.name === 'profile'"
          :handle="view.handle"
          :items="items"
          :playlists="playlists"
          :favorite-ids="favorites"
          :layout="layout"
          @update:layout="layout = $event"
          @back="backToHome"
          @open="openItem"
          @fav="onToggleFav"
          @add-pl="onAddPl"
        />
        <DetailView
          v-else-if="view.name === 'detail' && currentItem"
          :item="currentItem"
          :items="items"
          :is-fav="isFav"
          @back="backToHome"
          @open="openItem"
          @fav="onToggleFav"
          @add-pl="onAddPl"
        />
      </div>
    </main>

    <ShareFlow
      v-model:open="shareOpen"
      @publish="onPublish"
    />

    <PlaylistPicker
      v-if="playlistPickerFor"
      :playlists="playlists"
      @close="playlistPickerFor = null"
      @pick="onPickPlaylist"
    />

    <TweaksPanel :tweaks="tweaks" />

    <PToast position="bottom-center" />
  </div>
</template>
