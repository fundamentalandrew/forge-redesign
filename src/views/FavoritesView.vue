<script setup>
import CardGrid from '../components/CardGrid.vue';

defineProps({
  items: { type: Array, required: true },
  layout: { type: String, default: 'grid' },
});

const emit = defineEmits(['open', 'fav', 'add-pl', 'update:layout']);
</script>

<template>
  <div class="fg-view">
    <div class="fg-banner">
      <h1 class="fg-banner-title">Your favorites.</h1>
      <p class="fg-banner-sub">
        {{ items.length }} things you starred. They follow you across views.
      </p>
    </div>
    <CardGrid
      :items="items"
      :layout="layout"
      @open="emit('open', $event)"
      @fav="emit('fav', $event)"
      @add-pl="emit('add-pl', $event)"
      @update:layout="emit('update:layout', $event)"
    />
  </div>
</template>
