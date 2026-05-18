<script setup>
import SelectButton from 'primevue/selectbutton';

const props = defineProps({
  query: { type: String, default: '' },
  typeFilter: { type: String, default: 'all' },
  sort: { type: String, default: 'recent' },
  activeTags: { type: Array, default: () => [] },
});

const emit = defineEmits([
  'update:query',
  'update:typeFilter',
  'update:sort',
  'search-enter',
  'clear-tag',
]);

const typeOptions = [
  { id: 'all', label: 'All' },
  { id: 'link', label: 'Articles' },
  { id: 'video', label: 'Videos' },
  { id: 'prompt', label: 'Prompts' },
  { id: 'code', label: 'Code' },
];

const sortOptions = [
  { id: 'recent', label: 'Recent' },
  { id: 'popular', label: 'Popular' },
  { id: 'discussed', label: 'Discussed' },
];

function onKey(e) {
  if (e.key === 'Enter') emit('search-enter');
}
</script>

<template>
  <header class="fg-header">
    <div class="fg-search-wrap">
      <span class="fg-search-glyph">⌕</span>
      <input
        class="fg-search-input"
        placeholder="Search articles, prompts, code, people…"
        :value="query"
        @input="emit('update:query', $event.target.value)"
        @keydown="onKey"
      />
      <span class="fg-kbd fg-kbd-search">⌘K</span>
    </div>

    <div class="fg-header-filters">
      <div class="fg-segmented" role="tablist">
        <button
          v-for="o in typeOptions"
          :key="o.id"
          :class="['fg-seg-btn', { 'is-active': typeFilter === o.id }]"
          @click="emit('update:typeFilter', o.id)"
        >
          {{ o.label }}
        </button>
      </div>

      <div class="fg-sort">
        <span class="fg-sort-label">Sort</span>
        <div class="fg-segmented fg-segmented-small">
          <button
            v-for="o in sortOptions"
            :key="o.id"
            :class="['fg-seg-btn', { 'is-active': sort === o.id }]"
            @click="emit('update:sort', o.id)"
          >
            {{ o.label }}
          </button>
        </div>
      </div>
    </div>

    <div v-if="activeTags.length" class="fg-active-filters">
      <span class="fg-active-label">Filtering:</span>
      <button
        v-for="t in activeTags"
        :key="t"
        class="fg-tag is-active"
        @click="emit('clear-tag', t)"
      >
        <span class="fg-tag-hash">#</span>{{ t }}
        <span class="fg-tag-x">×</span>
      </button>
    </div>
  </header>
</template>
