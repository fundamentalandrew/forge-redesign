<script setup>
import { computed } from 'vue';
import SectionBanner from '../components/SectionBanner.vue';
import AppSection from '../components/AppSection.vue';
import CardGrid from '../components/CardGrid.vue';

const props = defineProps({
  items: { type: Array, required: true },
  query: { type: String, default: '' },
  layout: { type: String, default: 'grid' },
});

const emit = defineEmits(['open', 'fav', 'add-pl', 'update:query', 'update:layout']);

const suggestions = ['kafka', 'claude', 'rust', 'sqlite', 'memory leak', 'review'];

const results = computed(() => {
  if (!props.query.trim()) return [];
  const q = props.query.toLowerCase();
  return props.items.filter(
    (i) =>
      i.title.toLowerCase().includes(q) ||
      i.summary.toLowerCase().includes(q) ||
      i.tags.some((t) => t.includes(q)) ||
      (i.body || '').toLowerCase().includes(q),
  );
});
</script>

<template>
  <div class="fg-view">
    <SectionBanner
      title="Find anything the team has shared."
      sub="Searches across titles, AI summaries, transcripts, code, prompt bodies, and tags."
    />

    <div class="fg-search-big">
      <span class="fg-search-glyph">⌕</span>
      <input
        autofocus
        class="fg-search-big-input"
        placeholder="Type to search…"
        :value="query"
        @input="emit('update:query', $event.target.value)"
      />
      <button v-if="query" class="fg-search-clear" @click="emit('update:query', '')">
        clear
      </button>
    </div>

    <div v-if="!query.trim()" class="fg-search-suggest">
      <div class="fg-search-suggest-label">Try a query</div>
      <div class="fg-search-suggest-list">
        <button
          v-for="s in suggestions"
          :key="s"
          class="fg-tag"
          @click="emit('update:query', s)"
        >
          <span class="fg-tag-hash">#</span>{{ s }}
        </button>
      </div>
    </div>

    <AppSection
      v-else
      :title="results.length + ' results for &quot;' + query + '&quot;'"
      :hint="results.length ? '' : 'No matches'"
    >
      <CardGrid
        :items="results"
        :layout="layout"
        @open="emit('open', $event)"
        @fav="emit('fav', $event)"
        @add-pl="emit('add-pl', $event)"
        @update:layout="emit('update:layout', $event)"
      />
    </AppSection>
  </div>
</template>
