// Share flow modal: type picker → minimal input → AI autofill review → confirm.

const { useState: useStateS, useEffect: useEffectS, useRef: useRefS, useMemo: useMemoS } = React;

const TYPE_PICKER = [
  { id: 'link',   label: 'Article',  desc: 'Paste a URL. We\'ll scrape, summarize, and tag it.',  glyph: '↗',  example: 'https://eng.linear.app/post/scaling-realtime' },
  { id: 'video',  label: 'Video',    desc: 'Drop a recording. We\'ll transcribe and chapter it.', glyph: '▶',  example: 'demo-friday-2026-05-12.mp4' },
  { id: 'prompt', label: 'Prompt',   desc: 'Paste your prompt. We\'ll name it and tag it.',       glyph: '✱',  example: 'You are an expert engineer reviewing…' },
  { id: 'code',   label: 'Code',     desc: 'Paste a snippet or skill. Language is auto-detected.',glyph: '<>', example: 'fn main() { /* … */ }' },
];

function ShareFlow({ open, onClose, onPublish }) {
  const [step, setStep] = useStateS('type'); // type → input → processing → review
  const [type, setType] = useStateS(null);
  const [input, setInput] = useStateS('');
  const [aiData, setAiData] = useStateS(null);
  const [error, setError] = useStateS('');
  const inputRef = useRefS(null);

  useEffectS(() => {
    if (!open) { setStep('type'); setType(null); setInput(''); setAiData(null); setError(''); }
  }, [open]);

  useEffectS(() => {
    if (step === 'input' && inputRef.current) {
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [step]);

  function pickType(t) {
    setType(t);
    setInput('');
    setStep('input');
  }

  function startProcess() {
    if (!input.trim()) { setError('Add something to share first.'); return; }
    setError('');
    setStep('processing');
    // simulate AI autofill
    setTimeout(() => {
      const generated = generateAi(type, input);
      setAiData(generated);
      setStep('review');
    }, 2400);
  }

  function publish() {
    onPublish({ type, ...aiData });
    onClose();
  }

  if (!open) return null;

  return (
    <div className="fg-modal-scrim" onClick={onClose}>
      <div className="fg-modal" onClick={e => e.stopPropagation()} data-screen-label="08 Share flow">
        <div className="fg-modal-head">
          <div className="fg-modal-title">
            <span className="fg-modal-eyebrow">Share with the team</span>
            <span className="fg-modal-step">{stepLabel(step)}</span>
          </div>
          <button className="fg-modal-x" onClick={onClose} aria-label="Close">×</button>
        </div>

        <div className="fg-modal-progress">
          {['type', 'input', 'processing', 'review'].map((s, i) => (
            <span key={s} className={"fg-progress-dot" + (s === step ? " is-active" : "") + (stepIndex(step) > i ? " is-done" : "")}></span>
          ))}
        </div>

        <div className="fg-modal-body">
          {step === 'type' && <TypePicker onPick={pickType} />}
          {step === 'input' && <InputStep type={type} input={input} setInput={setInput} onNext={startProcess} onBack={() => setStep('type')} inputRef={inputRef} error={error} />}
          {step === 'processing' && <ProcessingStep type={type} input={input} />}
          {step === 'review' && <ReviewStep type={type} input={input} data={aiData} setData={setAiData} onBack={() => setStep('input')} onPublish={publish} />}
        </div>
      </div>
    </div>
  );
}

function stepLabel(s) {
  return { type: '1 of 3 · pick a type', input: '2 of 3 · the only thing we need', processing: 'AI is filling in the rest', review: '3 of 3 · review & publish' }[s];
}
function stepIndex(s) { return { type: 0, input: 1, processing: 2, review: 3 }[s]; }

// ─────────────────────────── Type picker
function TypePicker({ onPick }) {
  return (
    <div className="fg-share-types">
      <p className="fg-share-intro">What do you have? We'll do everything else — title, summary, tags — automatically.</p>
      <div className="fg-share-types-grid">
        {TYPE_PICKER.map(t => {
          const m = TYPE_META[t.id];
          return (
            <button key={t.id} className="fg-share-type" onClick={() => onPick(t.id)} style={{ '--accent': m.color, '--accent-soft': m.soft }}>
              <span className="fg-share-type-glyph">{t.glyph}</span>
              <span className="fg-share-type-label">{t.label}</span>
              <span className="fg-share-type-desc">{t.desc}</span>
              <span className="fg-share-type-arrow">→</span>
            </button>
          );
        })}
      </div>
      <div className="fg-share-foot-hint">
        <span className="fg-ai-marker">✦</span> All four types are processed by the same pipeline. The only difference is what you paste in step 2.
      </div>
    </div>
  );
}

// ─────────────────────────── Input step
function InputStep({ type, input, setInput, onNext, onBack, inputRef, error }) {
  const meta = TYPE_META[type];
  const cfg = TYPE_PICKER.find(t => t.id === type);

  return (
    <div className="fg-share-input">
      <div className="fg-share-input-head">
        <span className="fg-share-input-badge" style={{ color: meta.color, background: meta.soft, borderColor: meta.color + '33' }}>{meta.glyph} {meta.label}</span>
        <button className="fg-share-back" onClick={onBack}>← change type</button>
      </div>

      <h3 className="fg-share-input-h">{inputHeading(type)}</h3>
      <p className="fg-share-input-sub">{inputSub(type)}</p>

      {type === 'link' && (
        <div className="fg-share-field">
          <span className="fg-share-field-glyph">🔗</span>
          <input
            ref={inputRef}
            className="fg-share-input-el"
            placeholder={cfg.example}
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter') onNext(); }}
          />
        </div>
      )}

      {type === 'video' && (
        <VideoDrop value={input} onChange={setInput} />
      )}

      {type === 'prompt' && (
        <PromptInput value={input} onChange={setInput} inputRef={inputRef} />
      )}

      {type === 'code' && (
        <div className="fg-share-field fg-share-field-area">
          <textarea
            ref={inputRef}
            className="fg-share-textarea"
            placeholder={cfg.example}
            value={input}
            onChange={e => setInput(e.target.value)}
            rows={12}
          />
          <div className="fg-share-field-foot">
            <span>{input.length} chars</span>
            <span>Language auto-detects</span>
          </div>
        </div>
      )}

      {error && <div className="fg-share-error">{error}</div>}

      <div className="fg-share-actions">
        <span className="fg-share-hint">
          <span className="fg-ai-marker">✦</span> Title, summary, and tags come from AI on the next step. You can edit them before publishing.
        </span>
        <button className="fg-btn fg-btn-primary" onClick={onNext} disabled={!input.trim()}>
          Continue <span className="fg-kbd">↵</span>
        </button>
      </div>
    </div>
  );
}

function inputHeading(t) {
  return {
    link:   'Paste a link.',
    video:  'Drop your recording.',
    prompt: 'Paste your prompt.',
    code:   'Paste your snippet.',
  }[t];
}
function inputSub(t) {
  return {
    link:   'Any article, blog post, or video URL. We\'ll fetch the content, summarize it, and extract tags.',
    video:  'MP4 or MOV up to 2GB. We\'ll transcribe it, generate chapters, and propose a title.',
    prompt: 'The full prompt body. We\'ll name it, write a summary of what it\'s good for, and pull tags.',
    code:   'Code, a Claude Code skill, a markdown spec — anything textual. Language detected on submit.',
  }[t];
}

// ─────────────────────────── Prompt input (with variable helper)
function PromptInput({ value, onChange, inputRef }) {
  const detected = useMemoS(() => {
    const m = (value || '').match(/\{\{[A-Za-z0-9_]+\}\}/g) || [];
    return Array.from(new Set(m)).map(v => v.slice(2, -2));
  }, [value]);

  function insertAtCursor(text) {
    const el = inputRef.current;
    if (!el) return;
    const start = el.selectionStart, end = el.selectionEnd;
    const before = value.slice(0, start), after = value.slice(end);
    const selected = value.slice(start, end);
    onChange(before + text + after);
    // restore cursor placement just inside the inserted token
    setTimeout(() => {
      el.focus();
      const pos = start + text.length;
      el.setSelectionRange(pos, pos);
    }, 0);
    return selected;
  }

  function addVariable() {
    const el = inputRef.current;
    if (!el) return;
    const start = el.selectionStart, end = el.selectionEnd;
    const selected = value.slice(start, end).trim();
    const hadSelection = !!selected;

    let name;
    if (hadSelection) {
      // Convert selection into a variable: uppercase, sanitize, ensure unique
      name = selected.toUpperCase().replace(/[^A-Z0-9_]/g, '_').replace(/_+/g, '_').replace(/^_|_$/g, '') || 'INPUT';
      let candidate = name, n = 2;
      while (detected.includes(candidate)) { candidate = name + '_' + n; n++; }
      name = candidate;
    } else {
      // Fresh variable — pick an un-used default the user will rename inline
      name = 'NAME';
      let n = 2;
      while (detected.includes(name)) { name = 'NAME_' + n; n++; }
    }

    const token = '{{' + name + '}}';
    const before = value.slice(0, start), after = value.slice(end);
    onChange(before + token + after);

    // Position selection on the NAME portion so the user can just start typing to rename.
    // If they converted text, place caret after the token instead.
    setTimeout(() => {
      const node = inputRef.current;
      if (!node) return;
      node.focus();
      if (hadSelection) {
        const pos = start + token.length;
        node.setSelectionRange(pos, pos);
      } else {
        const nameStart = start + 2;
        node.setSelectionRange(nameStart, nameStart + name.length);
      }
    }, 0);
  }

  function insertSpecific(name) {
    insertAtCursor('{{' + name + '}}');
  }

  function onKeyDown(e) {
    // Ctrl/Cmd + Shift + V → make selection into a variable
    if ((e.metaKey || e.ctrlKey) && e.shiftKey && (e.key === 'V' || e.key === 'v')) {
      e.preventDefault();
      addVariable();
    }
  }

  return (
    <div className="fg-prompt-input">
      <div className="fg-prompt-input-main">
        <div className="fg-prompt-input-toolbar">
          <button type="button" className="fg-prompt-tool" onClick={addVariable}>
            <span className="fg-prompt-tool-glyph">{'{{ }}'}</span>
            <span>Make variable</span>
            <span className="fg-kbd">⌘⇧V</span>
          </button>
          <span className="fg-prompt-input-hint">Drops a <code>{'{{NAME}}'}</code> token at your cursor — the name is pre-selected so you can just type to rename. Or highlight text first and click to convert it.</span>
        </div>
        <div className="fg-share-field fg-share-field-area fg-prompt-textarea-wrap">
          <textarea
            ref={inputRef}
            className="fg-share-textarea fg-prompt-textarea"
            placeholder={"You are an expert engineer. Given the input below…\n\nInput: {{INPUT}}\nContext: {{CONTEXT}}"}
            value={value}
            onChange={e => onChange(e.target.value)}
            onKeyDown={onKeyDown}
            rows={10}
            spellCheck={false}
          />
          <div className="fg-share-field-foot">
            <span>{(value || '').length} chars</span>
            <span>{detected.length} variable{detected.length === 1 ? '' : 's'} detected</span>
          </div>
        </div>
      </div>

      <aside className="fg-prompt-vars">
        <div className="fg-prompt-vars-head">
          <span className="fg-prompt-vars-title">Variables</span>
          <span className="fg-prompt-vars-count">{detected.length}</span>
        </div>
        {detected.length === 0 ? (
          <div className="fg-prompt-vars-empty">
            <div className="fg-prompt-vars-empty-glyph">{'{{ }}'}</div>
            <div className="fg-prompt-vars-empty-title">No variables yet.</div>
            <div className="fg-prompt-vars-empty-sub">Wrap any input in <code>{'{{LIKE_THIS}}'}</code>, or use the button.</div>
            <div className="fg-prompt-vars-empty-presets">
              <span>Quick add:</span>
              {['INPUT', 'CONTEXT', 'EXAMPLE'].map(n => (
                <button key={n} type="button" className="fg-prompt-var-preset" onClick={() => insertSpecific(n)}>{'{{' + n + '}}'}</button>
              ))}
            </div>
          </div>
        ) : (
          <div className="fg-prompt-vars-list">
            {detected.map(v => (
              <div key={v} className="fg-prompt-var-row">
                <code className="fg-prompt-var-chip">{v}</code>
                <span className="fg-prompt-var-count">{(value.match(new RegExp('\\{\\{' + v + '\\}\\}', 'g')) || []).length}×</span>
              </div>
            ))}
            <div className="fg-prompt-vars-foot">
              These will become input fields when the team runs the prompt.
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}

function VideoDrop({ value, onChange }) {
  const [dragging, setDragging] = useStateS(false);
  return (
    <div
      className={"fg-video-drop" + (dragging ? " is-drag" : "") + (value ? " has-file" : "")}
      onDragOver={e => { e.preventDefault(); setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={e => { e.preventDefault(); setDragging(false); const f = e.dataTransfer.files?.[0]; if (f) onChange(f.name); }}
    >
      {value ? (
        <div className="fg-video-drop-have">
          <span className="fg-video-drop-glyph">▶</span>
          <div>
            <div className="fg-video-drop-name">{value}</div>
            <div className="fg-video-drop-sub">Ready to process · 142 MB</div>
          </div>
          <button className="fg-video-drop-x" onClick={() => onChange('')}>change</button>
        </div>
      ) : (
        <React.Fragment>
          <div className="fg-video-drop-glyph">⤓</div>
          <div className="fg-video-drop-title">Drop a video here</div>
          <div className="fg-video-drop-sub">or <button className="fg-link-btn" onClick={() => onChange('demo-friday-2026-05-12.mp4')}>browse files</button></div>
        </React.Fragment>
      )}
    </div>
  );
}

// ─────────────────────────── Processing
function ProcessingStep({ type, input }) {
  const steps = processingSteps(type);
  const [stepIdx, setStepIdx] = useStateS(0);

  useEffectS(() => {
    const ids = [];
    steps.forEach((_, i) => {
      ids.push(setTimeout(() => setStepIdx(i + 1), 320 + i * 480));
    });
    return () => ids.forEach(clearTimeout);
  }, []);

  return (
    <div className="fg-share-processing">
      <div className="fg-share-spinner">
        <svg viewBox="0 0 48 48" width="48" height="48"><circle cx="24" cy="24" r="18" fill="none" stroke="#2a2722" strokeWidth="3"/><path d="M24 6 a18 18 0 0 1 18 18" fill="none" stroke="#ff7a45" strokeWidth="3" strokeLinecap="round"><animateTransform attributeName="transform" type="rotate" from="0 24 24" to="360 24 24" dur="1.2s" repeatCount="indefinite"/></path></svg>
      </div>
      <h3 className="fg-share-proc-title">Working on it…</h3>
      <p className="fg-share-proc-sub">{procIntro(type, input)}</p>

      <div className="fg-share-proc-steps">
        {steps.map((s, i) => (
          <div key={i} className={"fg-share-proc-step" + (i < stepIdx ? ' is-done' : '') + (i === stepIdx ? ' is-active' : '')}>
            <span className="fg-share-proc-check">{i < stepIdx ? '✓' : i === stepIdx ? '·' : ''}</span>
            <span>{s}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function procIntro(t, input) {
  if (t === 'link') return 'Fetching ' + truncate(input, 48);
  if (t === 'video') return 'Transcribing ' + (input || 'your recording');
  if (t === 'prompt') return 'Reading your prompt';
  if (t === 'code') return 'Analyzing snippet';
  return '';
}
function truncate(s, n) { return s.length > n ? s.slice(0, n) + '…' : s; }

function processingSteps(type) {
  return {
    link:   ['Fetching page', 'Extracting main content', 'Summarizing', 'Choosing tags'],
    video:  ['Uploading', 'Transcribing', 'Generating chapters', 'Summarizing & tagging'],
    prompt: ['Parsing structure', 'Detecting variables', 'Writing summary', 'Choosing tags'],
    code:   ['Detecting language', 'Reading structure', 'Writing summary', 'Choosing tags'],
  }[type];
}

// Mock AI output
function generateAi(type, input) {
  if (type === 'link') {
    return {
      title: 'Scaling realtime: how Linear handles 50k concurrent connections',
      summary: 'A walkthrough of the architecture: WebSocket termination at the edge, per-room sharding, and the resync protocol they use when nodes restart. Includes the bug that took them down for two hours in March.',
      tags: ['realtime', 'websockets', 'infra'],
      source: 'eng.linear.app',
      readTime: '11 min',
      raw: input,
    };
  }
  if (type === 'video') {
    return {
      title: 'Demo Friday — semantic diff in the review UI',
      summary: 'Quick demo of the semantic-diff view we shipped last week. Shows three real PRs where the regular diff misled reviewers and the semantic view caught it. Q&A in the last 6 minutes.',
      tags: ['demo', 'review-tools', 'frontend'],
      duration: '18:32',
      raw: input,
    };
  }
  if (type === 'prompt') {
    const vars = input.match(/\{\{[A-Za-z0-9_]+\}\}/g) || [];
    return {
      title: 'Explain this stack trace like I\'ve been awake for 14 hours',
      summary: 'A debugging prompt that turns a stack trace + the surrounding context into a plain-English explanation, three hypotheses ranked by likelihood, and a suggested first probe. Helpful when you\'re tired.',
      tags: ['debugging', 'claude', 'thinking'],
      vars,
      raw: input,
    };
  }
  if (type === 'code') {
    return {
      title: 'Small TypeScript helper for safe-walk through nested objects',
      summary: 'A 12-line `get(obj, path)` helper with full type inference for dot-paths. Drop-in replacement for lodash.get when you don\'t want the whole library.',
      tags: ['typescript', 'utility', 'types'],
      lang: 'typescript',
      raw: input,
    };
  }
}

// ─────────────────────────── Review
function ReviewStep({ type, input, data, setData, onBack, onPublish }) {
  const meta = TYPE_META[type];

  function update(key, val) { setData({ ...data, [key]: val }); }

  return (
    <div className="fg-share-review">
      <div className="fg-share-review-banner">
        <span className="fg-ai-marker fg-ai-marker-lg">✦ AI did the heavy lifting</span>
        <span className="fg-share-review-banner-sub">Tweak anything below. Everything is editable.</span>
      </div>

      <div className="fg-share-review-grid">
        <div className="fg-share-review-main">
          <FieldRow label="Type">
            <span className="fg-typebadge" style={{ color: meta.color, background: meta.soft, borderColor: meta.color + '33' }}>{meta.glyph} {meta.label}</span>
          </FieldRow>

          <FieldRow label="Title" aiTag>
            <input className="fg-field" value={data.title} onChange={e => update('title', e.target.value)} />
          </FieldRow>

          <FieldRow label="Summary" aiTag>
            <textarea className="fg-field fg-field-area" value={data.summary} onChange={e => update('summary', e.target.value)} rows={4} />
          </FieldRow>

          <FieldRow label="Tags" aiTag>
            <div className="fg-tag-edit">
              {data.tags.map((t, i) => (
                <span key={i} className="fg-tag is-active">
                  <span className="fg-tag-hash">#</span>{t}
                  <button className="fg-tag-x" onClick={() => update('tags', data.tags.filter((_, j) => j !== i))}>×</button>
                </span>
              ))}
              <button className="fg-tag-add" onClick={() => {
                const v = prompt('New tag (no #):');
                if (v) update('tags', [...data.tags, v.trim()]);
              }}>+ add tag</button>
            </div>
          </FieldRow>

          {type === 'video' && (
            <FieldRow label="Duration"><span className="fg-field-static">{data.duration}</span></FieldRow>
          )}
          {type === 'link' && (
            <FieldRow label="Source"><span className="fg-field-static">{data.source} · {data.readTime} read</span></FieldRow>
          )}
          {type === 'prompt' && data.vars?.length > 0 && (
            <FieldRow label="Detected variables">
              <div className="fg-tag-edit">
                {data.vars.map(v => <code key={v} className="fg-detail-var">{v}</code>)}
              </div>
            </FieldRow>
          )}
          {type === 'code' && (
            <FieldRow label="Language"><span className="fg-field-static">{data.lang}</span></FieldRow>
          )}
        </div>

        <aside className="fg-share-review-side">
          <div className="fg-share-preview-title">Preview</div>
          <div className="fg-share-preview-card">
            <TypeBadge type={type} />
            <div className="fg-share-preview-card-title">{data.title}</div>
            <div className="fg-share-preview-card-summary">{data.summary}</div>
            <div className="fg-share-preview-card-tags">
              {data.tags.map(t => <span key={t} className="fg-card-tag">#{t}</span>)}
            </div>
            <div className="fg-share-preview-card-foot">
              <Avatar handle={CURRENT_USER} size={20} />
              <span>{TEAM[CURRENT_USER].name.split(' ')[0]}</span>
              <span className="fg-row-dot">·</span>
              <span>just now</span>
            </div>
          </div>
        </aside>
      </div>

      <div className="fg-share-actions">
        <button className="fg-btn" onClick={onBack}>← back</button>
        <button className="fg-btn fg-btn-primary" onClick={onPublish}>
          Publish to team ✓
        </button>
      </div>
    </div>
  );
}

function FieldRow({ label, children, aiTag }) {
  return (
    <div className="fg-field-row">
      <div className="fg-field-label">
        {label}
        {aiTag && <span className="fg-field-ai">✦ AI</span>}
      </div>
      {children}
    </div>
  );
}

Object.assign(window, { ShareFlow });
