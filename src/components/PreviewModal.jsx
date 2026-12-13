import { useEffect } from 'react';
import { Check, ExternalLink, Heart, Plus, X } from 'lucide-react';
import { formatCompact, formatTime } from '../lib/session.js';
import { pornhubAutoplayUrl } from '../lib/pornhub.js';

export default function PreviewModal({ item, selected, favorite, sound, onClose, onToggleQueue, onToggleFavorite }) {
  const isPornhub = item.source === 'pornhub' || item.playback === 'embed';

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [onClose]);

  return (
    <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section className="preview-modal" role="dialog" aria-modal="true" aria-label="Clip preview">
        <button className="icon-button modal-close" onClick={onClose} aria-label="Close preview"><X size={20} /></button>
        <div className="preview-video-wrap">
          {isPornhub ? (
            <iframe
              key={item.id}
              src={pornhubAutoplayUrl(item.embedUrl)}
              title={item.title || 'Pornhub video player'}
              allow="autoplay; fullscreen; encrypted-media; picture-in-picture"
              allowFullScreen
              referrerPolicy="strict-origin-when-cross-origin"
            />
          ) : (
            <video
              key={item.id}
              src={item.hdVideo}
              poster={item.poster || item.thumbnail}
              autoPlay
              controls
              loop
              playsInline
              muted={!sound}
            />
          )}
        </div>
        <div className="preview-details">
          <div>
            <p className="eyebrow">NOW PREVIEWING</p>
            <h3>{isPornhub ? item.title : `@${item.creator}`}</h3>
            <p>{[
              isPornhub ? `@${item.creator}` : null,
              item.duration > 0 ? formatTime(item.duration) : null,
              item.views > 0 ? `${formatCompact(item.views)} views` : null,
              item.rating > 0 ? `${Math.round(item.rating)}% rating` : null,
              item.likes > 0 ? `${formatCompact(item.likes)} likes` : null,
            ].filter(Boolean).join(' · ') || `Public ${isPornhub ? 'Pornhub video' : 'RedGifs clip'}`}</p>
          </div>
          <div className="preview-actions">
            <button className={`button ${favorite ? 'button-secondary is-favorite' : 'button-secondary'}`} onClick={() => onToggleFavorite(item)}>
              <Heart size={17} fill={favorite ? 'currentColor' : 'none'} /> {favorite ? 'Saved' : 'Favorite'}
            </button>
            <button className="button button-primary" onClick={() => onToggleQueue(item)}>
              {selected ? <Check size={17} /> : <Plus size={17} />}
              {selected ? 'In lineup' : 'Add to lineup'}
            </button>
          </div>
        </div>
        <div className="preview-footer">
          <div className="preview-tags">{item.tags.slice(0, 5).map((tag) => <span key={tag}>{tag}</span>)}</div>
          <a href={item.watchUrl} target="_blank" rel="noreferrer">View on {isPornhub ? 'Pornhub' : 'RedGifs'} <ExternalLink size={13} /></a>
        </div>
      </section>
    </div>
  );
}
