<script setup>
import { computed } from 'vue';
import { TYPE_META } from '../data/items.js';

const props = defineProps({
  type: { type: String, required: true },
  withLabel: { type: Boolean, default: true },
});

const meta = computed(() => TYPE_META[props.type]);
</script>

<template>
  <span
    class="fg-typebadge"
    :style="{
      color: meta.color,
      background: meta.soft,
      borderColor: meta.color + '33',
    }"
  >
    <span class="fg-typebadge-glyph">{{ meta.glyph }}</span>
    <span v-if="withLabel">{{ meta.label }}</span>
  </span>
</template>
