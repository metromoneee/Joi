import { useEffect, useState } from 'react';
import {
  ArrowDown,
  Heart,
  Library as LibraryIcon,
  Link2,
  ListVideo,
  LoaderCircle,
  RefreshCw,
  Search,
} from 'lucide-react';
import MediaCard from './MediaCard.jsx';

const ORDER_OPTIONS = [
  { value: 'trending', label: 'Trending' },
  { value: 'latest', label: 'Latest' },
  { value: 'top7', label: 'Top week' },
  { value: 'top28', label: 'Top month' },
];

export default function Library({
  items,
  total,
  view,
  onViewChange,
  source,
  onSourceChange,
  query,
  onSearch,
  order,
  onOrderChange,
  loading,
  loadingMore,
  error,
  onRefresh,
  onLoadMore,
  hasMore,
  queue,
  favorites,
  discreet,
  onToggleQueue,
  onToggleFavorite,
  onPreview,
  onImport,
}) {
  const [searchInput, setSearchInput] = useState(query);

  useEffect(() => setSearchInput(query), [query]);

  const submitSearch = (event) => {
    event.preventDefault();
    onViewChange('browse');
    onSearch(searchInput);
  };

  const emptyCopy = {
    favorites: ['No favorites yet', 'Select the heart on any clip to keep it here.'],
    queue: ['Your lineup is empty', 'Add clips with the plus button, or start with the current feed.'],
    browse: ['No clips found', 'Try another tag or clear your search.'],
  };
  const [emptyTitle, emptyBody] = emptyCopy[view];

  return (
    <section className="library-section" id="library" aria-labelledby="library-title">
      <div className="section-heading library-heading">
        <div>
          <p className="eyebrow"><span className="step-number">01</span> CHOOSE YOUR MEDIA</p>
          <h2 id="library-title">The library<span className="accent-dot">.</span></h2>
          <p>Live from RedGifs and Pornhub. Search, preview, and build your lineup.</p>
        </div>
        <button className="button button-secondary import-button" onClick={onImport}>
          <Link2 size={16} /> Add media link
        </button>
      </div>

      <div className="library-toolbar">
        <form className="search-form" onSubmit={submitSearch} role="search">
          <Search size={18} />
          <input
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
            placeholder={source === 'pornhub' ? 'Search Pornhub videos' : 'Search RedGifs tags'}
            aria-label={source === 'pornhub' ? 'Search Pornhub videos' : 'Search RedGifs tags'}
          />
          {searchInput && (
            <button
              type="button"
              className="clear-search"
              onClick={() => {
                setSearchInput('');
                onSearch('');
              }}
            >
              Clear
            </button>
          )}
          <button className="search-submit" type="submit">Search</button>
        </form>
        <button
          className="icon-button refresh-button"
          onClick={onRefresh}
          disabled={loading}
          aria-label="Refresh library"
          title="Refresh library"
        >
          <RefreshCw size={17} className={loading ? 'spin' : ''} />
        </button>
      </div>

      <div className="source-row">
        <span>Media source</span>
        <div className="source-selector" aria-label="Media source">
          <button className={source === 'redgifs' ? 'active redgifs' : ''} onClick={() => onSourceChange('redgifs')}>
            <i /> RedGifs
          </button>
          <button className={source === 'pornhub' ? 'active pornhub' : ''} onClick={() => onSourceChange('pornhub')}>
            <i /> Pornhub
          </button>
        </div>
        <small>{source === 'pornhub' ? 'Official embedded player' : 'Native clip playback'}</small>
      </div>

      <div className="library-subtoolbar">
        <div className="collection-tabs" role="tablist" aria-label="Media collections">
          <button className={view === 'browse' ? 'active' : ''} onClick={() => onViewChange('browse')} role="tab">
            <LibraryIcon size={15} /> Browse
          </button>
          <button className={view === 'queue' ? 'active' : ''} onClick={() => onViewChange('queue')} role="tab">
            <ListVideo size={15} /> Lineup <span>{queue.length}</span>
          </button>
          <button className={view === 'favorites' ? 'active' : ''} onClick={() => onViewChange('favorites')} role="tab">
            <Heart size={15} /> Favorites <span>{favorites.length}</span>
          </button>
        </div>
        {view === 'browse' && (
          <div className="order-options" aria-label="Sort media">
            {ORDER_OPTIONS.map((option) => (
              <button
                key={option.value}
                className={order === option.value ? 'active' : ''}
                onClick={() => onOrderChange(option.value)}
              >
                {option.label}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="results-line">
        <span>
          {view === 'browse'
            ? <><i className="live-dot" /> {loading && !items.length
              ? `Connecting to ${source === 'pornhub' ? 'Pornhub' : 'RedGifs'}`
              : source === 'pornhub'
                ? `${total.toLocaleString()}+ videos loaded from Pornhub`
                : `${total.toLocaleString()}+ clips in this feed`}</>
            : `${items.length} ${items.length === 1 ? 'clip' : 'clips'}`}
        </span>
        <span>{source === 'pornhub' ? 'Official Pornhub player' : 'Videos play muted in previews'}</span>
      </div>

      {error && view === 'browse' && (
        <div className="error-banner" role="alert">
          <div><strong>Library unavailable</strong><p>{error}</p></div>
          <button className="button button-secondary" onClick={onRefresh}>Try again</button>
        </div>
      )}

      {loading && !items.length && view === 'browse' ? (
        <div className="media-grid" aria-label="Loading media">
          {Array.from({ length: 8 }, (_, index) => (
            <div className="media-skeleton" key={index}><span /><i /><i /></div>
          ))}
        </div>
      ) : items.length ? (
        <div className="media-grid">
          {items.map((item) => (
            <MediaCard
              key={item.id}
              item={item}
              selected={queue.some((queued) => queued.id === item.id)}
              favorite={favorites.some((favorite) => favorite.id === item.id)}
              discreet={discreet}
              onToggleQueue={onToggleQueue}
              onToggleFavorite={onToggleFavorite}
              onPreview={onPreview}
            />
          ))}
        </div>
      ) : !(loading && view === 'browse') ? (
        <div className="empty-state">
          <span>{view === 'favorites' ? <Heart size={26} /> : view === 'queue' ? <ListVideo size={26} /> : <Search size={26} />}</span>
          <h3>{emptyTitle}</h3>
          <p>{emptyBody}</p>
          {view !== 'browse' && <button className="button button-secondary" onClick={() => onViewChange('browse')}>Browse library</button>}
        </div>
      ) : null}

      {view === 'browse' && hasMore && items.length > 0 && (
        <div className="load-more-wrap">
          <button className="button button-secondary" onClick={onLoadMore} disabled={loadingMore}>
            {loadingMore ? <LoaderCircle size={17} className="spin" /> : <ArrowDown size={17} />}
            {loadingMore ? 'Loading clips' : 'Load more clips'}
          </button>
        </div>
      )}
    </section>
  );
}
