<script setup>
import { computed } from 'vue';
import { TEAM, TYPE_META } from '../data/items.js';
import Avatar from './Avatar.vue';
import TypeBadge from './TypeBadge.vue';
import AiMarker from './AiMarker.vue';
import CardPreview from './CardPreview.vue';

const props = defineProps({
  item: { type: Object, required: true },
  isFav: { type: Boolean, default: false },
});

const emit = defineEmits(['open', 'fav', 'add-pl']);

const meta = computed(() => TYPE_META[props.item.type]);
const author = computed(() => TEAM[props.item.author]);
</script>

<template>
  <article
    :class="['fg-card', 'fg-card-' + item.type]"
    :style="{ '--accent': meta.color, '--accent-soft': meta.soft }"
    @click="emit('open', item)"
  >
    <CardPreview :item="item" />

    <div class="fg-card-body">
      <div class="fg-card-meta-top">
        <TypeBadge :type="item.type" />
        <span class="fg-card-ts">{{ item.ts }} ago</span>
      </div>

      <h3 class="fg-card-title">{{ item.title }}</h3>

      <div class="fg-card-summary">
        <AiMarker />
        <p>{{ item.summary }}</p>
      </div>

      <div class="fg-card-tags">
        <span v-for="t in item.tags.slice(0, 4)" :key="t" class="fg-card-tag">#{{ t }}</span>
      </div>

      <div class="fg-card-foot">
        <div class="fg-card-author">
          <Avatar :handle="item.author" :size="20" />
          <span class="fg-card-author-name">{{ author.name.split(' ')[0] }}</span>
        </div>
        <div class="fg-card-actions">
          <button
            :class="['fg-card-act', { 'is-on': isFav }]"
            :title="isFav ? 'Unfavorite' : 'Favorite'"
            @click.stop="emit('fav', item.id)"
          >
            <span class="fg-act-glyph">{{ isFav ? '★' : '☆' }}</span>
            <span>{{ item.favs + (isFav ? 1 : 0) }}</span>
          </button>
          <button
            class="fg-card-act"
            title="Add to playlist"
            @click.stop="emit('add-pl', item.id)"
          >
            <span class="fg-act-glyph">+</span>
            <span>save</span>
          </button>
        </div>
      </div>
    </div>
  </article>
</template>
