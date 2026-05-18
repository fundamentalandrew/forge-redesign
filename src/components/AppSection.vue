<script setup>
defineProps({
  title: { type: String, required: true },
  hint: { type: String, default: '' },
});
</script>

<template>
  <section class="fg-section">
    <div class="fg-section-head">
      <h2 class="fg-section-title">{{ title }}</h2>
      <span v-if="hint" class="fg-section-hint">{{ hint }}</span>
    </div>
    <slot />
  </section>
</template>
