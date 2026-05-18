<script setup>
import { useAppState } from '../composables/useAppState.js';
import ContentCard from './ContentCard.vue';
import ListRow from './ListRow.vue';
import LayoutToggle from './LayoutToggle.vue';
import EmptyState from './EmptyState.vue';

const props = defineProps({
  items: { type: Array, required: true },
  layout: { type: String, default: 'grid' },
  hideToolbar: { type: Boolean, default: false },
});

const emit = defineEmits(['open', 'fav', 'add-pl', 'update:layout']);
const { isFav } = useAppState();
</script>

<template>
  <EmptyState v-if="items.length === 0" />

  <template v-else>
    <div v-if="!hideToolbar" class="fg-grid-toolbar">
      <span class="fg-grid-toolbar-count">
        {{ items.length }} item{{ items.length === 1 ? '' : 's' }}
      </span>
      <LayoutToggle :layout="layout" @update:layout="emit('update:layout', $event)" />
    </div>

    <div v-if="layout === 'list'" class="fg-list">
      <ListRow
        v-for="it in items"
        :key="it.id"
        :item="it"
        :is-fav="isFav(it.id)"
        @open="emit('open', $event)"
        @fav="emit('fav', $event)"
        @add-pl="emit('add-pl', $event)"
      />
    </div>

    <div v-else class="fg-grid">
      <ContentCard
        v-for="it in items"
        :key="it.id"
        :item="it"
        :is-fav="isFav(it.id)"
        @open="emit('open', $event)"
        @fav="emit('fav', $event)"
        @add-pl="emit('add-pl', $event)"
      />
    </div>
  </template>
</template>
