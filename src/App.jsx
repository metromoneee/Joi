import { useCallback, useEffect, useReducer, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowRight,
  Check,
  Eye,
  EyeOff,
  ListVideo,
  Play,
  Radio,
  ShieldCheck,
  X,
} from 'lucide-react';
import AgeGate from './components/AgeGate.jsx';
import ImportModal from './components/ImportModal.jsx';
import Library from './components/Library.jsx';
import PreviewModal from './components/PreviewModal.jsx';
import SessionPlayer from './components/SessionPlayer.jsx';
import SessionSetup from './components/SessionSetup.jsx';
import useLocalStorage from './hooks/useLocalStorage.js';
import { fetchLibrary } from './lib/redgifs.js';
import { fetchPornhubLibrary } from './lib/pornhub.js';
import { DEFAULT_SETTINGS, sessionReducer } from './lib/session.js';

export default function App() {
  const [ageVerified, setAgeVerified] = useLocalStorage('signal-age-verified', false);
  const [storedSettings, setSettings] = useLocalStorage('signal-settings', DEFAULT_SETTINGS);
  const settings = { ...DEFAULT_SETTINGS, ...storedSettings };
  const [queue, setQueue] = useLocalStorage('signal-lineup', []);
  const [favorites, setFavorites] = useLocalStorage('signal-favorites', []);
  const [discreet, setDiscreet] = useLocalStorage('signal-discreet', false);
  const [items, setItems] = useState([]);
  const [view, setView] = useState('browse');
  const [source, setSource] = useState('redgifs');
  const [query, setQuery] = useState('');
  const [order, setOrder] = useState('trending');
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState('');
  const [previewItem, setPreviewItem] = useState(null);
  const [importOpen, setImportOpen] = useState(false);
  const [sessionOpen, setSessionOpen] = useState(false);
  const [session, dispatch] = useReducer(sessionReducer, null);
  const [toast, setToast] = useState('');
  const requestId = useRef(0);
  const toastTimer = useRef(null);

  const notify = useCallback((message) => {
    setToast(message);
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(''), 3500);
  }, []);

  useEffect(() => () => window.clearTimeout(toastTimer.current), []);

  const loadLibrary = useCallback(async (requestedPage = 1, append = false) => {
    const currentRequest = ++requestId.current;
    if (append) setLoadingMore(true);
    else setLoading(true);
    setError('');

    try {
      const fetchMedia = source === 'pornhub' ? fetchPornhubLibrary : fetchLibrary;
      const result = await fetchMedia({ query, order, page: requestedPage, count: 24 });
      if (currentRequest !== requestId.current) return;
      setItems((current) => {
        if (!append) return result.items;
        const existing = new Set(current.map((item) => item.id));
        return [...current, ...result.items.filter((item) => !existing.has(item.id))];
      });
      setPage(result.page);
      setPages(result.pages);
      setTotal(result.total);
    } catch (loadError) {
      if (currentRequest === requestId.current) setError(loadError.message);
    } finally {
      if (currentRequest === requestId.current) {
        setLoading(false);
        setLoadingMore(false);
      }
    }
  }, [query, order, source]);

  useEffect(() => {
    if (ageVerified) loadLibrary();
  }, [ageVerified, loadLibrary]);

  const toggleQueue = (item) => {
    setQueue((current) => current.some((queued) => queued.id === item.id)
      ? current.filter((queued) => queued.id !== item.id)
      : [...current, item]);
  };

  const toggleFavorite = (item) => {
    setFavorites((current) => current.some((favorite) => favorite.id === item.id)
      ? current.filter((favorite) => favorite.id !== item.id)
      : [item, ...current]);
  };

  const search = (value) => {
    const nextQuery = value.trim();
    if (nextQuery === query) loadLibrary();
    else setQuery(nextQuery);
  };

  const changeOrder = (value) => {
    if (value === order) loadLibrary();
    else setOrder(value);
  };

  const changeSource = (value) => {
    if (value === source) return;
    requestId.current += 1;
    setError('');
    setLoading(false);
    setLoadingMore(false);
    setItems([]);
    setPage(1);
    setPages(1);
    setTotal(0);
    setSource(value);
  };

  const importClip = (item) => {
    setQueue((current) => current.some((queued) => queued.id === item.id) ? current : [...current, item]);
    setItems((current) => current.some((loaded) => loaded.id === item.id) ? current : [item, ...current]);
    notify(`@${item.creator} added to your lineup`);
  };

  const startSession = () => {
    const playlist = queue.length ? queue : items;
    if (!playlist.length) {
      notify('Add at least one clip before starting.');
      return;
    }
    dispatch({ type: 'START', playlist, settings });
    setSessionOpen(true);
  };

  const closeSession = useCallback(() => {
    setSessionOpen(false);
    dispatch({ type: 'RESET' });
  }, []);

  const scrollTo = (id) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  const displayItems = view === 'favorites' ? favorites : view === 'queue' ? queue : items;

  if (!ageVerified) return <AgeGate onEnter={() => setAgeVerified(true)} />;

  return (
    <div className="app-shell">
      <header className="site-header">
        <div className="site-header-inner">
          <button className="brand brand-button" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} aria-label="JOi home">
            <span className="brand-mark" aria-hidden="true"><i /><i /><i /></span>
            <span>JOi</span>
          </button>
          <nav className="main-nav" aria-label="Main navigation">
            <button onClick={() => scrollTo('library')}>Library</button>
            <button onClick={() => scrollTo('setup')}>Session setup</button>
            <button onClick={() => scrollTo('how-it-works')}>How it works</button>
          </nav>
          <div className="header-actions">
            <span className={`connection-status ${error ? 'has-error' : ''}`}>
              <i /> {error ? 'CONNECTION ISSUE' : loading ? `SYNCING ${source.toUpperCase()}` : `${source.toUpperCase()} LIVE`}
            </span>
            <button
              className={`discreet-button ${discreet ? 'active' : ''}`}
              onClick={() => setDiscreet((value) => !value)}
              title={discreet ? 'Show media previews' : 'Blur media previews'}
            >
              {discreet ? <EyeOff size={16} /> : <Eye size={16} />}
              <span>{discreet ? 'Discreet on' : 'Discreet off'}</span>
            </button>
            <span className="adult-chip">18+</span>
          </div>
        </div>
      </header>

      <main>
        <section className="hero">
          <div className="hero-copy">
            <p className="eyebrow hero-eyebrow"><Radio size={14} /> RED LIGHT / GREEN LIGHT SESSION PLAYER</p>
            <h1>Follow the<br /><span>signal.</span></h1>
            <p className="hero-description">
              One light sets the pace. Build a lineup from live RedGifs and Pornhub
              libraries, choose your rules, and let the session unfold.
            </p>
            <div className="hero-actions">
              <button className="button button-primary" onClick={() => scrollTo('setup')}>
                <Play size={17} fill="currentColor" /> Build your session
              </button>
              <button className="button button-ghost" onClick={() => scrollTo('library')}>
                Explore library <ArrowDown size={17} />
              </button>
            </div>
            <div className="hero-assurances">
              <span><Check size={14} /> No account</span>
              <span><Check size={14} /> Local settings</span>
              <span><Check size={14} /> Full playback control</span>
            </div>
          </div>
          <div className="hero-visual" aria-hidden="true">
            <div className="demo-grid" />
            <div className="demo-header"><span><i /> LIVE SIGNAL</span><span>00:08</span></div>
            <div className="demo-orb"><i /></div>
            <strong className="demo-word">GO<span>.</span></strong>
            <p>Keep the pace</p>
            <div className="demo-timeline"><i /></div>
            <div className="demo-footer"><span>GREEN LIGHT</span><span>NEXT IN 08s</span></div>
            <div className="hero-float-card">
              <span className="float-icon"><ListVideo size={18} /></span>
              <span><small>MEDIA SOURCES</small><strong>RedGifs + Pornhub</strong></span>
              <i className="live-dot" />
            </div>
          </div>
        </section>

        <section className="how-strip" id="how-it-works" aria-label="How it works">
          <div className="how-step"><span>01</span><div><strong>Choose your media</strong><p>Search the live feed or save a personal lineup.</p></div></div>
          <div className="how-step"><span>02</span><div><strong>Set the pace</strong><p>Control session length, light timing, and probability.</p></div></div>
          <div className="how-step"><span>03</span><div><strong>Follow the light</strong><p>Green means go. Yellow means slow. Red means stop.</p></div></div>
        </section>

        <div className="workspace-layout">
          <Library
            items={displayItems}
            total={total}
            view={view}
            onViewChange={setView}
            source={source}
            onSourceChange={changeSource}
            query={query}
            onSearch={search}
            order={order}
            onOrderChange={changeOrder}
            loading={loading}
            loadingMore={loadingMore}
            error={error}
            onRefresh={() => loadLibrary()}
            onLoadMore={() => loadLibrary(page + 1, true)}
            hasMore={page < pages}
            queue={queue}
            favorites={favorites}
            discreet={discreet}
            onToggleQueue={toggleQueue}
            onToggleFavorite={toggleFavorite}
            onPreview={setPreviewItem}
            onImport={() => setImportOpen(true)}
          />
          <SessionSetup
            settings={settings}
            onSettingsChange={setSettings}
            queue={queue}
            feedItems={items}
            onToggleQueue={toggleQueue}
            onStart={startSession}
          />
        </div>
      </main>

      <footer className="site-footer">
        <div className="brand"><span className="brand-mark" aria-hidden="true"><i /><i /><i /></span><span>JOi</span></div>
        <p>Adults only. Not affiliated with RedGifs or Pornhub. Media belongs to its respective creators and platforms.</p>
        <div><a href="https://www.redgifs.com" target="_blank" rel="noreferrer">RedGifs</a><span>·</span><a href="https://www.pornhub.com" target="_blank" rel="noreferrer">Pornhub</a><span>·</span><button onClick={() => setAgeVerified(false)}>Reset age confirmation</button></div>
      </footer>

      {previewItem && (
        <PreviewModal
          item={previewItem}
          selected={queue.some((item) => item.id === previewItem.id)}
          favorite={favorites.some((item) => item.id === previewItem.id)}
          sound={settings.sound}
          onClose={() => setPreviewItem(null)}
          onToggleQueue={toggleQueue}
          onToggleFavorite={toggleFavorite}
        />
      )}
      {importOpen && <ImportModal onClose={() => setImportOpen(false)} onImport={importClip} />}
      {sessionOpen && session && <SessionPlayer session={session} dispatch={dispatch} onClose={closeSession} />}
      {toast && <div className="toast" role="status"><ShieldCheck size={17} /> {toast}<button onClick={() => setToast('')} aria-label="Dismiss notification"><X size={14} /></button></div>}
    </div>
  );
}
