<script setup>
import { computed, h } from 'vue';
import { TEAM, TYPE_META } from '../data/items.js';
import { renderCodePreview } from '../utils/syntax.js';
import Avatar from '../components/Avatar.vue';
import TypeBadge from '../components/TypeBadge.vue';
import AiMarker from '../components/AiMarker.vue';
import PromptRunner from '../components/PromptRunner.vue';

const props = defineProps({
  item: { type: Object, required: true },
  items: { type: Array, required: true },
  isFav: { type: Function, required: true },
});

const emit = defineEmits(['back', 'open', 'fav', 'add-pl']);

const meta = computed(() => TYPE_META[props.item.type]);
const author = computed(() => TEAM[props.item.author]);
const related = computed(() =>
  props.items
    .filter(
      (x) =>
        x.id !== props.item.id &&
        x.tags.some((t) => props.item.tags.includes(t)),
    )
    .slice(0, 4),
);

const CodeBody = {
  props: ['body'],
  render() {
    return renderCodePreview(this.body);
  },
};

function focusRunnerInput() {
  const el = document.getElementById('fg-runner-' + props.item.id);
  if (el) {
    const first = el.querySelector('textarea, input');
    first?.focus();
  }
}
</script>

<template>
  <div
    class="fg-view fg-detail"
    :style="{ '--accent': meta.color, '--accent-soft': meta.soft }"
  >
    <button class="fg-back" @click="emit('back')">← back</button>

    <div class="fg-detail-head">
      <TypeBadge :type="item.type" />
      <h1 class="fg-detail-title">{{ item.title }}</h1>
      <div class="fg-detail-meta">
        <Avatar :handle="item.author" :size="28" />
        <span><b>{{ author.name }}</b></span>
        <span class="fg-row-dot">·</span>
        <span>shared {{ item.ts }} ago</span>
        <span class="fg-row-dot">·</span>
        <span>{{ item.views }} views</span>
      </div>
      <div class="fg-detail-actions">
        <button
          :class="['fg-btn', { 'is-on': isFav(item.id) }]"
          @click="emit('fav', item.id)"
        >
          {{ isFav(item.id) ? '★ Favorited' : '☆ Favorite' }}
          <span class="fg-btn-meta">{{ item.favs + (isFav(item.id) ? 1 : 0) }}</span>
        </button>
        <button class="fg-btn" @click="emit('add-pl', item.id)">+ Add to playlist</button>
        <button v-if="item.type === 'link'" class="fg-btn fg-btn-primary">Open original ↗</button>
        <button v-else-if="item.type === 'video'" class="fg-btn fg-btn-primary">▶ Play video</button>
        <button v-else-if="item.type === 'prompt'" class="fg-btn fg-btn-primary" @click="focusRunnerInput">▷ Try it</button>
        <button v-else-if="item.type === 'code'" class="fg-btn fg-btn-primary">Copy code</button>
      </div>
    </div>

    <div class="fg-detail-grid">
      <div class="fg-detail-main">
        <div class="fg-detail-summary">
          <div class="fg-detail-summary-head">
            <AiMarker label="AI-generated summary" size="lg" />
            <span class="fg-detail-sum-hint">Regenerate</span>
          </div>
          <p>{{ item.summary }}</p>
        </div>

        <div v-if="item.type === 'video'" class="fg-detail-video">
          <div class="fg-detail-video-frame">
            <svg viewBox="0 0 800 450" preserveAspectRatio="none" width="100%" height="100%">
              <defs>
                <linearGradient id="dvg" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stop-color="#3a1f1c" />
                  <stop offset="100%" stop-color="#1a1311" />
                </linearGradient>
              </defs>
              <rect width="800" height="450" fill="url(#dvg)" />
            </svg>
            <button class="fg-detail-play">
              <svg viewBox="0 0 32 32" width="36" height="36">
                <path d="M10 6 L26 16 L10 26 Z" fill="currentColor" />
              </svg>
            </button>
            <span class="fg-detail-dur">{{ item.duration }}</span>
          </div>
          <div class="fg-detail-transcript">
            <div class="fg-detail-transcript-head">
              <AiMarker label="AI transcript" />
              <span class="fg-detail-sum-hint">Jump to chapters</span>
            </div>
            <p class="fg-detail-transcript-body">"{{ item.transcript }}"</p>
            <div class="fg-detail-chapters">
              <div class="fg-chapter"><span>00:00</span><span>Why this refactor</span></div>
              <div class="fg-chapter"><span>04:12</span><span>Scoping with claude.md</span></div>
              <div class="fg-chapter"><span>11:38</span><span>The three rejected suggestions</span></div>
              <div class="fg-chapter"><span>18:50</span><span>The version that fit</span></div>
            </div>
          </div>
        </div>

        <PromptRunner
          v-else-if="item.type === 'prompt'"
          :body="item.body"
          :item-id="item.id"
        />

        <div v-else-if="item.type === 'code'" class="fg-detail-body-block">
          <div class="fg-detail-body-head">
            <span>{{ item.lang }} · {{ item.body.split('\n').length }} lines</span>
            <span class="fg-detail-sum-hint">Copy</span>
          </div>
          <pre class="fg-detail-code"><CodeBody :body="item.body" /></pre>
        </div>

        <div v-else-if="item.type === 'link'" class="fg-detail-link">
          <div class="fg-detail-link-head">
            <span
              class="fg-prev-favicon"
              :style="{ background: '#5eb3ff22', color: '#5eb3ff' }"
            >{{ item.preview?.host?.[0]?.toUpperCase() }}</span>
            <div class="fg-detail-link-meta">
              <div class="fg-detail-link-host">{{ item.preview?.host }}</div>
              <div class="fg-detail-link-read">{{ item.readTime }} read</div>
            </div>
            <button class="fg-btn fg-btn-primary">Open original ↗</button>
          </div>
          <div class="fg-detail-link-body">
            <div class="fg-detail-body-head">
              <span>AI-extracted highlights</span>
              <span class="fg-detail-sum-hint">Read on source</span>
            </div>
            <p>{{ item.body || item.summary }}</p>
          </div>
        </div>

        <div class="fg-detail-tags">
          <span v-for="t in item.tags" :key="t" class="fg-tag">
            <span class="fg-tag-hash">#</span>{{ t }}
          </span>
        </div>
      </div>

      <aside class="fg-detail-side">
        <div class="fg-side-block">
          <div class="fg-side-block-title">Shared by</div>
          <div class="fg-side-shared-by">
            <Avatar :handle="item.author" :size="36" />
            <div>
              <div class="fg-side-name">{{ author.name }}</div>
              <div class="fg-side-handle">@{{ author.handle }}</div>
            </div>
          </div>
        </div>
        <div class="fg-side-block">
          <div class="fg-side-block-title">Related</div>
          <div class="fg-side-related">
            <div v-if="related.length === 0" class="fg-side-empty">Nothing related yet.</div>
            <button
              v-for="r in related"
              :key="r.id"
              class="fg-side-related-item"
              @click="emit('open', r)"
            >
              <span
                class="fg-side-related-glyph"
                :style="{
                  background: TYPE_META[r.type].soft,
                  color: TYPE_META[r.type].color,
                }"
              >{{ TYPE_META[r.type].glyph }}</span>
              <span class="fg-side-related-title">{{ r.title }}</span>
            </button>
          </div>
        </div>
        <div class="fg-side-block">
          <div class="fg-side-block-title">Stats</div>
          <div class="fg-side-stats">
            <div class="fg-side-stat"><span>Views</span><b>{{ item.views }}</b></div>
            <div class="fg-side-stat">
              <span>Favorites</span>
              <b>{{ item.favs + (isFav(item.id) ? 1 : 0) }}</b>
            </div>
            <div class="fg-side-stat"><span>In playlists</span><b>3</b></div>
          </div>
        </div>
      </aside>
    </div>
  </div>
</template>
