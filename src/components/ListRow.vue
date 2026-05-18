<script setup>
import { computed } from 'vue';
import { TEAM, TYPE_META } from '../data/items.js';
import Avatar from './Avatar.vue';

const props = defineProps({
  item: { type: Object, required: true },
  isFav: { type: Boolean, default: false },
});

const emit = defineEmits(['open', 'fav', 'add-pl']);

const meta = computed(() => TYPE_META[props.item.type]);
</script>

<template>
  <button
    class="fg-row"
    :style="{ '--accent': meta.color }"
    @click="emit('open', item)"
  >
    <span
      class="fg-row-glyph"
      :style="{ background: meta.soft, color: meta.color }"
    >{{ meta.glyph }}</span>

    <div class="fg-row-main">
      <div class="fg-row-title">{{ item.title }}</div>
      <div class="fg-row-summary">{{ item.summary }}</div>
      <div class="fg-row-meta">
        <Avatar :handle="item.author" :size="16" />
        <span>{{ TEAM[item.author].name.split(' ')[0] }}</span>
        <span class="fg-row-dot">·</span>
        <span>{{ item.ts }} ago</span>
        <span class="fg-row-dot">·</span>
        <span>{{ meta.label }}</span>
        <span v-for="t in item.tags.slice(0, 3)" :key="t" class="fg-row-tag">#{{ t }}</span>
      </div>
    </div>

    <div class="fg-row-actions" @click.stop>
      <button
        :class="['fg-card-act', { 'is-on': isFav }]"
        @click="emit('fav', item.id)"
      >
        {{ isFav ? '★' : '☆' }} <span>{{ item.favs + (isFav ? 1 : 0) }}</span>
      </button>
      <button class="fg-card-act" @click="emit('add-pl', item.id)">
        + <span>save</span>
      </button>
    </div>
  </button>
</template>
