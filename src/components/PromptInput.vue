<script setup>
import { computed, ref, watch, nextTick } from 'vue';

const props = defineProps({
  modelValue: { type: String, default: '' },
});
const emit = defineEmits(['update:modelValue']);

const ta = ref(null);

const detected = computed(() => {
  const m = (props.modelValue || '').match(/\{\{[A-Za-z0-9_]+\}\}/g) || [];
  return Array.from(new Set(m)).map((v) => v.slice(2, -2));
});

defineExpose({ focus: () => ta.value?.focus() });

function addVariable() {
  const el = ta.value;
  if (!el) return;
  const start = el.selectionStart;
  const end = el.selectionEnd;
  const selected = props.modelValue.slice(start, end).trim();
  const hadSelection = !!selected;
  let name;
  if (hadSelection) {
    name = selected.toUpperCase().replace(/[^A-Z0-9_]/g, '_').replace(/_+/g, '_').replace(/^_|_$/g, '') || 'INPUT';
    let candidate = name;
    let n = 2;
    while (detected.value.includes(candidate)) {
      candidate = name + '_' + n;
      n++;
    }
    name = candidate;
  } else {
    name = 'NAME';
    let n = 2;
    while (detected.value.includes(name)) {
      name = 'NAME_' + n;
      n++;
    }
  }
  const token = '{{' + name + '}}';
  const before = props.modelValue.slice(0, start);
  const after = props.modelValue.slice(end);
  emit('update:modelValue', before + token + after);
  nextTick(() => {
    const node = ta.value;
    if (!node) return;
    node.focus();
    if (hadSelection) {
      const pos = start + token.length;
      node.setSelectionRange(pos, pos);
    } else {
      const nameStart = start + 2;
      node.setSelectionRange(nameStart, nameStart + name.length);
    }
  });
}

function insertSpecific(name) {
  const el = ta.value;
  if (!el) return;
  const start = el.selectionStart;
  const end = el.selectionEnd;
  const before = props.modelValue.slice(0, start);
  const after = props.modelValue.slice(end);
  const text = '{{' + name + '}}';
  emit('update:modelValue', before + text + after);
  nextTick(() => {
    el.focus();
    const pos = start + text.length;
    el.setSelectionRange(pos, pos);
  });
}

function onKeyDown(e) {
  if ((e.metaKey || e.ctrlKey) && e.shiftKey && (e.key === 'V' || e.key === 'v')) {
    e.preventDefault();
    addVariable();
  }
}

function countOf(v) {
  return ((props.modelValue || '').match(new RegExp('\\{\\{' + v + '\\}\\}', 'g')) || [])
    .length;
}

const OPEN_BRACES = '{{ }}';
const NAME_TOKEN = '{{NAME}}';
const LIKE_TOKEN = '{{LIKE_THIS}}';
function wrapVar(v) {
  return '{{' + v + '}}';
}
</script>

<template>
  <div class="fg-prompt-input">
    <div class="fg-prompt-input-main">
      <div class="fg-prompt-input-toolbar">
        <button type="button" class="fg-prompt-tool" @click="addVariable">
          <span class="fg-prompt-tool-glyph">{{ OPEN_BRACES }}</span>
          <span>Make variable</span>
          <span class="fg-kbd">⌘⇧V</span>
        </button>
        <span class="fg-prompt-input-hint">
          Drops a <code>{{ NAME_TOKEN }}</code> token at your cursor — the name is pre-selected so you can just type to rename. Or highlight text first and click to convert it.
        </span>
      </div>
      <div class="fg-share-field fg-share-field-area fg-prompt-textarea-wrap">
        <textarea
          ref="ta"
          class="fg-share-textarea fg-prompt-textarea"
          :placeholder="'You are an expert engineer. Given the input below…\n\nInput: {{INPUT}}\nContext: {{CONTEXT}}'"
          :value="modelValue"
          rows="10"
          spellcheck="false"
          @input="emit('update:modelValue', $event.target.value)"
          @keydown="onKeyDown"
        />
        <div class="fg-share-field-foot">
          <span>{{ (modelValue || '').length }} chars</span>
          <span>{{ detected.length }} variable{{ detected.length === 1 ? '' : 's' }} detected</span>
        </div>
      </div>
    </div>

    <aside class="fg-prompt-vars">
      <div class="fg-prompt-vars-head">
        <span class="fg-prompt-vars-title">Variables</span>
        <span class="fg-prompt-vars-count">{{ detected.length }}</span>
      </div>
      <div v-if="detected.length === 0" class="fg-prompt-vars-empty">
        <div class="fg-prompt-vars-empty-glyph">{{ OPEN_BRACES }}</div>
        <div class="fg-prompt-vars-empty-title">No variables yet.</div>
        <div class="fg-prompt-vars-empty-sub">
          Wrap any input in <code>{{ LIKE_TOKEN }}</code>, or use the button.
        </div>
        <div class="fg-prompt-vars-empty-presets">
          <span>Quick add:</span>
          <button
            v-for="n in ['INPUT', 'CONTEXT', 'EXAMPLE']"
            :key="n"
            type="button"
            class="fg-prompt-var-preset"
            @click="insertSpecific(n)"
          >{{ wrapVar(n) }}</button>
        </div>
      </div>
      <div v-else class="fg-prompt-vars-list">
        <div v-for="v in detected" :key="v" class="fg-prompt-var-row">
          <code class="fg-prompt-var-chip">{{ v }}</code>
          <span class="fg-prompt-var-count">{{ countOf(v) }}×</span>
        </div>
        <div class="fg-prompt-vars-foot">
          These will become input fields when the team runs the prompt.
        </div>
      </div>
    </aside>
  </div>
</template>
