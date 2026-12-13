import { useEffect, useState } from 'react';
import { ArrowRight, Link2, LoaderCircle, X } from 'lucide-react';
import { fetchGifById, parseRedGifsId } from '../lib/redgifs.js';
import { fetchPornhubById, parsePornhubId } from '../lib/pornhub.js';

export default function ImportModal({ onClose, onImport }) {
  const [value, setValue] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const onKeyDown = (event) => event.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const submit = async (event) => {
    event.preventDefault();
    const pornhubId = parsePornhubId(value);
    const redgifsId = pornhubId ? null : parseRedGifsId(value);
    if (!pornhubId && !redgifsId) {
      setError('Enter a valid RedGifs or Pornhub watch or embed link.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const item = pornhubId ? await fetchPornhubById(pornhubId) : await fetchGifById(redgifsId);
      onImport(item);
      onClose();
    } catch (importError) {
      setError(importError.message || 'That clip could not be imported.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section className="import-modal" role="dialog" aria-modal="true" aria-labelledby="import-title">
        <button className="icon-button modal-close" onClick={onClose} aria-label="Close import dialog"><X size={20} /></button>
        <span className="import-icon"><Link2 size={23} /></span>
        <p className="eyebrow">ADD TO YOUR LINEUP</p>
        <h2 id="import-title">Import a media clip.</h2>
        <p>Paste a public RedGifs or Pornhub watch link, embed link, or clip ID. Media stays hosted by its source.</p>
        <form onSubmit={submit}>
          <label htmlFor="media-url">RedGifs or Pornhub URL</label>
          <input
            id="media-url"
            value={value}
            onChange={(event) => setValue(event.target.value)}
            placeholder="https://www.pornhub.com/view_video.php?viewkey=..."
            autoFocus
            autoComplete="off"
          />
          {error && <p className="form-error" role="alert">{error}</p>}
          <button className="button button-primary button-full" disabled={loading || !value.trim()}>
            {loading ? <LoaderCircle size={17} className="spin" /> : <ArrowRight size={17} />}
            {loading ? 'Importing clip' : 'Add to lineup'}
          </button>
        </form>
      </section>
    </div>
  );
}
