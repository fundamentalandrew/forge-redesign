<script setup>
import { computed } from 'vue';
import SectionBanner from '../components/SectionBanner.vue';
import AppSection from '../components/AppSection.vue';
import CardGrid from '../components/CardGrid.vue';

const props = defineProps({
  items: { type: Array, required: true },
  favoriteIds: { type: Set, required: true },
  layout: { type: String, default: 'grid' },
});

const emit = defineEmits(['open', 'fav', 'add-pl', 'update:layout']);

const favItems = computed(() =>
  props.items.filter((i) => props.favoriteIds.has(i.id)),
);

const tagWeights = computed(() => {
  const w = {};
  favItems.value.forEach((i) =>
    i.tags.forEach((t) => {
      w[t] = (w[t] || 0) + 1;
    }),
  );
  return w;
});

const scored = computed(() =>
  props.items
    .filter((i) => !props.favoriteIds.has(i.id))
    .map((i) => ({
      ...i,
      _score: i.tags.reduce((s, t) => s + (tagWeights.value[t] || 0), 0),
    }))
    .sort((a, b) => b._score - a._score),
);

const topTags = computed(() =>
  Object.entries(tagWeights.value)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([t]) => t),
);

const fallback = computed(() =>
  [...props.items].sort((a, b) => b.favs - a.favs).slice(0, 6),
);
</script>

<template>
  <div v-if="favItems.length === 0" class="fg-view">
    <SectionBanner
      title="For you, soon."
      sub="Favorite a few things and Claude will start lining up a feed shaped like your taste."
    />
    <AppSection title="Things others on your team love" hint="A starting point">
      <CardGrid
        :items="fallback"
        :layout="layout"
        @open="emit('open', $event)"
        @fav="emit('fav', $event)"
        @add-pl="emit('add-pl', $event)"
        @update:layout="emit('update:layout', $event)"
      />
    </AppSection>
  </div>

  <div v-else class="fg-view">
    <SectionBanner
      title="For you, Yara."
      :sub="
        'Based on ' +
          favItems.length +
          ` things you've favorited. Heaviest on ` +
          topTags.slice(0, 3).map((t) => '#' + t).join(', ') +
          '.'
      "
    />
    <div class="fg-foryou-tags">
      <span class="fg-foryou-tag-label">Your signal:</span>
      <span v-for="t in topTags" :key="t" class="fg-tag is-active">
        <span class="fg-tag-hash">#</span>{{ t }}
      </span>
    </div>
    <AppSection title="Picked for you">
      <CardGrid
        :items="scored.slice(0, 8)"
        :layout="layout"
        @open="emit('open', $event)"
        @fav="emit('fav', $event)"
        @add-pl="emit('add-pl', $event)"
        @update:layout="emit('update:layout', $event)"
      />
    </AppSection>
  </div>
</template>
