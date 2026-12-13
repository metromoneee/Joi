import { useState } from 'react';
import { Check, ExternalLink, Heart, Plus, Volume2, VolumeX } from 'lucide-react';
import { formatCompact, formatTime } from '../lib/session.js';

export default function MediaCard({
  item,
  selected,
  favorite,
  discreet,
  onToggleQueue,
  onToggleFavorite,
  onPreview,
}) {
  const [hovered, setHovered] = useState(false);
  const [previewFailed, setPreviewFailed] = useState(false);
  const isPornhub = item.source === 'pornhub' || item.playback === 'embed';

  return (
    <article
      className={`media-card ${selected ? 'is-selected' : ''}`}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div className={`media-frame ${discreet ? 'is-discreet' : ''}`}>
        <img src={item.thumbnail || item.poster} alt="" loading="lazy" />
        {hovered && !discreet && !previewFailed && item.video && (
          <video
            src={item.video}
            poster={item.poster}
            muted
            loop
            autoPlay
            playsInline
            preload="none"
            onError={() => setPreviewFailed(true)}
          />
        )}
        <div className="media-shade" />
        <div className="media-topline">
          <span className={`source-badge ${isPornhub ? 'pornhub' : 'redgifs'}`}>{isPornhub ? 'PORNHUB' : 'REDGIFS'}</span>
          {item.duration > 0 && <span className="media-duration">{formatTime(item.duration)}</span>}
          {item.hasAudio !== null && (
            <span className="media-audio" title={item.hasAudio ? 'Has audio' : 'No audio'}>
              {item.hasAudio ? <Volume2 size={13} /> : <VolumeX size={13} />}
            </span>
          )}
        </div>
        <button
          className={`select-button ${selected ? 'is-active' : ''}`}
          onClick={() => onToggleQueue(item)}
          aria-label={selected ? 'Remove from session queue' : 'Add to session queue'}
          title={selected ? 'Remove from queue' : 'Add to queue'}
        >
          {selected ? <Check size={17} /> : <Plus size={17} />}
        </button>
        <button className="preview-hit" onClick={() => onPreview(item)} aria-label="Preview clip" title="Open preview">
          <span className="preview-text">Open preview</span>
        </button>
        {discreet && <span className="discreet-label">Preview hidden</span>}
      </div>
      <div className="media-info">
        <div className="media-meta-row">
          <a href={item.watchUrl} target="_blank" rel="noreferrer" className="creator-link">
            @{item.creator} <ExternalLink size={11} />
          </a>
          <button
            className={`icon-button favorite-button ${favorite ? 'is-favorite' : ''}`}
            onClick={() => onToggleFavorite(item)}
            aria-label={favorite ? 'Remove from favorites' : 'Add to favorites'}
          >
            <Heart size={16} fill={favorite ? 'currentColor' : 'none'} />
          </button>
        </div>
        {item.title && <div className="media-title" title={item.title}>{item.title}</div>}
        <div className="media-tags">
          {item.views > 0 && <span>{formatCompact(item.views)} views</span>}
          {item.tags.slice(0, 1).map((tag) => <span key={tag}>{tag}</span>)}
        </div>
      </div>
    </article>
  );
}
