<script setup>
import { computed } from 'vue';
import { TEAM } from '../data/items.js';

const props = defineProps({
  handle: { type: String, required: true },
  size: { type: Number, default: 22 },
});

const user = computed(() => TEAM[props.handle]);
const initials = computed(() =>
  user.value
    ? user.value.name
        .split(' ')
        .map((s) => s[0])
        .join('')
        .slice(0, 2)
    : '',
);
</script>

<template>
  <span
    v-if="user"
    class="fg-avatar"
    :style="{
      width: size + 'px',
      height: size + 'px',
      fontSize: Math.round(size * 0.42) + 'px',
      background: `linear-gradient(140deg, ${user.color}, ${user.color}99)`,
    }"
    :title="user.name"
  >
    {{ initials }}
  </span>
</template>
