<script setup>
import { ref, watch, computed, nextTick } from 'vue';
import { TYPE_META, CURRENT_USER, TEAM } from '../data/items.js';
import Dialog from 'primevue/dialog';
import Avatar from './Avatar.vue';
import TypeBadge from './TypeBadge.vue';
import AiMarker from './AiMarker.vue';
import VideoDrop from './VideoDrop.vue';
import PromptInput from './PromptInput.vue';

const props = defineProps({
  open: { type: Boolean, default: false },
});
const emit = defineEmits(['update:open', 'publish']);

const TYPE_PICKER = [
  { id: 'link', label: 'Article', desc: "Paste a URL. We'll scrape, summarize, and tag it.", glyph: '↗', example: 'https://eng.linear.app/post/scaling-realtime' },
  { id: 'video', label: 'Video', desc: "Drop a recording. We'll transcribe and chapter it.", glyph: '▶', example: 'demo-friday-2026-05-12.mp4' },
  { id: 'prompt', label: 'Prompt', desc: "Paste your prompt. We'll name it and tag it.", glyph: '✱', example: 'You are an expert engineer reviewing…' },
  { id: 'code', label: 'Code', desc: 'Paste a snippet or skill. Language is auto-detected.', glyph: '<>', example: 'fn main() { /* … */ }' },
];

const step = ref('type');
const type = ref(null);
const input = ref('');
const aiData = ref(null);
const error = ref('');
const inputEl = ref(null);
const promptInputEl = ref(null);

watch(
  () => props.open,
  (v) => {
    if (!v) {
      step.value = 'type';
      type.value = null;
      input.value = '';
      aiData.value = null;
      error.value = '';
    }
  },
);

watch(step, async (s) => {
  if (s === 'input') {
    await nextTick();
    setTimeout(() => {
      inputEl.value?.focus?.();
      promptInputEl.value?.focus?.();
    }, 50);
  }
});

const cfg = computed(() => TYPE_PICKER.find((t) => t.id === type.value));
const meta = computed(() => TYPE_META[type.value]);

const stepLabels = {
  type: '1 of 3 · pick a type',
  input: '2 of 3 · the only thing we need',
  processing: 'AI is filling in the rest',
  review: '3 of 3 · review & publish',
};
const stepIndexMap = { type: 0, input: 1, processing: 2, review: 3 };

function stepHeading(t) {
  return {
    link: 'Paste a link.',
    video: 'Drop your recording.',
    prompt: 'Paste your prompt.',
    code: 'Paste your snippet.',
  }[t];
}
function stepSub(t) {
  return {
    link: "Any article, blog post, or video URL. We'll fetch the content, summarize it, and extract tags.",
    video: "MP4 or MOV up to 2GB. We'll transcribe it, generate chapters, and propose a title.",
    prompt: "The full prompt body. We'll name it, write a summary of what it's good for, and pull tags.",
    code: 'Code, a Claude Code skill, a markdown spec — anything textual. Language detected on submit.',
  }[t];
}

function pickType(t) {
  type.value = t;
  input.value = '';
  step.value = 'input';
}

function startProcess() {
  if (!input.value.trim()) {
    error.value = 'Add something to share first.';
    return;
  }
  error.value = '';
  step.value = 'processing';
  setTimeout(() => {
    aiData.value = generateAi(type.value, input.value);
    step.value = 'review';
  }, 2400);
}

function publish() {
  emit('publish', { type: type.value, ...aiData.value });
  emit('update:open', false);
}

function generateAi(t, val) {
  if (t === 'link') {
    return {
      title: 'Scaling realtime: how Linear handles 50k concurrent connections',
      summary: 'A walkthrough of the architecture: WebSocket termination at the edge, per-room sharding, and the resync protocol they use when nodes restart. Includes the bug that took them down for two hours in March.',
      tags: ['realtime', 'websockets', 'infra'],
      source: 'eng.linear.app',
      readTime: '11 min',
      raw: val,
    };
  }
  if (t === 'video') {
    return {
      title: 'Demo Friday — semantic diff in the review UI',
      summary: 'Quick demo of the semantic-diff view we shipped last week. Shows three real PRs where the regular diff misled reviewers and the semantic view caught it. Q&A in the last 6 minutes.',
      tags: ['demo', 'review-tools', 'frontend'],
      duration: '18:32',
      raw: val,
    };
  }
  if (t === 'prompt') {
    const vars = val.match(/\{\{[A-Za-z0-9_]+\}\}/g) || [];
    return {
      title: "Explain this stack trace like I've been awake for 14 hours",
      summary: "A debugging prompt that turns a stack trace + the surrounding context into a plain-English explanation, three hypotheses ranked by likelihood, and a suggested first probe. Helpful when you're tired.",
      tags: ['debugging', 'claude', 'thinking'],
      vars,
      raw: val,
    };
  }
  return {
    title: 'Small TypeScript helper for safe-walk through nested objects',
    summary: "A 12-line `get(obj, path)` helper with full type inference for dot-paths. Drop-in replacement for lodash.get when you don't want the whole library.",
    tags: ['typescript', 'utility', 'types'],
    lang: 'typescript',
    raw: val,
  };
}

function updateData(key, val) {
  aiData.value = { ...aiData.value, [key]: val };
}

function addTag() {
  const v = prompt('New tag (no #):');
  if (v) updateData('tags', [...aiData.value.tags, v.trim()]);
}
function removeTag(i) {
  updateData('tags', aiData.value.tags.filter((_, j) => j !== i));
}

const processingSteps = computed(() => ({
  link: ['Fetching page', 'Extracting main content', 'Summarizing', 'Choosing tags'],
  video: ['Uploading', 'Transcribing', 'Generating chapters', 'Summarizing & tagging'],
  prompt: ['Parsing structure', 'Detecting variables', 'Writing summary', 'Choosing tags'],
  code: ['Detecting language', 'Reading structure', 'Writing summary', 'Choosing tags'],
}[type.value] || []));

const procIdx = ref(0);
watch(step, (s) => {
  if (s === 'processing') {
    procIdx.value = 0;
    processingSteps.value.forEach((_, i) => {
      setTimeout(() => (procIdx.value = i + 1), 320 + i * 480);
    });
  }
});

function procIntro(t, val) {
  if (t === 'link') return 'Fetching ' + (val.length > 48 ? val.slice(0, 48) + '…' : val);
  if (t === 'video') return 'Transcribing ' + (val || 'your recording');
  if (t === 'prompt') return 'Reading your prompt';
  if (t === 'code') return 'Analyzing snippet';
  return '';
}
</script>

<template>
  <Dialog
    :visible="open"
    @update:visible="emit('update:open', $event)"
    modal
    :header="stepLabels[step]"
    :style="{ width: 'min(760px, 100%)' }"
    :pt="{ root: { style: 'max-height: 88vh' } }"
    :draggable="false"
  >
    <template #header>
      <div class="fg-modal-title flex flex-col gap-0.5">
        <span class="fg-modal-eyebrow">Share with the team</span>
        <span class="fg-modal-step">{{ stepLabels[step] }}</span>
      </div>
    </template>

    <div class="fg-modal-progress flex gap-1.5 pb-3">
      <span
        v-for="(s, i) in ['type', 'input', 'processing', 'review']"
        :key="s"
        :class="[
          'fg-progress-dot',
          { 'is-active': s === step, 'is-done': stepIndexMap[step] > i },
        ]"
      />
    </div>

    <!-- Step 1: type picker -->
    <div v-if="step === 'type'" class="fg-share-types">
      <p class="fg-share-intro">
        What do you have? We'll do everything else — title, summary, tags — automatically.
      </p>
      <div class="fg-share-types-grid">
        <button
          v-for="t in TYPE_PICKER"
          :key="t.id"
          class="fg-share-type"
          :style="{ '--accent': TYPE_META[t.id].color, '--accent-soft': TYPE_META[t.id].soft }"
          @click="pickType(t.id)"
        >
          <span class="fg-share-type-glyph">{{ t.glyph }}</span>
          <span class="fg-share-type-label">{{ t.label }}</span>
          <span class="fg-share-type-desc">{{ t.desc }}</span>
          <span class="fg-share-type-arrow">→</span>
        </button>
      </div>
      <div class="fg-share-foot-hint">
        <AiMarker label="" />
        All four types are processed by the same pipeline. The only difference is what you paste in step 2.
      </div>
    </div>

    <!-- Step 2: input -->
    <div v-else-if="step === 'input'" class="fg-share-input">
      <div class="fg-share-input-head">
        <span
          class="fg-share-input-badge"
          :style="{
            color: meta.color,
            background: meta.soft,
            borderColor: meta.color + '33',
          }"
        >{{ meta.glyph }} {{ meta.label }}</span>
        <button class="fg-share-back" @click="step = 'type'">← change type</button>
      </div>

      <h3 class="fg-share-input-h">{{ stepHeading(type) }}</h3>
      <p class="fg-share-input-sub">{{ stepSub(type) }}</p>

      <div v-if="type === 'link'" class="fg-share-field">
        <span class="fg-share-field-glyph">🔗</span>
        <input
          ref="inputEl"
          class="fg-share-input-el"
          :placeholder="cfg.example"
          :value="input"
          @input="input = $event.target.value"
          @keydown.enter="startProcess"
        />
      </div>

      <VideoDrop v-else-if="type === 'video'" v-model="input" />

      <PromptInput
        v-else-if="type === 'prompt'"
        ref="promptInputEl"
        v-model="input"
      />

      <div v-else-if="type === 'code'" class="fg-share-field fg-share-field-area">
        <textarea
          ref="inputEl"
          class="fg-share-textarea"
          :placeholder="cfg.example"
          :value="input"
          rows="12"
          @input="input = $event.target.value"
        />
        <div class="fg-share-field-foot">
          <span>{{ input.length }} chars</span>
          <span>Language auto-detects</span>
        </div>
      </div>

      <div v-if="error" class="fg-share-error">{{ error }}</div>

      <div class="fg-share-actions">
        <span class="fg-share-hint">
          <AiMarker label="" />
          Title, summary, and tags come from AI on the next step. You can edit them before publishing.
        </span>
        <button
          class="fg-btn fg-btn-primary"
          :disabled="!input.trim()"
          @click="startProcess"
        >
          Continue <span class="fg-kbd">↵</span>
        </button>
      </div>
    </div>

    <!-- Step 3: processing -->
    <div v-else-if="step === 'processing'" class="fg-share-processing">
      <div class="fg-share-spinner">
        <svg viewBox="0 0 48 48" width="48" height="48">
          <circle cx="24" cy="24" r="18" fill="none" stroke="#2a2722" stroke-width="3" />
          <path
            d="M24 6 a18 18 0 0 1 18 18"
            fill="none"
            stroke="#ff7a45"
            stroke-width="3"
            stroke-linecap="round"
          >
            <animateTransform
              attributeName="transform"
              type="rotate"
              from="0 24 24"
              to="360 24 24"
              dur="1.2s"
              repeatCount="indefinite"
            />
          </path>
        </svg>
      </div>
      <h3 class="fg-share-proc-title">Working on it…</h3>
      <p class="fg-share-proc-sub">{{ procIntro(type, input) }}</p>

      <div class="fg-share-proc-steps">
        <div
          v-for="(s, i) in processingSteps"
          :key="i"
          :class="[
            'fg-share-proc-step',
            { 'is-done': i < procIdx, 'is-active': i === procIdx },
          ]"
        >
          <span class="fg-share-proc-check">{{ i < procIdx ? '✓' : i === procIdx ? '·' : '' }}</span>
          <span>{{ s }}</span>
        </div>
      </div>
    </div>

    <!-- Step 4: review -->
    <div v-else-if="step === 'review'" class="fg-share-review">
      <div class="fg-share-review-banner">
        <AiMarker label="AI did the heavy lifting" size="lg" />
        <span class="fg-share-review-banner-sub">Tweak anything below. Everything is editable.</span>
      </div>

      <div class="fg-share-review-grid">
        <div class="fg-share-review-main">
          <div class="fg-field-row">
            <div class="fg-field-label">Type</div>
            <span>
              <span
                class="fg-typebadge"
                :style="{
                  color: meta.color,
                  background: meta.soft,
                  borderColor: meta.color + '33',
                }"
              >{{ meta.glyph }} {{ meta.label }}</span>
            </span>
          </div>

          <div class="fg-field-row">
            <div class="fg-field-label">Title <span class="fg-field-ai">✦ AI</span></div>
            <input
              class="fg-field"
              :value="aiData.title"
              @input="updateData('title', $event.target.value)"
            />
          </div>

          <div class="fg-field-row">
            <div class="fg-field-label">Summary <span class="fg-field-ai">✦ AI</span></div>
            <textarea
              class="fg-field fg-field-area"
              :value="aiData.summary"
              rows="4"
              @input="updateData('summary', $event.target.value)"
            />
          </div>

          <div class="fg-field-row">
            <div class="fg-field-label">Tags <span class="fg-field-ai">✦ AI</span></div>
            <div class="fg-tag-edit">
              <span v-for="(t, i) in aiData.tags" :key="i" class="fg-tag is-active">
                <span class="fg-tag-hash">#</span>{{ t }}
                <button class="fg-tag-x" @click="removeTag(i)">×</button>
              </span>
              <button class="fg-tag-add" @click="addTag">+ add tag</button>
            </div>
          </div>

          <div v-if="type === 'video'" class="fg-field-row">
            <div class="fg-field-label">Duration</div>
            <span class="fg-field-static">{{ aiData.duration }}</span>
          </div>
          <div v-if="type === 'link'" class="fg-field-row">
            <div class="fg-field-label">Source</div>
            <span class="fg-field-static">{{ aiData.source }} · {{ aiData.readTime }} read</span>
          </div>
          <div v-if="type === 'prompt' && aiData.vars?.length > 0" class="fg-field-row">
            <div class="fg-field-label">Detected variables</div>
            <div class="fg-tag-edit">
              <code v-for="v in aiData.vars" :key="v" class="fg-detail-var">{{ v }}</code>
            </div>
          </div>
          <div v-if="type === 'code'" class="fg-field-row">
            <div class="fg-field-label">Language</div>
            <span class="fg-field-static">{{ aiData.lang }}</span>
          </div>
        </div>

        <aside class="fg-share-review-side">
          <div class="fg-share-preview-title">Preview</div>
          <div class="fg-share-preview-card">
            <TypeBadge :type="type" />
            <div class="fg-share-preview-card-title">{{ aiData.title }}</div>
            <div class="fg-share-preview-card-summary">{{ aiData.summary }}</div>
            <div class="fg-share-preview-card-tags">
              <span v-for="t in aiData.tags" :key="t" class="fg-card-tag">#{{ t }}</span>
            </div>
            <div class="fg-share-preview-card-foot">
              <Avatar :handle="'yara'" :size="20" />
              <span>{{ TEAM[CURRENT_USER].name.split(' ')[0] }}</span>
              <span class="fg-row-dot">·</span>
              <span>just now</span>
            </div>
          </div>
        </aside>
      </div>

      <div class="fg-share-actions">
        <button class="fg-btn" @click="step = 'input'">← back</button>
        <button class="fg-btn fg-btn-primary" @click="publish">
          Publish to team ✓
        </button>
      </div>
    </div>
  </Dialog>
</template>
