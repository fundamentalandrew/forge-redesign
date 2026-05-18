// Root App: state, view router, tweaks.
const { useState: useStateA, useEffect: useEffectA, useMemo: useMemoA, useCallback } = React;

const TWEAK_DEFAULTS = /*EDITMODE-BEGIN*/{
  "accent": "#ff7a45",
  "aiMarkers": true
}/*EDITMODE-END*/;

function App() {
  const [t, setTweak] = useTweaks(TWEAK_DEFAULTS);
  const [view, setView] = useStateA({ name: 'home' });
  const [query, setQuery] = useStateA('');
  const [typeFilter, setTypeFilter] = useStateA('all');
  const [sort, setSort] = useStateA('recent');
  const [activeTags, setActiveTags] = useStateA([]);
  const [favorites, setFavorites] = useStateA(new Set(['i3', 'i6', 'i9']));
  const [items, setItems] = useStateA(ITEMS);
  const [playlists, setPlaylists] = useStateA(PLAYLISTS);
  const [shareOpen, setShareOpen] = useStateA(false);
  const [toast, setToast] = useStateA(null);
  const [plPickerFor, setPlPickerFor] = useStateA(null);

  // View-preference state (was in Tweaks; surfaced as inline controls now)
  const [layout, setLayout] = useStateA('grid');           // 'grid' | 'list'
  const [sidebarCollapsed, setSidebarCollapsed] = useStateA(false);
  const density = 'comfortable';

  // Reflect accent tweak into CSS custom prop
  useEffectA(() => {
    document.documentElement.style.setProperty('--accent', t.accent);
    document.documentElement.style.setProperty('--accent-soft', t.accent + '1f');
    document.documentElement.style.setProperty('--accent-glow', t.accent + '33');
    document.documentElement.dataset.aiMarkers = t.aiMarkers ? 'on' : 'off';
  }, [t.accent, t.aiMarkers]);

  // Keyboard shortcuts
  useEffectA(() => {
    function onKey(e) {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
      if (e.key === 'n' || e.key === 'N') { setShareOpen(true); }
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') { e.preventDefault(); setView({ name: 'search' }); }
      if (e.key === 'Escape') { setShareOpen(false); setPlPickerFor(null); }
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  function showToast(msg) {
    setToast(msg);
    setTimeout(() => setToast(null), 2200);
  }

  const fav = useCallback((id) => {
    setFavorites(prev => {
      const next = new Set(prev);
      if (next.has(id)) { next.delete(id); }
      else { next.add(id); showToast('Favorited ★'); }
      return next;
    });
  }, []);

  const isFav = useCallback((id) => favorites.has(id), [favorites]);

  function openItem(item) { setView({ name: 'detail', id: item.id }); window.scrollTo(0, 0); }
  function backToHome() { setView({ name: 'home' }); }
  function openPlaylist(id) { setView({ name: 'playlist', id }); }

  function addPl(itemId) { setPlPickerFor(itemId); }
  function commitAddToPlaylist(plId) {
    setPlaylists(prev => prev.map(p => p.id === plId && !p.items.includes(plPickerFor) ? { ...p, items: [plPickerFor, ...p.items] } : p));
    showToast('Saved to playlist ✓');
    setPlPickerFor(null);
  }

  function publishItem(payload) {
    const newItem = {
      id: 'new-' + Date.now(),
      type: payload.type,
      author: CURRENT_USER,
      title: payload.title,
      summary: payload.summary,
      tags: payload.tags,
      ts: 'just now',
      favs: 0, views: 0, addedDays: 0,
      preview: { kind: payload.type, accent: TYPE_META[payload.type].color, host: payload.source },
      ...payload,
      body: payload.raw,
    };
    setItems(prev => [newItem, ...prev]);
    showToast('Shared with the team ✓');
    setView({ name: 'detail', id: newItem.id });
  }

  // Filtered items
  const filteredItems = useMemoA(() => {
    let out = items;
    if (typeFilter !== 'all') out = out.filter(i => i.type === typeFilter);
    if (activeTags.length) out = out.filter(i => activeTags.every(t => i.tags.includes(t)));
    if (sort === 'popular') out = [...out].sort((a, b) => b.favs - a.favs);
    else if (sort === 'discussed') out = [...out].sort((a, b) => b.views - a.views);
    else out = [...out].sort((a, b) => a.addedDays - b.addedDays);
    return out;
  }, [items, typeFilter, activeTags, sort]);

  function clearTag(tag) { setActiveTags(activeTags.filter(t => t !== tag)); }

  // pick view
  let mainView;
  const showHeaderFilters = ['home', 'trending', 'foryou'].includes(view.name);

  if (view.name === 'home') {
    mainView = <DiscoverView items={filteredItems} openItem={openItem} fav={fav} isFav={isFav} addPl={addPl} layout={layout} setLayout={setLayout} density={density} playlists={playlists} onOpenPlaylist={openPlaylist} />;
  } else if (view.name === 'trending') {
    mainView = <TrendingView items={filteredItems} openItem={openItem} fav={fav} isFav={isFav} addPl={addPl} layout={layout} setLayout={setLayout} density={density} />;
  } else if (view.name === 'foryou') {
    mainView = <ForYouView items={items} openItem={openItem} fav={fav} isFav={isFav} addPl={addPl} layout={layout} setLayout={setLayout} density={density} favoriteIds={favorites} />;
  } else if (view.name === 'search') {
    mainView = <SearchView items={items} openItem={openItem} fav={fav} isFav={isFav} addPl={addPl} layout={layout} setLayout={setLayout} density={density} query={query} setQuery={setQuery} />;
  } else if (view.name === 'playlists') {
    mainView = <PlaylistsView playlists={playlists} items={items} onOpenPlaylist={openPlaylist} onCreate={() => showToast('Playlist creation coming soon')} />;
  } else if (view.name === 'playlist') {
    mainView = <PlaylistDetail playlistId={view.id} playlists={playlists} items={items} openItem={openItem} fav={fav} isFav={isFav} addPl={addPl} layout={layout} setLayout={setLayout} density={density} back={() => setView({ name: 'playlists' })} />;
  } else if (view.name === 'favorites') {
    const favs = items.filter(i => favorites.has(i.id));
    mainView = (
      <div className="fg-view" data-screen-label="Favorites">
        <div className="fg-banner"><h1 className="fg-banner-title">Your favorites.</h1><p className="fg-banner-sub">{favs.length} things you starred. They follow you across views.</p></div>
        <CardGrid items={favs} openItem={openItem} fav={fav} isFav={isFav} addPl={addPl} layout={layout} setLayout={setLayout} density={density} />
      </div>
    );
  } else if (view.name === 'mine') {
    const mine = items.filter(i => i.author === CURRENT_USER);
    mainView = (
      <div className="fg-view" data-screen-label="My shares">
        <div className="fg-banner"><h1 className="fg-banner-title">What you've shared.</h1><p className="fg-banner-sub">{mine.length} contributions. Keep them coming.</p></div>
        <CardGrid items={mine} openItem={openItem} fav={fav} isFav={isFav} addPl={addPl} layout={layout} setLayout={setLayout} density={density} />
      </div>
    );
  } else if (view.name === 'profile') {
    mainView = <ProfileView handle={view.handle} items={items} openItem={openItem} fav={fav} isFav={isFav} addPl={addPl} layout={layout} setLayout={setLayout} density={density} back={backToHome} favoriteIds={favorites} playlists={playlists} />;
  } else if (view.name === 'detail') {
    const item = items.find(i => i.id === view.id);
    if (item) mainView = <DetailView item={item} items={items} openItem={openItem} fav={fav} isFav={isFav} addPl={addPl} back={backToHome} />;
  }

  return (
    <div className={"fg-app" + (sidebarCollapsed ? " is-no-sidebar" : "")}>
      <Sidebar
        view={view}
        setView={setView}
        collapsed={sidebarCollapsed}
        onToggleCollapsed={() => setSidebarCollapsed(c => !c)}
        onShare={() => setShareOpen(true)}
        playlists={playlists}
        onOpenPlaylist={openPlaylist}
      />

      <main className="fg-main">
        {showHeaderFilters && (
          <Header
            query={query}
            setQuery={setQuery}
            onSearchEnter={() => setView({ name: 'search' })}
            activeTags={activeTags}
            clearTag={clearTag}
            sort={sort}
            setSort={setSort}
            typeFilter={typeFilter}
            setTypeFilter={setTypeFilter}
          />
        )}
        <div className="fg-main-scroll">
          {mainView}
        </div>
      </main>

      <ShareFlow open={shareOpen} onClose={() => setShareOpen(false)} onPublish={publishItem} />

      {plPickerFor && (
        <PlaylistPicker
          playlists={playlists}
          onClose={() => setPlPickerFor(null)}
          onPick={commitAddToPlaylist}
        />
      )}

      {toast && (
        <div className="fg-toast">{toast}</div>
      )}

      <TweaksPanel>
        <TweakSection label="Accent" />
        <TweakColor label="Accent color" value={t.accent}
          options={['#ff7a45', '#7c5cff', '#3ddc84', '#5eb3ff']}
          onChange={v => setTweak('accent', v)} />
        <TweakSection label="Display" />
        <TweakToggle label="AI markers" value={t.aiMarkers} onChange={v => setTweak('aiMarkers', v)} />
      </TweaksPanel>
    </div>
  );
}

function PlaylistPicker({ playlists, onClose, onPick }) {
  return (
    <div className="fg-modal-scrim" onClick={onClose}>
      <div className="fg-modal fg-modal-sm" onClick={e => e.stopPropagation()}>
        <div className="fg-modal-head">
          <div className="fg-modal-title">
            <span className="fg-modal-eyebrow">Save to playlist</span>
            <span className="fg-modal-step">Pick one or make a new one</span>
          </div>
          <button className="fg-modal-x" onClick={onClose}>×</button>
        </div>
        <div className="fg-modal-body">
          <div className="fg-pl-picker-list">
            {playlists.map(p => (
              <button key={p.id} className="fg-pl-picker-row" onClick={() => onPick(p.id)} style={{ '--accent': p.color }}>
                <span className="fg-pl-picker-glyph" style={{ background: p.color + '22', color: p.color, borderColor: p.color + '44' }}>▤</span>
                <div className="fg-pl-picker-meta">
                  <div className="fg-pl-picker-name">{p.name}</div>
                  <div className="fg-pl-picker-sub">{p.items.length} items · curated by {TEAM[p.owner].name.split(' ')[0]}</div>
                </div>
                <span className="fg-pl-picker-add">+</span>
              </button>
            ))}
            <button className="fg-pl-picker-row fg-pl-picker-new" onClick={() => onPick('new')}>
              <span className="fg-pl-picker-glyph fg-pl-picker-glyph-new">+</span>
              <div className="fg-pl-picker-meta">
                <div className="fg-pl-picker-name">New playlist…</div>
                <div className="fg-pl-picker-sub">Start a new collection</div>
              </div>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(<App />);
