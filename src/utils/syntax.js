import { h } from 'vue';

export function renderPromptPreview(body) {
  if (!body) return null;
  const parts = body.split(/(\{\{[A-Za-z0-9_]+\}\})/g);
  return parts.map((p, i) => {
    if (/^\{\{[A-Za-z0-9_]+\}\}$/.test(p)) {
      return h('span', { key: i, class: 'fg-prev-prompt-var' }, p);
    }
    return h('span', { key: i }, p);
  });
}

export function renderCodePreview(body) {
  if (!body) return null;
  const tokens = [];
  const re = /(\/\/[^\n]*|#[^\n]*|"[^"\n]*"|'[^'\n]*'|`[^`]*`|\b(fn|let|use|const|export|import|return|if|for|while|match|struct|impl|pub|mut|async|await|self|new|class|function|def|from|in|of|else|true|false|null|undefined)\b|\b\d+\b)/g;
  let m;
  let last = 0;
  let key = 0;
  while ((m = re.exec(body)) !== null) {
    if (m.index > last) {
      tokens.push(h('span', { key: key++ }, body.slice(last, m.index)));
    }
    const t = m[0];
    let cls = 'tk';
    if (t.startsWith('//') || t.startsWith('#')) cls = 'tk-comment';
    else if (t.startsWith('"') || t.startsWith("'") || t.startsWith('`'))
      cls = 'tk-string';
    else if (/^\d+$/.test(t)) cls = 'tk-num';
    else cls = 'tk-kw';
    tokens.push(h('span', { key: key++, class: cls }, t));
    last = m.index + t.length;
  }
  if (last < body.length) tokens.push(h('span', { key: key++ }, body.slice(last)));
  return tokens;
}

export function renderFilledPreview(body, values) {
  if (!body) return null;
  const parts = body.split(/(\{\{[A-Za-z0-9_]+\}\})/g);
  return parts.map((p, i) => {
    const m = p.match(/^\{\{([A-Za-z0-9_]+)\}\}$/);
    if (m) {
      const name = m[1];
      const val = values[name];
      if (val && val.trim()) {
        return h('span', { key: i, class: 'fg-runner-filled-val' }, val);
      }
      return h('span', { key: i, class: 'fg-runner-filled-empty' }, p);
    }
    return h('span', { key: i }, p);
  });
}
