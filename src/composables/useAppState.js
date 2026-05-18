import { ref, reactive, computed, readonly } from 'vue';
import { ITEMS, PLAYLISTS, TYPE_META } from '../data/items.js';

const items = ref([...ITEMS]);
const playlists = ref([...PLAYLISTS]);
const favorites = ref(new Set(['i3', 'i6', 'i9']));

const view = reactive({ name: 'home', id: null, handle: null });

const query = ref('');
const typeFilter = ref('all');
const sort = ref('recent');
const activeTags = ref([]);

const layout = ref('grid');
const sidebarCollapsed = ref(false);

const tweaks = reactive({
  accent: '#ff7a45',
  aiMarkers: true,
});

const shareOpen = ref(false);
const playlistPickerFor = ref(null);

const filteredItems = computed(() => {
  let out = items.value;
  if (typeFilter.value !== 'all') out = out.filter((i) => i.type === typeFilter.value);
  if (activeTags.value.length) {
    out = out.filter((i) => activeTags.value.every((t) => i.tags.includes(t)));
  }
  if (sort.value === 'popular') out = [...out].sort((a, b) => b.favs - a.favs);
  else if (sort.value === 'discussed') out = [...out].sort((a, b) => b.views - a.views);
  else out = [...out].sort((a, b) => a.addedDays - b.addedDays);
  return out;
});

function setView(next) {
  Object.assign(view, { id: null, handle: null }, next);
  window.scrollTo(0, 0);
}

function openItem(item) {
  setView({ name: 'detail', id: item.id });
}

function openPlaylist(id) {
  setView({ name: 'playlist', id });
}

function backToHome() {
  setView({ name: 'home' });
}

function isFav(id) {
  return favorites.value.has(id);
}

function toggleFav(id) {
  const next = new Set(favorites.value);
  if (next.has(id)) next.delete(id);
  else next.add(id);
  favorites.value = next;
}

function clearTag(tag) {
  activeTags.value = activeTags.value.filter((t) => t !== tag);
}

function pushTag(tag) {
  if (!activeTags.value.includes(tag)) activeTags.value = [...activeTags.value, tag];
}

function addItem(item) {
  items.value = [item, ...items.value];
}

function addToPlaylist(playlistId, itemId) {
  playlists.value = playlists.value.map((p) =>
    p.id === playlistId && !p.items.includes(itemId)
      ? { ...p, items: [itemId, ...p.items] }
      : p,
  );
}

export function useAppState() {
  return {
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
    pushTag,
    addItem,
    addToPlaylist,
  };
}
