<script setup>
import { computed, ref, h } from 'vue';
import { renderPromptPreview, renderFilledPreview } from '../utils/syntax.js';
import AiMarker from './AiMarker.vue';

const props = defineProps({
  body: { type: String, default: '' },
  itemId: { type: String, required: true },
});

const vars = computed(() => {
  const m = (props.body || '').match(/\{\{[A-Za-z0-9_]+\}\}/g) || [];
  return Array.from(new Set(m)).map((v) => v.slice(2, -2));
});

const values = ref({});
const tab = ref('inputs');
const running = ref(false);
const output = ref('');
const error = ref('');

function setVar(name, val) {
  values.value = { ...values.value, [name]: val };
}

const filled = computed(() => {
  let out = props.body || '';
  vars.value.forEach((v) => {
    const re = new RegExp('\\{\\{' + v + '\\}\\}', 'g');
    out = out.replace(re, values.value[v] ? values.value[v] : '{{' + v + '}}');
  });
  return out;
});

const filledCount = computed(
  () => vars.value.filter((v) => (values.value[v] || '').trim()).length,
);
const allFilled = computed(
  () => vars.value.length === 0 || filledCount.value === vars.value.length,
);
const varsCountLabel = computed(() => {
  if (vars.value.length === 0) return 'No variables';
  const plural = vars.value.length === 1 ? '' : 's';
  return `${filledCount.value} of ${vars.value.length} variable${plural} filled`;
});

const PromptBody = { render: () => renderPromptPreview(props.body) };
const FilledBody = {
  render: () => renderFilledPreview(props.body, values.value),
};

async function run() {
  if (!allFilled.value) {
    error.value = 'Fill in every variable first.';
    return;
  }
  error.value = '';
  running.value = true;
  tab.value = 'output';
  output.value = '';
  try {
    if (window.claude && window.claude.complete) {
      output.value = await window.claude.complete(filled.value);
    } else {
      await new Promise((r) => setTimeout(r, 800));
      output.value = '(Demo) Connect window.claude.complete to run this prompt against Claude.\n\nFilled prompt:\n\n' + filled.value;
    }
  } catch (e) {
    output.value = '';
    error.value = "Couldn't reach the model. " + (e?.message || '');
  } finally {
    running.value = false;
  }
}

function copy(text) {
  navigator.clipboard?.writeText(text);
}

function varCountFor(v) {
  return (values.value[v] || '').split('\n').length || 1;
}

function wrapVar(v) {
  return '{{' + v + '}}';
}
</script>

<template>
  <div class="fg-runner" :id="'fg-runner-' + itemId">
    <div class="fg-runner-head">
      <div class="fg-runner-head-left">
        <span class="fg-runner-eyebrow">The prompt</span>
        <span class="fg-runner-vars-count">{{ varsCountLabel }}</span>
      </div>
      <button class="fg-runner-copy" @click="copy(body)">⧉ Copy template</button>
    </div>

    <pre class="fg-runner-body"><PromptBody /></pre>

    <div class="fg-runner-try">
      <div class="fg-runner-try-head">
        <h3 class="fg-runner-try-title">
          <span class="fg-runner-try-glyph">▷</span> Try this prompt
        </h3>
        <div class="fg-runner-tabs">
          <button
            :class="['fg-runner-tab', { 'is-active': tab === 'inputs' }]"
            @click="tab = 'inputs'"
          >
            Inputs
            <span v-if="vars.length" class="fg-runner-tab-count">{{ vars.length }}</span>
          </button>
          <button
            :class="['fg-runner-tab', { 'is-active': tab === 'filled' }]"
            @click="tab = 'filled'"
          >Filled prompt</button>
          <button
            :class="['fg-runner-tab', { 'is-active': tab === 'output' }]"
            @click="tab = 'output'"
          >Output{{ output ? ' ✓' : '' }}</button>
        </div>
      </div>

      <div v-if="tab === 'inputs'" class="fg-runner-inputs">
        <div v-if="vars.length === 0" class="fg-runner-no-vars">
          <div>This prompt has no variables — just run it as-is.</div>
        </div>
        <template v-else>
          <div v-for="v in vars" :key="v" class="fg-runner-input-row">
            <div class="fg-runner-input-label">
              <code class="fg-detail-var">{{ wrapVar(v) }}</code>
              <span
                v-if="(values[v] || '').trim()"
                class="fg-runner-filled-tag"
              >✓ filled</span>
            </div>
            <textarea
              class="fg-runner-input"
              :placeholder="'Value for ' + v + '…'"
              :value="values[v] || ''"
              :rows="Math.max(2, Math.min(6, varCountFor(v)))"
              @input="setVar(v, $event.target.value)"
            />
          </div>
        </template>
      </div>

      <div v-else-if="tab === 'filled'" class="fg-runner-filled-wrap">
        <pre class="fg-runner-filled"><FilledBody /></pre>
        <button
          class="fg-runner-copy fg-runner-copy-inline"
          @click="copy(filled)"
        >⧉ Copy filled prompt</button>
      </div>

      <div v-else class="fg-runner-output-wrap">
        <div v-if="running" class="fg-runner-running">
          <svg viewBox="0 0 40 40" width="20" height="20">
            <circle cx="20" cy="20" r="14" fill="none" stroke="#322e28" stroke-width="3" />
            <path
              d="M20 6 a14 14 0 0 1 14 14"
              fill="none"
              stroke="#ff7a45"
              stroke-width="3"
              stroke-linecap="round"
            >
              <animateTransform
                attributeName="transform"
                type="rotate"
                from="0 20 20"
                to="360 20 20"
                dur="1s"
                repeatCount="indefinite"
              />
            </path>
          </svg>
          <span>Running with Claude…</span>
        </div>
        <div
          v-else-if="!output && !error"
          class="fg-runner-output-empty"
        >
          <div class="fg-runner-output-empty-glyph">↑</div>
          <div>Press "Run with Claude" to see the output here.</div>
        </div>
        <div v-if="error" class="fg-runner-output-error">{{ error }}</div>
        <div v-if="output" class="fg-runner-output">
          <div class="fg-runner-output-head">
            <AiMarker label="Claude · Haiku 4.5" />
            <button class="fg-runner-copy fg-runner-copy-inline" @click="copy(output)">
              ⧉ Copy output
            </button>
          </div>
          <div class="fg-runner-output-body">{{ output }}</div>
        </div>
      </div>

      <div class="fg-runner-foot">
        <span v-if="error && tab !== 'output'" class="fg-runner-err-inline">{{ error }}</span>
        <span class="fg-runner-foot-hint">
          <AiMarker label="" />
          Runs against Claude Haiku · output capped at 1024 tokens
        </span>
        <button
          class="fg-btn fg-btn-primary"
          :disabled="running || !allFilled"
          @click="run"
        >
          {{ running ? 'Running…' : '▷ Run with Claude' }}
        </button>
      </div>
    </div>
  </div>
</template>
