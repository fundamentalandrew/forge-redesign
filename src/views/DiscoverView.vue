<script setup>
import { computed } from 'vue';
import SectionBanner from '../components/SectionBanner.vue';
import AppSection from '../components/AppSection.vue';
import FreshStrip from '../components/FreshStrip.vue';
import PlaylistStrip from '../components/PlaylistStrip.vue';
import CardGrid from '../components/CardGrid.vue';

const props = defineProps({
  items: { type: Array, required: true },
  playlists: { type: Array, required: true },
  layout: { type: String, default: 'grid' },
});

const emit = defineEmits(['open', 'fav', 'add-pl', 'open-playlist', 'update:layout']);

const fresh = computed(() => props.items.filter((i) => i.addedDays === 0));
</script>

<template>
  <div class="fg-view">
    <SectionBanner
      title="Welcome back, Yara."
      sub="3 new shares from the team since yesterday. Here's what's worth your morning."
    />

    <AppSection
      v-if="fresh.length > 0"
      title="Fresh today"
      :hint="fresh.length + ' new'"
    >
      <FreshStrip :items="fresh" @open="emit('open', $event)" />
    </AppSection>

    <AppSection title="What the team shared" hint="Most recent first">
      <CardGrid
        :items="items"
        :layout="layout"
        @open="emit('open', $event)"
        @fav="emit('fav', $event)"
        @add-pl="emit('add-pl', $event)"
        @update:layout="emit('update:layout', $event)"
      />
    </AppSection>

    <AppSection title="Playlists worth opening" :hint="playlists.length + ' collections'">
      <PlaylistStrip
        :playlists="playlists"
        :items="items"
        @open-playlist="emit('open-playlist', $event)"
      />
    </AppSection>
  </div>
</template>
