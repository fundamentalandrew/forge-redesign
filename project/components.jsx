// Shared UI primitives: Sidebar, Header, ContentCard, TypeBadge, Avatar, TagChip.

const { useState, useEffect, useMemo, useRef } = React;

// ─────────────────────────────────────────────── Avatar
function Avatar({ handle, size = 22 }) {
  const u = TEAM[handle];
  if (!u) return null;
  const initials = u.name.split(' ').map(s => s[0]).join('').slice(0, 2);
  return (
    <span
      className="fg-avatar"
      style={{
        width: size, height: size, fontSize: Math.round(size * 0.42),
        background: `linear-gradient(140deg, ${u.color}, ${u.color}99)`,
      }}
      title={u.name}
    >
      {initials}
    </span>
  );
}

// ─────────────────────────────────────────────── TypeBadge
function TypeBadge({ type, withLabel = true }) {
  const m = TYPE_META[type];
  return (
    <span className="fg-typebadge" style={{ color: m.color, background: m.soft, borderColor: m.color + '33' }}>
      <span className="fg-typebadge-glyph">{m.glyph}</span>
      {withLabel && <span>{m.label}</span>}
    </span>
  );
}

// ─────────────────────────────────────────────── TagChip
function TagChip({ tag, onClick, active }) {
  return (
    <button
      type="button"
      className={"fg-tag" + (active ? " is-active" : "")}
      onClick={onClick}
    >
      <span className="fg-tag-hash">#</span>{tag}
    </button>
  );
}

// ─────────────────────────────────────────────── Sidebar
function Sidebar({ view, setView, collapsed, onToggleCollapsed, onShare, playlists, onOpenPlaylist }) {
  const navItems = [
    { id: 'home',     label: 'Discover',  glyph: '◆' },
    { id: 'trending', label: 'Trending',  glyph: '↗' },
    { id: 'foryou',   label: 'For you',   glyph: '✦' },
    { id: 'search',   label: 'Search',    glyph: '⌕' },
  ];
  const libItems = [
    { id: 'playlists', label: 'Playlists', glyph: '☰' },
    { id: 'favorites', label: 'Favorites', glyph: '★' },
    { id: 'mine',      label: 'My shares', glyph: '◇' },
  ];

  return (
    <aside className={"fg-sidebar" + (collapsed ? " is-collapsed" : "")} data-screen-label="Sidebar">
      <div className="fg-brand">
        <div className="fg-brand-mark" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="22" height="22"><path d="M5 17 L12 4 L19 17 L15.5 17 L12 11 L8.5 17 Z" fill="var(--accent, #ff7a45)"/><rect x="6" y="18.5" width="12" height="2" rx="1" fill="var(--accent, #ff7a45)" opacity="0.55"/></svg>
        </div>
        {!collapsed && (
          <div className="fg-brand-text">
            <div className="fg-brand-name">forge</div>
            <div className="fg-brand-sub">share what's worth sharing</div>
          </div>
        )}
        <button
          className="fg-side-collapse"
          onClick={onToggleCollapsed}
          title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
            <rect x="2" y="3" width="12" height="10" rx="1.5"/>
            <line x1={collapsed ? "6" : "10"} y1="3" x2={collapsed ? "6" : "10"} y2="13"/>
            {collapsed
              ? <polyline points="9 6 11 8 9 10"/>
              : <polyline points="6 6 4 8 6 10"/>}
          </svg>
        </button>
      </div>

      <button className="fg-share-btn" onClick={onShare} title="Share something">
        <span className="fg-share-glyph">+</span>
        {!collapsed && <span>Share something</span>}
        {!collapsed && <span className="fg-kbd">N</span>}
      </button>

      <nav className="fg-nav">
        {!collapsed && <div className="fg-nav-section">Browse</div>}
        {navItems.map(n => (
          <button
            key={n.id}
            className={"fg-nav-item" + (view.name === n.id ? " is-active" : "")}
            onClick={() => setView({ name: n.id })}
            title={n.label}
          >
            <span className="fg-nav-glyph">{n.glyph}</span>
            {!collapsed && <span>{n.label}</span>}
          </button>
        ))}

        {!collapsed && <div className="fg-nav-section">Library</div>}
        {libItems.map(n => (
          <button
            key={n.id}
            className={"fg-nav-item" + (view.name === n.id ? " is-active" : "")}
            onClick={() => setView({ name: n.id })}
            title={n.label}
          >
            <span className="fg-nav-glyph">{n.glyph}</span>
            {!collapsed && <span>{n.label}</span>}
          </button>
        ))}

        {!collapsed && (
          <React.Fragment>
            <div className="fg-nav-section">Playlists</div>
            {playlists.map(p => (
              <button key={p.id} className="fg-nav-item fg-nav-playlist" onClick={() => onOpenPlaylist(p.id)}>
                <span className="fg-nav-glyph" style={{ color: p.color }}>▤</span>
                <span className="fg-nav-pl-label">{p.name}</span>
                <span className="fg-nav-pl-count">{p.items.length}</span>
              </button>
            ))}
          </React.Fragment>
        )}
      </nav>

      <div className="fg-side-foot">
        <button className="fg-profile-btn" onClick={() => setView({ name: 'profile', handle: CURRENT_USER })}>
          <Avatar handle={CURRENT_USER} size={26} />
          {!collapsed && (
            <span className="fg-profile-meta">
              <span className="fg-profile-name">{TEAM[CURRENT_USER].name}</span>
              <span className="fg-profile-sub">12 shares · 84 favorites</span>
            </span>
          )}
        </button>
      </div>
    </aside>
  );
}

// ─────────────────────────────────────────────── Header
function Header({ query, setQuery, onSearchEnter, activeTags, clearTag, sort, setSort, typeFilter, setTypeFilter }) {
  const sortOpts = [
    { id: 'recent', label: 'Recent' },
    { id: 'popular', label: 'Popular' },
    { id: 'discussed', label: 'Discussed' },
  ];
  return (
    <header className="fg-header">
      <div className="fg-search">
        <span className="fg-search-glyph">⌕</span>
        <input
          className="fg-search-input"
          placeholder="Search articles, prompts, code, people…"
          value={query}
          onChange={e => setQuery(e.target.value)}
          onKeyDown={e => { if (e.key === 'Enter') onSearchEnter(); }}
        />
        <span className="fg-kbd fg-kbd-search">⌘K</span>
      </div>

      <div className="fg-header-filters">
        <div className="fg-segmented" role="tablist">
          {[
            { id: 'all', label: 'All' },
            { id: 'link', label: 'Articles' },
            { id: 'video', label: 'Videos' },
            { id: 'prompt', label: 'Prompts' },
            { id: 'code', label: 'Code' },
          ].map(o => (
            <button
              key={o.id}
              className={"fg-seg-btn" + (typeFilter === o.id ? " is-active" : "")}
              onClick={() => setTypeFilter(o.id)}
            >{o.label}</button>
          ))}
        </div>

        <div className="fg-sort">
          <span className="fg-sort-label">Sort</span>
          <div className="fg-segmented fg-segmented-small">
            {sortOpts.map(o => (
              <button
                key={o.id}
                className={"fg-seg-btn" + (sort === o.id ? " is-active" : "")}
                onClick={() => setSort(o.id)}
              >{o.label}</button>
            ))}
          </div>
        </div>
      </div>

      {activeTags.length > 0 && (
        <div className="fg-active-filters">
          <span className="fg-active-label">Filtering:</span>
          {activeTags.map(t => (
            <button key={t} className="fg-tag is-active" onClick={() => clearTag(t)}>
              <span className="fg-tag-hash">#</span>{t}
              <span className="fg-tag-x">×</span>
            </button>
          ))}
        </div>
      )}
    </header>
  );
}

// ─────────────────────────────────────────────── Card previews per type
function CardPreview({ item }) {
  const t = item.type;
  if (t === 'link') {
    return (
      <div className="fg-preview fg-preview-article">
        <div className="fg-prev-stripes" aria-hidden="true"><svg viewBox="0 0 200 100" preserveAspectRatio="none"><defs><pattern id={"hatch-"+item.id} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="6" stroke="#5eb3ff" strokeWidth="1.4" opacity="0.18"/></pattern></defs><rect width="200" height="100" fill={"url(#hatch-"+item.id+")"}/></svg></div>
        <div className="fg-prev-domain">
          <span className="fg-prev-favicon" style={{ background: '#5eb3ff22', color: '#5eb3ff' }}>{item.preview.host?.[0]?.toUpperCase()}</span>
          <span className="fg-prev-host">{item.preview.host}</span>
          <span className="fg-prev-readtime">{item.readTime}</span>
        </div>
      </div>
    );
  }
  if (t === 'video') {
    return (
      <div className="fg-preview fg-preview-video">
        <div className="fg-prev-video-bg" aria-hidden="true">
          <svg viewBox="0 0 200 110" preserveAspectRatio="none">
            <defs>
              <linearGradient id={"vg-"+item.id} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#3a1f1c"/>
                <stop offset="100%" stopColor="#1f1614"/>
              </linearGradient>
            </defs>
            <rect width="200" height="110" fill={"url(#vg-"+item.id+")"}/>
            <g opacity="0.18" stroke="#ff6b6b" strokeWidth="1">
              {Array.from({length:6}).map((_,i) => (
                <line key={i} x1={i*40} y1="0" x2={i*40-30} y2="110"/>
              ))}
            </g>
          </svg>
        </div>
        <button className="fg-prev-play" aria-label="Play">
          <svg viewBox="0 0 24 24" width="22" height="22"><path d="M8 5 L19 12 L8 19 Z" fill="currentColor"/></svg>
        </button>
        <span className="fg-prev-duration">{item.duration}</span>
      </div>
    );
  }
  if (t === 'prompt') {
    const body = item.body || '';
    return (
      <div className="fg-preview fg-preview-prompt">
        <div className="fg-prev-prompt-head">
          <span className="fg-prev-promo-glyph">✱</span>
          <span>prompt</span>
          <span className="fg-prev-prompt-vars">{(body.match(/\{\{[A-Za-z0-9_]+\}\}/g) || []).length} variable{(body.match(/\{\{[A-Za-z0-9_]+\}\}/g) || []).length === 1 ? '' : 's'}</span>
        </div>
        <pre className="fg-prev-prompt-body">{renderPromptPreview(body)}</pre>
      </div>
    );
  }
  if (t === 'code') {
    return (
      <div className="fg-preview fg-preview-code">
        <div className="fg-prev-code-head">
          <span className="fg-prev-code-lang">{item.lang}</span>
          <span className="fg-prev-code-lines">{(item.body || '').split('\n').length} lines</span>
        </div>
        <pre className="fg-prev-code-body">{renderCodePreview(item.body, item.lang)}</pre>
      </div>
    );
  }
  return null;
}

function renderPromptPreview(body) {
  // highlight {{VAR}} markers
  const out = [];
  const parts = body.split(/(\{\{[A-Za-z0-9_]+\}\})/g);
  parts.forEach((p, i) => {
    if (/^\{\{[A-Za-z0-9_]+\}\}$/.test(p)) {
      out.push(<span key={i} className="fg-prev-prompt-var">{p}</span>);
    } else {
      out.push(<span key={i}>{p}</span>);
    }
  });
  return out;
}

function renderCodePreview(body, lang) {
  if (!body) return null;
  // very rough syntax tinting per token category
  const tokens = [];
  let i = 0;
  const re = /(\/\/[^\n]*|#[^\n]*|"[^"\n]*"|'[^'\n]*'|`[^`]*`|\b(fn|let|use|const|export|import|return|if|for|while|match|struct|impl|pub|mut|async|await|self|new|class|function|def|from|in|of|else|true|false|null|undefined)\b|\b\d+\b)/g;
  let m, last = 0, key = 0;
  while ((m = re.exec(body)) !== null) {
    if (m.index > last) tokens.push(<span key={key++}>{body.slice(last, m.index)}</span>);
    const t = m[0];
    let cls = 'tk';
    if (t.startsWith('//') || t.startsWith('#')) cls = 'tk-comment';
    else if (t.startsWith('"') || t.startsWith("'") || t.startsWith('`')) cls = 'tk-string';
    else if (/^\d+$/.test(t)) cls = 'tk-num';
    else cls = 'tk-kw';
    tokens.push(<span key={key++} className={cls}>{t}</span>);
    last = m.index + t.length;
  }
  if (last < body.length) tokens.push(<span key={key++}>{body.slice(last)}</span>);
  return tokens;
}

// ─────────────────────────────────────────────── ContentCard
function ContentCard({ item, onOpen, onFavorite, isFav, onAddPlaylist, density, layout }) {
  const meta = TYPE_META[item.type];
  const author = TEAM[item.author];

  return (
    <article
      className={"fg-card fg-card-" + item.type + (layout === 'list' ? " fg-card-list" : "") + (density === 'compact' ? " fg-card-compact" : "")}
      style={{ '--accent': meta.color, '--accent-soft': meta.soft }}
      onClick={() => onOpen(item)}
      data-screen-label={"Card " + item.id}
    >
      <CardPreview item={item} />

      <div className="fg-card-body">
        <div className="fg-card-meta-top">
          <TypeBadge type={item.type} />
          <span className="fg-card-ts">{item.ts} ago</span>
        </div>

        <h3 className="fg-card-title">{item.title}</h3>

        <div className="fg-card-summary">
          <span className="fg-ai-marker" title="AI-generated summary">
            <svg width="10" height="10" viewBox="0 0 12 12"><path d="M6 1 L7.2 4.8 L11 6 L7.2 7.2 L6 11 L4.8 7.2 L1 6 L4.8 4.8 Z" fill="currentColor"/></svg>
            AI summary
          </span>
          <p>{item.summary}</p>
        </div>

        <div className="fg-card-tags">
          {item.tags.slice(0, 4).map(t => (
            <span key={t} className="fg-card-tag">#{t}</span>
          ))}
        </div>

        <div className="fg-card-foot">
          <div className="fg-card-author">
            <Avatar handle={item.author} size={20} />
            <span className="fg-card-author-name">{author.name.split(' ')[0]}</span>
          </div>
          <div className="fg-card-actions">
            <button
              className={"fg-card-act" + (isFav ? " is-on" : "")}
              onClick={e => { e.stopPropagation(); onFavorite(item.id); }}
              title={isFav ? 'Unfavorite' : 'Favorite'}
            >
              <span className="fg-act-glyph">{isFav ? '★' : '☆'}</span>
              <span>{item.favs + (isFav ? 1 : 0)}</span>
            </button>
            <button
              className="fg-card-act"
              onClick={e => { e.stopPropagation(); onAddPlaylist(item.id); }}
              title="Add to playlist"
            >
              <span className="fg-act-glyph">+</span>
              <span>save</span>
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}

// ─────────────────────────────────────────────── LayoutToggle (grid / list switcher)
function LayoutToggle({ layout, setLayout }) {
  if (!setLayout) return null;
  return (
    <div className="fg-layout-toggle" role="tablist" aria-label="View layout">
      <button
        type="button"
        className={"fg-layout-btn" + (layout === 'grid' ? " is-active" : "")}
        onClick={() => setLayout('grid')}
        title="Card grid"
        aria-label="Card grid"
        aria-pressed={layout === 'grid'}
      >
        <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <rect x="2" y="2" width="5" height="5" rx="0.8"/>
          <rect x="9" y="2" width="5" height="5" rx="0.8"/>
          <rect x="2" y="9" width="5" height="5" rx="0.8"/>
          <rect x="9" y="9" width="5" height="5" rx="0.8"/>
        </svg>
      </button>
      <button
        type="button"
        className={"fg-layout-btn" + (layout === 'list' ? " is-active" : "")}
        onClick={() => setLayout('list')}
        title="List"
        aria-label="List view"
        aria-pressed={layout === 'list'}
      >
        <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
          <line x1="2" y1="4" x2="14" y2="4"/>
          <line x1="2" y1="8" x2="14" y2="8"/>
          <line x1="2" y1="12" x2="14" y2="12"/>
        </svg>
      </button>
    </div>
  );
}

Object.assign(window, { LayoutToggle, Avatar, TypeBadge, TagChip, Sidebar, Header, ContentCard, CardPreview });
