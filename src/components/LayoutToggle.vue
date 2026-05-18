<script setup>
defineProps({
  layout: { type: String, default: 'grid' },
});
defineEmits(['update:layout']);
</script>

<template>
  <div
    class="fg-layout-toggle"
    role="tablist"
    aria-label="View layout"
  >
    <button
      type="button"
      :class="['fg-layout-btn', { 'is-active': layout === 'grid' }]"
      :aria-pressed="layout === 'grid'"
      title="Card grid"
      @click="$emit('update:layout', 'grid')"
    >
      <svg
        width="14"
        height="14"
        viewBox="0 0 16 16"
        fill="none"
        stroke="currentColor"
        stroke-width="1.5"
        stroke-linecap="round"
        stroke-linejoin="round"
      >
        <rect x="2" y="2" width="5" height="5" rx="0.8" />
        <rect x="9" y="2" width="5" height="5" rx="0.8" />
        <rect x="2" y="9" width="5" height="5" rx="0.8" />
        <rect x="9" y="9" width="5" height="5" rx="0.8" />
      </svg>
    </button>
    <button
      type="button"
      :class="['fg-layout-btn', { 'is-active': layout === 'list' }]"
      :aria-pressed="layout === 'list'"
      title="List"
      @click="$emit('update:layout', 'list')"
    >
      <svg
        width="14"
        height="14"
        viewBox="0 0 16 16"
        fill="none"
        stroke="currentColor"
        stroke-width="1.5"
        stroke-linecap="round"
      >
        <line x1="2" y1="4" x2="14" y2="4" />
        <line x1="2" y1="8" x2="14" y2="8" />
        <line x1="2" y1="12" x2="14" y2="12" />
      </svg>
    </button>
  </div>
</template>
