<script setup>
defineProps({
  glyph: { type: String, default: '⌕' },
  title: { type: String, default: 'Nothing matches.' },
  sub: { type: String, default: 'Try clearing a filter, or share something yourself.' },
});
</script>

<template>
  <div class="fg-empty">
    <div class="fg-empty-glyph">{{ glyph }}</div>
    <div class="fg-empty-title">{{ title }}</div>
    <div class="fg-empty-sub">{{ sub }}</div>
  </div>
</template>
