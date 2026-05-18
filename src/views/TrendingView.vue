<script setup>
import { computed } from 'vue';
import { TEAM, TYPE_META } from '../data/items.js';
import SectionBanner from '../components/SectionBanner.vue';
import AppSection from '../components/AppSection.vue';
import CardGrid from '../components/CardGrid.vue';
import Avatar from '../components/Avatar.vue';
import TypeBadge from '../components/TypeBadge.vue';

const props = defineProps({
  items: { type: Array, required: true },
  layout: { type: String, default: 'grid' },
});

const emit = defineEmits(['open', 'fav', 'add-pl', 'update:layout']);

const ranked = computed(() =>
  [...props.items]
    .map((i) => ({ ...i, score: i.favs * Math.max(1, 10 - i.addedDays) }))
    .sort((a, b) => b.score - a.score),
);
const top3 = computed(() => ranked.value.slice(0, 3));
const rest = computed(() => ranked.value.slice(3));
</script>

<template>
  <div class="fg-view">
    <SectionBanner
      title="Trending this week."
      sub="What the team keeps coming back to. Ranked by favorites & views from the last 7 days."
    />

    <AppSection title="Top of the week" hint="Ranked by engagement">
      <div class="fg-podium">
        <button
          v-for="(it, i) in top3"
          :key="it.id"
          :class="['fg-podium-card', 'fg-podium-' + (i + 1)]"
          :style="{ '--accent': TYPE_META[it.type].color }"
          @click="emit('open', it)"
        >
          <div class="fg-podium-rank">#{{ i + 1 }}</div>
          <div class="fg-podium-meta">
            <TypeBadge :type="it.type" />
            <span class="fg-podium-score">★ {{ it.favs }} · {{ it.views }} views</span>
          </div>
          <div class="fg-podium-title">{{ it.title }}</div>
          <div class="fg-podium-foot">
            <Avatar :handle="it.author" :size="20" />
            <span>{{ TEAM[it.author].name.split(' ')[0] }}</span>
          </div>
        </button>
      </div>
    </AppSection>

    <AppSection title="Rising" hint="Climbing fast">
      <CardGrid
        :items="rest"
        :layout="layout"
        @open="emit('open', $event)"
        @fav="emit('fav', $event)"
        @add-pl="emit('add-pl', $event)"
        @update:layout="emit('update:layout', $event)"
      />
    </AppSection>
  </div>
</template>
