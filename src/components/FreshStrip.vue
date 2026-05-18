<script setup>
import { TEAM, TYPE_META } from '../data/items.js';
import Avatar from './Avatar.vue';
import TypeBadge from './TypeBadge.vue';

defineProps({
  items: { type: Array, required: true },
});

const emit = defineEmits(['open']);
</script>

<template>
  <div class="fg-fresh-strip">
    <button
      v-for="it in items"
      :key="it.id"
      class="fg-fresh-card"
      :style="{ '--accent': TYPE_META[it.type].color }"
      @click="emit('open', it)"
    >
      <div class="fg-fresh-top">
        <TypeBadge :type="it.type" />
        <span class="fg-fresh-ts">{{ it.ts }}</span>
      </div>
      <div class="fg-fresh-title">{{ it.title }}</div>
      <div class="fg-fresh-foot">
        <Avatar :handle="it.author" :size="18" />
        <span class="fg-fresh-author">{{ TEAM[it.author].name.split(' ')[0] }}</span>
        <span class="fg-fresh-dot">·</span>
        <span class="fg-fresh-favs">★ {{ it.favs }}</span>
      </div>
    </button>
  </div>
</template>
