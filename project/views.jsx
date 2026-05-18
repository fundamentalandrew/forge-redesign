// View components: Discover, Trending, ForYou, Search, Playlists, PlaylistDetail, Profile, Detail.

const { useState: useStateV, useMemo: useMemoV, useEffect: useEffectV } = React;

// ─────────────────────────── Discover (home)
function DiscoverView({ items, openItem, fav, isFav, addPl, layout, setLayout, density, playlists, onOpenPlaylist }) {
  const recent = items.slice(0, 8);
  const fresh  = items.filter(i => i.addedDays === 0);
  return (
    <div className="fg-view" data-screen-label="01 Discover">
      <SectionBanner
        title="Welcome back, Yara."
        sub="3 new shares from the team since yesterday. Here's what's worth your morning."
      />

      {fresh.length > 0 && (
        <Section title="Fresh today" hint={fresh.length + " new"}>
          <FreshStrip items={fresh} openItem={openItem} />
        </Section>
      )}

      <Section title="What the team shared" hint="Most recent first">
        <CardGrid items={items} openItem={openItem} fav={fav} isFav={isFav} addPl={addPl} layout={layout} setLayout={setLayout} density={density} />
      </Section>

      <Section title="Playlists worth opening" hint={playlists.length + " collections"}>
        <PlaylistStrip playlists={playlists} items={items} onOpenPlaylist={onOpenPlaylist} />
      </Section>
    </div>
  );
}

function SectionBanner({ title, sub }) {
  return (
    <div className="fg-banner">
      <h1 className="fg-banner-title">{title}</h1>
      <p className="fg-banner-sub">{sub}</p>
    </div>
  );
}

function Section({ title, hint, children }) {
  return (
    <section className="fg-section">
      <div className="fg-section-head">
        <h2 className="fg-section-title">{title}</h2>
        {hint && <span className="fg-section-hint">{hint}</span>}
      </div>
      {children}
    </section>
  );
}

function FreshStrip({ items, openItem }) {
  return (
    <div className="fg-fresh-strip">
      {items.map(it => {
        const m = TYPE_META[it.type];
        return (
          <button key={it.id} className="fg-fresh-card" style={{ '--accent': m.color }} onClick={() => openItem(it)}>
            <div className="fg-fresh-top">
              <TypeBadge type={it.type} />
              <span className="fg-fresh-ts">{it.ts}</span>
            </div>
            <div className="fg-fresh-title">{it.title}</div>
            <div className="fg-fresh-foot">
              <Avatar handle={it.author} size={18} />
              <span className="fg-fresh-author">{TEAM[it.author].name.split(' ')[0]}</span>
              <span className="fg-fresh-dot">·</span>
              <span className="fg-fresh-favs">★ {it.favs}</span>
            </div>
          </button>
        );
      })}
    </div>
  );
}

function PlaylistStrip({ playlists, items, onOpenPlaylist }) {
  return (
    <div className="fg-pl-strip">
      {playlists.map(p => (
        <button key={p.id} className="fg-pl-card" onClick={() => onOpenPlaylist(p.id)} style={{ '--accent': p.color }}>
          <div className="fg-pl-stack">
            {p.items.slice(0, 4).map((id, idx) => {
              const it = items.find(x => x.id === id);
              if (!it) return null;
              const m = TYPE_META[it.type];
              return (
                <span key={id} className="fg-pl-chip" style={{ background: m.soft, color: m.color, borderColor: m.color + '44' }}>{m.glyph}</span>
              );
            })}
            <span className="fg-pl-more">{p.items.length} items</span>
          </div>
          <div className="fg-pl-name">{p.name}</div>
          <div className="fg-pl-desc">{p.desc}</div>
          <div className="fg-pl-foot">
            <Avatar handle={p.owner} size={18} />
            <span className="fg-pl-owner">curated by {TEAM[p.owner].name.split(' ')[0]}</span>
          </div>
        </button>
      ))}
    </div>
  );
}

// ─────────────────────────── Card grid wrapper (handles layout)
function CardGrid({ items, openItem, fav, isFav, addPl, layout, setLayout, density }) {
  if (items.length === 0) {
    return <EmptyState />;
  }
  const toolbar = setLayout ? (
    <div className="fg-grid-toolbar">
      <span className="fg-grid-toolbar-count">{items.length} item{items.length === 1 ? '' : 's'}</span>
      <LayoutToggle layout={layout} setLayout={setLayout} setLayout={setLayout} />
    </div>
  ) : null;

  if (layout === 'list') {
    return (
      <React.Fragment>
        {toolbar}
        <div className="fg-list">
          {items.map(it => (
            <ListRow key={it.id} item={it} openItem={openItem} fav={fav} isFav={isFav(it.id)} addPl={addPl} density={density} />
          ))}
        </div>
      </React.Fragment>
    );
  }
  return (
    <React.Fragment>
      {toolbar}
      <div className={"fg-grid" + (density === 'compact' ? " fg-grid-compact" : "")}>
        {items.map(it => (
          <ContentCard key={it.id} item={it} onOpen={openItem} onFavorite={fav} isFav={isFav(it.id)} onAddPlaylist={addPl} layout="grid" density={density} />
        ))}
      </div>
    </React.Fragment>
  );
}

function ListRow({ item, openItem, fav, isFav, addPl, density }) {
  const m = TYPE_META[item.type];
  return (
    <button className={"fg-row" + (density === 'compact' ? " is-compact" : "")} onClick={() => openItem(item)} style={{ '--accent': m.color }}>
      <span className="fg-row-glyph" style={{ background: m.soft, color: m.color }}>{m.glyph}</span>
      <div className="fg-row-main">
        <div className="fg-row-title">{item.title}</div>
        <div className="fg-row-summary">{item.summary}</div>
        <div className="fg-row-meta">
          <Avatar handle={item.author} size={16} />
          <span>{TEAM[item.author].name.split(' ')[0]}</span>
          <span className="fg-row-dot">·</span>
          <span>{item.ts} ago</span>
          <span className="fg-row-dot">·</span>
          <span>{m.label}</span>
          {item.tags.slice(0, 3).map(t => (
            <span key={t} className="fg-row-tag">#{t}</span>
          ))}
        </div>
      </div>
      <div className="fg-row-actions" onClick={e => e.stopPropagation()}>
        <button className={"fg-card-act" + (isFav ? " is-on" : "")} onClick={() => fav(item.id)}>{isFav ? '★' : '☆'} <span>{item.favs + (isFav ? 1 : 0)}</span></button>
        <button className="fg-card-act" onClick={() => addPl(item.id)}>+ <span>save</span></button>
      </div>
    </button>
  );
}

function HeroCard({ item, openItem, fav, isFav, addPl }) {
  const m = TYPE_META[item.type];
  return (
    <button className="fg-hero" onClick={() => openItem(item)} style={{ '--accent': m.color, '--accent-soft': m.soft }}>
      <div className="fg-hero-preview"><CardPreview item={item} /></div>
      <div className="fg-hero-body">
        <div className="fg-hero-meta-top">
          <TypeBadge type={item.type} />
          <span className="fg-hero-pin">📌 Featured</span>
        </div>
        <h3 className="fg-hero-title">{item.title}</h3>
        <p className="fg-hero-summary"><span className="fg-ai-marker">✦ AI summary</span> {item.summary}</p>
        <div className="fg-hero-foot">
          <div className="fg-card-author">
            <Avatar handle={item.author} size={22} />
            <span>{TEAM[item.author].name}</span>
            <span className="fg-row-dot">·</span>
            <span>{item.ts} ago</span>
          </div>
          <div className="fg-card-actions" onClick={e => e.stopPropagation()}>
            <button className={"fg-card-act" + (isFav ? " is-on" : "")} onClick={() => fav(item.id)}>{isFav ? '★' : '☆'} <span>{item.favs + (isFav ? 1 : 0)}</span></button>
            <button className="fg-card-act" onClick={() => addPl(item.id)}>+ <span>save</span></button>
          </div>
        </div>
      </div>
    </button>
  );
}

function EmptyState() {
  return (
    <div className="fg-empty">
      <div className="fg-empty-glyph">⌕</div>
      <div className="fg-empty-title">Nothing matches.</div>
      <div className="fg-empty-sub">Try clearing a filter, or share something yourself.</div>
    </div>
  );
}

// ─────────────────────────── Trending
function TrendingView({ items, openItem, fav, isFav, addPl, layout, setLayout, density }) {
  // sort by favs * (10 - addedDays)
  const ranked = [...items].map(i => ({ ...i, score: i.favs * Math.max(1, 10 - i.addedDays) })).sort((a, b) => b.score - a.score);
  const top3 = ranked.slice(0, 3);
  const rest = ranked.slice(3);

  return (
    <div className="fg-view" data-screen-label="02 Trending">
      <SectionBanner
        title="Trending this week."
        sub="What the team keeps coming back to. Ranked by favorites & views from the last 7 days."
      />

      <Section title="Top of the week" hint="Ranked by engagement">
        <div className="fg-podium">
          {top3.map((it, i) => {
            const m = TYPE_META[it.type];
            return (
              <button key={it.id} className={"fg-podium-card fg-podium-" + (i+1)} onClick={() => openItem(it)} style={{ '--accent': m.color }}>
                <div className="fg-podium-rank">#{i+1}</div>
                <div className="fg-podium-meta">
                  <TypeBadge type={it.type} />
                  <span className="fg-podium-score">★ {it.favs} · {it.views} views</span>
                </div>
                <div className="fg-podium-title">{it.title}</div>
                <div className="fg-podium-foot">
                  <Avatar handle={it.author} size={20} />
                  <span>{TEAM[it.author].name.split(' ')[0]}</span>
                </div>
              </button>
            );
          })}
        </div>
      </Section>

      <Section title="Rising" hint="Climbing fast">
        <CardGrid items={rest} openItem={openItem} fav={fav} isFav={isFav} addPl={addPl} layout={layout} setLayout={setLayout} density={density} />
      </Section>
    </div>
  );
}

// ─────────────────────────── For you
function ForYouView({ items, openItem, fav, isFav, addPl, layout, setLayout, density, favoriteIds }) {
  // crude "recommendation": pick tags from favorites, score everything else by tag overlap
  const favItems = items.filter(i => favoriteIds.has(i.id));
  const tagWeights = {};
  favItems.forEach(i => i.tags.forEach(t => { tagWeights[t] = (tagWeights[t] || 0) + 1; }));
  if (favItems.length === 0) {
    // fallback - hint at "favorite some things"
    return (
      <div className="fg-view" data-screen-label="03 For you">
        <SectionBanner title="For you, soon." sub="Favorite a few things and Claude will start lining up a feed shaped like your taste." />
        <Section title="Things others on your team love" hint="A starting point">
          <CardGrid items={[...items].sort((a,b) => b.favs - a.favs).slice(0,6)} openItem={openItem} fav={fav} isFav={isFav} addPl={addPl} layout={layout} setLayout={setLayout} density={density} />
        </Section>
      </div>
    );
  }
  const scored = items
    .filter(i => !favoriteIds.has(i.id))
    .map(i => ({ ...i, _score: i.tags.reduce((s, t) => s + (tagWeights[t] || 0), 0) }))
    .sort((a, b) => b._score - a._score);

  const topTags = Object.entries(tagWeights).sort((a,b) => b[1]-a[1]).slice(0,5).map(([t]) => t);

  return (
    <div className="fg-view" data-screen-label="03 For you">
      <SectionBanner
        title="For you, Yara."
        sub={"Based on " + favItems.length + " things you've favorited. Heaviest on " + topTags.slice(0,3).map(t=>'#'+t).join(', ') + "."}
      />
      <div className="fg-foryou-tags">
        <span className="fg-foryou-tag-label">Your signal:</span>
        {topTags.map(t => (
          <span key={t} className="fg-tag is-active"><span className="fg-tag-hash">#</span>{t}</span>
        ))}
      </div>
      <Section title="Picked for you">
        <CardGrid items={scored.slice(0, 8)} openItem={openItem} fav={fav} isFav={isFav} addPl={addPl} layout={layout} setLayout={setLayout} density={density} />
      </Section>
    </div>
  );
}

// ─────────────────────────── Search
function SearchView({ items, openItem, fav, isFav, addPl, layout, setLayout, density, query, setQuery }) {
  const results = useMemoV(() => {
    if (!query.trim()) return [];
    const q = query.toLowerCase();
    return items.filter(i =>
      i.title.toLowerCase().includes(q) ||
      i.summary.toLowerCase().includes(q) ||
      i.tags.some(t => t.includes(q)) ||
      (i.body || '').toLowerCase().includes(q)
    );
  }, [query, items]);

  const suggestions = ['kafka', 'claude', 'rust', 'sqlite', 'memory leak', 'review'];

  return (
    <div className="fg-view" data-screen-label="04 Search">
      <SectionBanner
        title="Find anything the team has shared."
        sub="Searches across titles, AI summaries, transcripts, code, prompt bodies, and tags."
      />

      <div className="fg-search-big">
        <span className="fg-search-glyph">⌕</span>
        <input
          autoFocus
          className="fg-search-big-input"
          placeholder="Type to search…"
          value={query}
          onChange={e => setQuery(e.target.value)}
        />
        {query && <button className="fg-search-clear" onClick={() => setQuery('')}>clear</button>}
      </div>

      {!query.trim() ? (
        <div className="fg-search-suggest">
          <div className="fg-search-suggest-label">Try a query</div>
          <div className="fg-search-suggest-list">
            {suggestions.map(s => (
              <button key={s} className="fg-tag" onClick={() => setQuery(s)}>
                <span className="fg-tag-hash">#</span>{s}
              </button>
            ))}
          </div>
        </div>
      ) : (
        <Section title={results.length + ' results for "' + query + '"'} hint={results.length ? '' : 'No matches'}>
          <CardGrid items={results} openItem={openItem} fav={fav} isFav={isFav} addPl={addPl} layout={layout} setLayout={setLayout} density={density} />
        </Section>
      )}
    </div>
  );
}

// ─────────────────────────── Playlists index
function PlaylistsView({ playlists, items, onOpenPlaylist, onCreate }) {
  return (
    <div className="fg-view" data-screen-label="05 Playlists">
      <SectionBanner
        title="Playlists."
        sub="Curated bundles of articles, videos, prompts and code. Build your own — or borrow one of the team's."
      />
      <div className="fg-playlists-grid">
        <button className="fg-pl-new" onClick={onCreate}>
          <span className="fg-pl-new-plus">+</span>
          <span>Create a playlist</span>
          <span className="fg-pl-new-hint">Group related shares.</span>
        </button>
        {playlists.map(p => (
          <button key={p.id} className="fg-pl-card-lg" onClick={() => onOpenPlaylist(p.id)} style={{ '--accent': p.color }}>
            <div className="fg-pl-card-lg-mosaic">
              {p.items.slice(0, 6).map(id => {
                const it = items.find(x => x.id === id);
                if (!it) return null;
                const m = TYPE_META[it.type];
                return <span key={id} className="fg-pl-mosaic-tile" style={{ background: m.soft, color: m.color, borderColor: m.color + '44' }}>{m.glyph}</span>;
              })}
            </div>
            <div className="fg-pl-card-lg-name">{p.name}</div>
            <div className="fg-pl-card-lg-desc">{p.desc}</div>
            <div className="fg-pl-card-lg-foot">
              <Avatar handle={p.owner} size={20} />
              <span>{TEAM[p.owner].name}</span>
              <span className="fg-row-dot">·</span>
              <span>{p.items.length} items</span>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

// ─────────────────────────── Playlist detail
function PlaylistDetail({ playlistId, playlists, items, openItem, fav, isFav, addPl, layout, setLayout, density, back }) {
  const pl = playlists.find(p => p.id === playlistId);
  if (!pl) return <div className="fg-view"><EmptyState /></div>;
  const its = pl.items.map(id => items.find(x => x.id === id)).filter(Boolean);
  return (
    <div className="fg-view" data-screen-label={"05 Playlist · " + pl.name}>
      <button className="fg-back" onClick={back}>← back to playlists</button>
      <div className="fg-pl-detail-head" style={{ '--accent': pl.color }}>
        <div>
          <div className="fg-pl-detail-eyebrow">Playlist · {its.length} items</div>
          <h1 className="fg-pl-detail-name">{pl.name}</h1>
          <p className="fg-pl-detail-desc">{pl.desc}</p>
          <div className="fg-pl-detail-meta">
            <Avatar handle={pl.owner} size={22} />
            <span>curated by {TEAM[pl.owner].name}</span>
          </div>
        </div>
        <button className="fg-pl-detail-follow">+ follow</button>
      </div>
      <CardGrid items={its} openItem={openItem} fav={fav} isFav={isFav} addPl={addPl} layout={layout} setLayout={setLayout} density={density} />
    </div>
  );
}

// ─────────────────────────── Profile
function ProfileView({ handle, items, openItem, fav, isFav, addPl, layout, setLayout, density, back, favoriteIds, playlists }) {
  const u = TEAM[handle];
  const mine = items.filter(i => i.author === handle);
  const favItems = items.filter(i => favoriteIds.has(i.id));
  const myPls = playlists.filter(p => p.owner === handle);
  const [tab, setTab] = useStateV('shares');

  if (!u) return <div className="fg-view"><EmptyState /></div>;

  return (
    <div className="fg-view" data-screen-label={"06 Profile · " + u.name}>
      <button className="fg-back" onClick={back}>← back</button>
      <div className="fg-profile-head">
        <Avatar handle={handle} size={72} />
        <div className="fg-profile-info">
          <h1 className="fg-profile-h1">{u.name}</h1>
          <div className="fg-profile-handle">@{u.handle}</div>
          <div className="fg-profile-stats">
            <span><b>{mine.length}</b> shares</span>
            <span className="fg-row-dot">·</span>
            <span><b>{favItems.length}</b> favorites</span>
            <span className="fg-row-dot">·</span>
            <span><b>{myPls.length}</b> playlists</span>
          </div>
          <p className="fg-profile-bio">{handle === 'yara' ? 'Infra @ Forge. Likes message brokers, dislikes flaky tests. Currently obsessed with SQLite.' : 'Engineer at Forge.'}</p>
        </div>
      </div>

      <div className="fg-tabs">
        <button className={"fg-tab" + (tab==='shares'?' is-active':'')} onClick={() => setTab('shares')}>Shares <span className="fg-tab-count">{mine.length}</span></button>
        <button className={"fg-tab" + (tab==='favs'?' is-active':'')} onClick={() => setTab('favs')}>Favorites <span className="fg-tab-count">{favItems.length}</span></button>
        <button className={"fg-tab" + (tab==='playlists'?' is-active':'')} onClick={() => setTab('playlists')}>Playlists <span className="fg-tab-count">{myPls.length}</span></button>
      </div>

      {tab === 'shares' && <CardGrid items={mine} openItem={openItem} fav={fav} isFav={isFav} addPl={addPl} layout={layout} setLayout={setLayout} density={density} />}
      {tab === 'favs' && <CardGrid items={favItems} openItem={openItem} fav={fav} isFav={isFav} addPl={addPl} layout={layout} setLayout={setLayout} density={density} />}
      {tab === 'playlists' && (
        <div className="fg-playlists-grid">
          {myPls.map(p => (
            <button key={p.id} className="fg-pl-card-lg" style={{ '--accent': p.color }}>
              <div className="fg-pl-card-lg-name">{p.name}</div>
              <div className="fg-pl-card-lg-desc">{p.desc}</div>
              <div className="fg-pl-card-lg-foot"><span>{p.items.length} items</span></div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

// ─────────────────────────── Prompt Runner (variable inputs + run with Claude)
function PromptRunner({ body, itemId }) {
  const vars = useMemoV(() => {
    const m = (body || '').match(/\{\{[A-Za-z0-9_]+\}\}/g) || [];
    return Array.from(new Set(m)).map(v => v.slice(2, -2));
  }, [body]);

  const [values, setValues] = useStateV(() => Object.fromEntries(vars.map(v => [v, ''])));
  const [tab, setTab] = useStateV('inputs'); // 'inputs' | 'filled' | 'output'
  const [running, setRunning] = useStateV(false);
  const [output, setOutput] = useStateV('');
  const [error, setError] = useStateV('');

  function setVar(name, val) { setValues(prev => ({ ...prev, [name]: val })); }

  const filled = useMemoV(() => {
    let out = body || '';
    vars.forEach(v => {
      const re = new RegExp('\\{\\{' + v + '\\}\\}', 'g');
      out = out.replace(re, values[v] ? values[v] : '{{' + v + '}}');
    });
    return out;
  }, [body, values, vars]);

  const filledCount = vars.filter(v => values[v]?.trim()).length;
  const allFilled = vars.length === 0 || filledCount === vars.length;

  async function run() {
    if (!allFilled) { setError('Fill in every variable first.'); return; }
    setError(''); setRunning(true); setTab('output'); setOutput('');
    try {
      const text = await window.claude.complete(filled);
      setOutput(text);
    } catch (e) {
      setOutput('');
      setError('Couldn\'t reach the model. ' + (e?.message || ''));
    } finally {
      setRunning(false);
    }
  }

  function copy(text) {
    navigator.clipboard?.writeText(text);
  }

  return (
    <div className="fg-runner" id={'fg-runner-' + itemId}>
      <div className="fg-runner-head">
        <div className="fg-runner-head-left">
          <span className="fg-runner-eyebrow">The prompt</span>
          <span className="fg-runner-vars-count">
            {vars.length === 0
              ? 'No variables'
              : filledCount + ' of ' + vars.length + ' variable' + (vars.length === 1 ? '' : 's') + ' filled'}
          </span>
        </div>
        <button className="fg-runner-copy" onClick={() => copy(body)}>⧉ Copy template</button>
      </div>

      <pre className="fg-runner-body">{renderPromptPreview(body)}</pre>

      <div className="fg-runner-try">
        <div className="fg-runner-try-head">
          <h3 className="fg-runner-try-title">
            <span className="fg-runner-try-glyph">▷</span> Try this prompt
          </h3>
          <div className="fg-runner-tabs">
            <button className={"fg-runner-tab" + (tab==='inputs' ? ' is-active' : '')} onClick={() => setTab('inputs')}>
              Inputs {vars.length > 0 && <span className="fg-runner-tab-count">{vars.length}</span>}
            </button>
            <button className={"fg-runner-tab" + (tab==='filled' ? ' is-active' : '')} onClick={() => setTab('filled')}>
              Filled prompt
            </button>
            <button className={"fg-runner-tab" + (tab==='output' ? ' is-active' : '')} onClick={() => setTab('output')}>
              Output{output && ' ✓'}
            </button>
          </div>
        </div>

        {tab === 'inputs' && (
          <div className="fg-runner-inputs">
            {vars.length === 0 ? (
              <div className="fg-runner-no-vars">
                <div>This prompt has no variables — just run it as-is.</div>
              </div>
            ) : (
              vars.map(v => (
                <div key={v} className="fg-runner-input-row">
                  <div className="fg-runner-input-label">
                    <code className="fg-detail-var">{'{{' + v + '}}'}</code>
                    {values[v]?.trim() && <span className="fg-runner-filled">✓ filled</span>}
                  </div>
                  <textarea
                    className="fg-runner-input"
                    placeholder={"Value for " + v + "…"}
                    value={values[v] || ''}
                    onChange={e => setVar(v, e.target.value)}
                    rows={Math.max(2, Math.min(6, ((values[v] || '').split('\n').length || 1)))}
                  />
                </div>
              ))
            )}
          </div>
        )}

        {tab === 'filled' && (
          <div className="fg-runner-filled-wrap">
            <pre className="fg-runner-filled">{renderFilledPreview(body, values, vars)}</pre>
            <button className="fg-runner-copy fg-runner-copy-inline" onClick={() => copy(filled)}>⧉ Copy filled prompt</button>
          </div>
        )}

        {tab === 'output' && (
          <div className="fg-runner-output-wrap">
            {running && (
              <div className="fg-runner-running">
                <svg viewBox="0 0 40 40" width="20" height="20"><circle cx="20" cy="20" r="14" fill="none" stroke="#322e28" strokeWidth="3"/><path d="M20 6 a14 14 0 0 1 14 14" fill="none" stroke="#ff7a45" strokeWidth="3" strokeLinecap="round"><animateTransform attributeName="transform" type="rotate" from="0 20 20" to="360 20 20" dur="1s" repeatCount="indefinite"/></path></svg>
                <span>Running with Claude…</span>
              </div>
            )}
            {!running && !output && !error && (
              <div className="fg-runner-output-empty">
                <div className="fg-runner-output-empty-glyph">↑</div>
                <div>Press "Run with Claude" to see the output here.</div>
              </div>
            )}
            {error && <div className="fg-runner-output-error">{error}</div>}
            {output && (
              <div className="fg-runner-output">
                <div className="fg-runner-output-head">
                  <span className="fg-ai-marker">✦ Claude · Haiku 4.5</span>
                  <button className="fg-runner-copy fg-runner-copy-inline" onClick={() => copy(output)}>⧉ Copy output</button>
                </div>
                <div className="fg-runner-output-body">{output}</div>
              </div>
            )}
          </div>
        )}

        <div className="fg-runner-foot">
          {error && tab !== 'output' && <span className="fg-runner-err-inline">{error}</span>}
          <span className="fg-runner-foot-hint">
            <span className="fg-ai-marker">✦</span> Runs against Claude Haiku · output capped at 1024 tokens
          </span>
          <button
            className="fg-btn fg-btn-primary"
            onClick={run}
            disabled={running || !allFilled}
          >
            {running ? 'Running…' : '▷ Run with Claude'}
          </button>
        </div>
      </div>
    </div>
  );
}

function renderFilledPreview(body, values, vars) {
  if (!body) return null;
  const parts = body.split(/(\{\{[A-Za-z0-9_]+\}\})/g);
  return parts.map((p, i) => {
    const m = p.match(/^\{\{([A-Za-z0-9_]+)\}\}$/);
    if (m) {
      const name = m[1];
      const val = values[name];
      if (val && val.trim()) {
        return <span key={i} className="fg-runner-filled-val" title={'{{' + name + '}} →'}>{val}</span>;
      }
      return <span key={i} className="fg-runner-filled-empty">{p}</span>;
    }
    return <span key={i}>{p}</span>;
  });
}

// ─────────────────────────── Detail
function DetailView({ item, items, openItem, fav, isFav, addPl, back }) {
  const m = TYPE_META[item.type];
  const author = TEAM[item.author];
  const related = items.filter(x => x.id !== item.id && x.tags.some(t => item.tags.includes(t))).slice(0, 4);

  return (
    <div className="fg-view fg-detail" data-screen-label={"07 Detail · " + item.id} style={{ '--accent': m.color, '--accent-soft': m.soft }}>
      <button className="fg-back" onClick={back}>← back</button>

      <div className="fg-detail-head">
        <TypeBadge type={item.type} />
        <h1 className="fg-detail-title">{item.title}</h1>
        <div className="fg-detail-meta">
          <Avatar handle={item.author} size={28} />
          <span><b>{author.name}</b></span>
          <span className="fg-row-dot">·</span>
          <span>shared {item.ts} ago</span>
          <span className="fg-row-dot">·</span>
          <span>{item.views} views</span>
        </div>
        <div className="fg-detail-actions">
          <button className={"fg-btn" + (isFav(item.id) ? " is-on" : "")} onClick={() => fav(item.id)}>
            {isFav(item.id) ? '★ Favorited' : '☆ Favorite'} <span className="fg-btn-meta">{item.favs + (isFav(item.id) ? 1 : 0)}</span>
          </button>
          <button className="fg-btn" onClick={() => addPl(item.id)}>+ Add to playlist</button>
          {item.type === 'link' && <button className="fg-btn fg-btn-primary">Open original ↗</button>}
          {item.type === 'video' && <button className="fg-btn fg-btn-primary">▶ Play video</button>}
          {item.type === 'prompt' && <button className="fg-btn fg-btn-primary" onClick={() => { const el = document.getElementById('fg-runner-' + item.id); if (el) { const first = el.querySelector('textarea, input'); first?.focus(); } }}>▷ Try it</button>}
          {item.type === 'code' && <button className="fg-btn fg-btn-primary">Copy code</button>}
        </div>
      </div>

      <div className="fg-detail-grid">
        <div className="fg-detail-main">
          <div className="fg-detail-summary">
            <div className="fg-detail-summary-head">
              <span className="fg-ai-marker fg-ai-marker-lg">
                <svg width="12" height="12" viewBox="0 0 12 12"><path d="M6 1 L7.2 4.8 L11 6 L7.2 7.2 L6 11 L4.8 7.2 L1 6 L4.8 4.8 Z" fill="currentColor"/></svg>
                AI-generated summary
              </span>
              <span className="fg-detail-sum-hint">Regenerate</span>
            </div>
            <p>{item.summary}</p>
          </div>

          {item.type === 'video' && (
            <div className="fg-detail-video">
              <div className="fg-detail-video-frame">
                <svg viewBox="0 0 800 450" preserveAspectRatio="none" width="100%" height="100%">
                  <defs><linearGradient id="dvg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor="#3a1f1c"/><stop offset="100%" stopColor="#1a1311"/></linearGradient></defs>
                  <rect width="800" height="450" fill="url(#dvg)"/>
                </svg>
                <button className="fg-detail-play">
                  <svg viewBox="0 0 32 32" width="36" height="36"><path d="M10 6 L26 16 L10 26 Z" fill="currentColor"/></svg>
                </button>
                <span className="fg-detail-dur">{item.duration}</span>
              </div>
              <div className="fg-detail-transcript">
                <div className="fg-detail-transcript-head">
                  <span className="fg-ai-marker">✦ AI transcript</span>
                  <span className="fg-detail-sum-hint">Jump to chapters</span>
                </div>
                <p className="fg-detail-transcript-body">"{item.transcript}"</p>
                <div className="fg-detail-chapters">
                  <div className="fg-chapter"><span>00:00</span><span>Why this refactor</span></div>
                  <div className="fg-chapter"><span>04:12</span><span>Scoping with claude.md</span></div>
                  <div className="fg-chapter"><span>11:38</span><span>The three rejected suggestions</span></div>
                  <div className="fg-chapter"><span>18:50</span><span>The version that fit</span></div>
                </div>
              </div>
            </div>
          )}

          {item.type === 'prompt' && (
            <PromptRunner body={item.body} itemId={item.id} />
          )}

          {item.type === 'code' && (
            <div className="fg-detail-body-block">
              <div className="fg-detail-body-head">
                <span>{item.lang} · {item.body.split('\n').length} lines</span>
                <span className="fg-detail-sum-hint">Copy</span>
              </div>
              <pre className="fg-detail-code">{renderCodePreview(item.body, item.lang)}</pre>
            </div>
          )}

          {item.type === 'link' && (
            <div className="fg-detail-link">
              <div className="fg-detail-link-head">
                <span className="fg-prev-favicon" style={{ background: '#5eb3ff22', color: '#5eb3ff' }}>{item.preview.host?.[0]?.toUpperCase()}</span>
                <div className="fg-detail-link-meta">
                  <div className="fg-detail-link-host">{item.preview.host}</div>
                  <div className="fg-detail-link-read">{item.readTime} read</div>
                </div>
                <button className="fg-btn fg-btn-primary">Open original ↗</button>
              </div>
              <div className="fg-detail-link-body">
                <div className="fg-detail-body-head"><span>AI-extracted highlights</span><span className="fg-detail-sum-hint">Read on source</span></div>
                <p>{item.body || item.summary}</p>
              </div>
            </div>
          )}

          <div className="fg-detail-tags">
            {item.tags.map(t => (
              <span key={t} className="fg-tag"><span className="fg-tag-hash">#</span>{t}</span>
            ))}
          </div>
        </div>

        <aside className="fg-detail-side">
          <div className="fg-side-block">
            <div className="fg-side-block-title">Shared by</div>
            <div className="fg-side-shared-by">
              <Avatar handle={item.author} size={36} />
              <div>
                <div className="fg-side-name">{author.name}</div>
                <div className="fg-side-handle">@{author.handle}</div>
              </div>
            </div>
          </div>
          <div className="fg-side-block">
            <div className="fg-side-block-title">Related</div>
            <div className="fg-side-related">
              {related.length === 0 && <div className="fg-side-empty">Nothing related yet.</div>}
              {related.map(r => {
                const rm = TYPE_META[r.type];
                return (
                  <button key={r.id} className="fg-side-related-item" onClick={() => openItem(r)}>
                    <span className="fg-side-related-glyph" style={{ background: rm.soft, color: rm.color }}>{rm.glyph}</span>
                    <span className="fg-side-related-title">{r.title}</span>
                  </button>
                );
              })}
            </div>
          </div>
          <div className="fg-side-block">
            <div className="fg-side-block-title">Stats</div>
            <div className="fg-side-stats">
              <div className="fg-side-stat"><span>Views</span><b>{item.views}</b></div>
              <div className="fg-side-stat"><span>Favorites</span><b>{item.favs + (isFav(item.id) ? 1 : 0)}</b></div>
              <div className="fg-side-stat"><span>In playlists</span><b>3</b></div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

Object.assign(window, { DiscoverView, TrendingView, ForYouView, SearchView, PlaylistsView, PlaylistDetail, ProfileView, DetailView });
