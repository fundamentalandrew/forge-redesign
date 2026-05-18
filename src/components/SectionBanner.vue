<script setup>
defineProps({
  title: { type: String, required: true },
  sub: { type: String, default: '' },
});
</script>

<template>
  <div class="fg-banner">
    <h1 class="fg-banner-title">{{ title }}</h1>
    <p v-if="sub" class="fg-banner-sub">{{ sub }}</p>
  </div>
</template>
