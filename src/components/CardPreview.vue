<script setup>
import { computed, h } from 'vue';
import { renderPromptPreview, renderCodePreview } from '../utils/syntax.js';

const props = defineProps({
  item: { type: Object, required: true },
});

const promptParts = computed(() => renderPromptPreview(props.item.body || ''));
const codeParts = computed(() => renderCodePreview(props.item.body || ''));
const varsCount = computed(
  () => ((props.item.body || '').match(/\{\{[A-Za-z0-9_]+\}\}/g) || []).length,
);
const lineCount = computed(() => (props.item.body || '').split('\n').length);

const PromptParts = { render: () => promptParts.value };
const CodeParts = { render: () => codeParts.value };
</script>

<template>
  <div v-if="item.type === 'link'" class="fg-preview fg-preview-article">
    <div class="fg-prev-stripes" aria-hidden="true">
      <svg viewBox="0 0 200 100" preserveAspectRatio="none">
        <defs>
          <pattern
            :id="'hatch-' + item.id"
            width="6"
            height="6"
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(45)"
          >
            <line x1="0" y1="0" x2="0" y2="6" stroke="#5eb3ff" stroke-width="1.4" opacity="0.18" />
          </pattern>
        </defs>
        <rect width="200" height="100" :fill="'url(#hatch-' + item.id + ')'" />
      </svg>
    </div>
    <div class="fg-prev-domain">
      <span
        class="fg-prev-favicon"
        :style="{ background: '#5eb3ff22', color: '#5eb3ff' }"
      >
        {{ item.preview?.host?.[0]?.toUpperCase() }}
      </span>
      <span class="fg-prev-host">{{ item.preview?.host }}</span>
      <span class="fg-prev-readtime">{{ item.readTime }}</span>
    </div>
  </div>

  <div v-else-if="item.type === 'video'" class="fg-preview fg-preview-video">
    <div class="fg-prev-video-bg" aria-hidden="true">
      <svg viewBox="0 0 200 110" preserveAspectRatio="none">
        <defs>
          <linearGradient :id="'vg-' + item.id" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#3a1f1c" />
            <stop offset="100%" stop-color="#1f1614" />
          </linearGradient>
        </defs>
        <rect width="200" height="110" :fill="'url(#vg-' + item.id + ')'" />
        <g opacity="0.18" stroke="#ff6b6b" stroke-width="1">
          <line v-for="i in 6" :key="i" :x1="(i - 1) * 40" y1="0" :x2="(i - 1) * 40 - 30" y2="110" />
        </g>
      </svg>
    </div>
    <button class="fg-prev-play" aria-label="Play">
      <svg viewBox="0 0 24 24" width="22" height="22">
        <path d="M8 5 L19 12 L8 19 Z" fill="currentColor" />
      </svg>
    </button>
    <span class="fg-prev-duration">{{ item.duration }}</span>
  </div>

  <div v-else-if="item.type === 'prompt'" class="fg-preview fg-preview-prompt">
    <div class="fg-prev-prompt-head">
      <span class="fg-prev-promo-glyph">✱</span>
      <span>prompt</span>
      <span class="fg-prev-prompt-vars">
        {{ varsCount }} variable{{ varsCount === 1 ? '' : 's' }}
      </span>
    </div>
    <pre class="fg-prev-prompt-body"><PromptParts /></pre>
  </div>

  <div v-else-if="item.type === 'code'" class="fg-preview fg-preview-code">
    <div class="fg-prev-code-head">
      <span class="fg-prev-code-lang">{{ item.lang }}</span>
      <span class="fg-prev-code-lines">{{ lineCount }} lines</span>
    </div>
    <pre class="fg-prev-code-body"><CodeParts /></pre>
  </div>
</template>
