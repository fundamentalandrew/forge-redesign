<script setup>
defineProps({
  label: { type: String, default: 'AI summary' },
  size: { type: String, default: 'sm' },
});
</script>

<template>
  <span :class="['fg-ai-marker', { 'fg-ai-marker-lg': size === 'lg' }]">
    <svg
      width="10"
      height="10"
      viewBox="0 0 12 12"
    >
      <path
        d="M6 1 L7.2 4.8 L11 6 L7.2 7.2 L6 11 L4.8 7.2 L1 6 L4.8 4.8 Z"
        fill="currentColor"
      />
    </svg>
    {{ label }}
  </span>
</template>
