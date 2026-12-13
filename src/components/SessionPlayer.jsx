import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ExternalLink,
  Maximize2,
  Music2,
  Pause,
  Play,
  RotateCcw,
  SkipForward,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { formatTime, LIGHT_COPY } from '../lib/session.js';
import { pornhubAutoplayUrl } from '../lib/pornhub.js';
import { getMetronomeBpm } from '../lib/metronome.js';
import useMetronome from '../hooks/useMetronome.js';

export default function SessionPlayer({ session, dispatch, onClose }) {
  const rootRef = useRef(null);
  const videoRef = useRef(null);
  const [muted, setMuted] = useState(!session.settings.sound);
  const [metronomeEnabled, setMetronomeEnabled] = useState(Boolean(session.settings.metronome));
  const [videoError, setVideoError] = useState(false);
  const item = session.playlist[session.currentIndex];
  const copy = LIGHT_COPY[session.light];
  const isEnded = session.status === 'ended';
  const isPaused = session.status === 'paused';
  const isPornhub = item.source === 'pornhub' || item.playback === 'embed';
  const sessionSeconds = session.settings.duration * 60;
  const sessionProgress = sessionSeconds ? Math.min(100, (session.elapsed / sessionSeconds) * 100) : 0;
  const lightProgress = session.lightDuration ? Math.max(0, session.lightRemaining / session.lightDuration) : 0;
  const metronomeBpm = getMetronomeBpm(session.light, session.settings.bpm);

  useMetronome({
    enabled: metronomeEnabled,
    status: session.status,
    light: session.light,
    bpm: session.settings.bpm,
    volume: session.settings.metronomeVolume,
  });

  useEffect(() => {
    if (session.status !== 'running') return undefined;
    let lastTick = performance.now();
    const timer = window.setInterval(() => {
      const now = performance.now();
      dispatch({ type: 'TICK', seconds: (now - lastTick) / 1000 });
      lastTick = now;
    }, 250);
    return () => window.clearInterval(timer);
  }, [session.status, dispatch]);

  useEffect(() => {
    setVideoError(false);
  }, [session.currentIndex]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = muted;
    if (session.status === 'running') {
      video.play().catch(() => {});
    } else {
      video.pause();
    }
  }, [session.status, session.currentIndex, muted]);

  const toggleFullscreen = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await rootRef.current?.requestFullscreen();
    } catch {
      // Fullscreen availability depends on the browser and embedding context.
    }
  };

  useEffect(() => {
    const onKeyDown = (event) => {
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(event.target.tagName)) return;
      if (event.code === 'Space') {
        event.preventDefault();
        dispatch({ type: 'TOGGLE_PAUSE' });
      } else if (event.key.toLowerCase() === 'n') {
        dispatch({ type: 'SKIP' });
      } else if (event.key.toLowerCase() === 'm' && !isPornhub) {
        setMuted((value) => !value);
      } else if (event.key.toLowerCase() === 'b') {
        setMetronomeEnabled((value) => !value);
      } else if (event.key.toLowerCase() === 'f') {
        toggleFullscreen();
      }
    };
    document.addEventListener('keydown', onKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [dispatch, isPornhub]);

  const restart = () => {
    setMuted(!session.settings.sound);
    setMetronomeEnabled(Boolean(session.settings.metronome));
    dispatch({ type: 'START', playlist: session.playlist, settings: session.settings });
  };

  return (
    <div className={`session-player light-${session.light} ${isPaused ? 'is-paused' : ''}`} ref={rootRef}>
      <div className="session-ambient" />
      <header className="session-header">
        <div className="brand">
          <span className="brand-mark" aria-hidden="true"><i /><i /><i /></span>
          <span>JOi</span>
        </div>
        <div className="session-header-center">
          <span>SESSION</span>
          <strong>{formatTime(session.elapsed)}</strong>
          <small>{sessionSeconds ? `/ ${formatTime(sessionSeconds)}` : '/ NO LIMIT'}</small>
        </div>
        <button className="button session-end-button" onClick={() => dispatch({ type: 'END' })}>
          <X size={16} /> End session
        </button>
      </header>
      <div className="session-progress"><i style={{ width: `${sessionProgress}%` }} /></div>

      {isEnded ? (
        <main className="session-summary">
          <div className="summary-signal"><span /><span /><span /></div>
          <p className="eyebrow">SESSION COMPLETE</p>
          <h1>You followed<br />the signal.</h1>
          <p className="summary-subtitle">Take a breath. Your session stats are ready.</p>
          <div className="summary-stats">
            <div><strong>{formatTime(session.elapsed)}</strong><span>Total time</span></div>
            <div><strong>{session.clips}</strong><span>Clips played</span></div>
            <div><strong>{session.lightCounts.green}</strong><span>Green lights</span></div>
            <div><strong>{session.lightCounts.red}</strong><span>Red lights</span></div>
          </div>
          <div className="summary-actions">
            <button className="button button-primary" onClick={restart}><RotateCcw size={17} /> Play again</button>
            <button className="button button-secondary" onClick={onClose}><ArrowLeft size={17} /> Back to library</button>
          </div>
        </main>
      ) : (
        <main className="session-stage">
          <section className="session-video-panel">
            <div className="video-attribution">
              <span><i /> NOW PLAYING · {isPornhub ? 'PORNHUB' : 'REDGIFS'}</span>
              <a href={item.watchUrl} target="_blank" rel="noreferrer">@{item.creator} <ExternalLink size={12} /></a>
            </div>
            <div className="session-video-wrap">
              {isPornhub ? (
                !isPaused && (
                  <iframe
                    key={item.id}
                    className="session-embed"
                    src={pornhubAutoplayUrl(item.embedUrl)}
                    title={item.title || 'Pornhub video player'}
                    allow="autoplay; fullscreen; encrypted-media; picture-in-picture"
                    allowFullScreen
                    referrerPolicy="strict-origin-when-cross-origin"
                  />
                )
              ) : !videoError ? (
                <video
                  key={item.id}
                  ref={videoRef}
                  src={item.hdVideo}
                  poster={item.poster || item.thumbnail}
                  autoPlay
                  playsInline
                  muted={muted}
                  onEnded={() => dispatch({ type: 'SKIP' })}
                  onError={() => setVideoError(true)}
                />
              ) : (
                <div className="video-error">
                  <img src={item.poster || item.thumbnail} alt="" />
                  <div><strong>This clip could not be loaded.</strong><p>Open it on RedGifs or skip to the next clip.</p><button className="button button-secondary" onClick={() => dispatch({ type: 'SKIP' })}><SkipForward size={16} /> Skip clip</button></div>
                </div>
              )}
              {isPaused && (
                <div className="paused-overlay">
                  <span className="paused-rule" aria-hidden="true" />
                  <strong>Session paused</strong>
                  <p>{isPornhub ? 'The embedded player is closed while paused and will reload on resume.' : 'Press Space or select resume when you are ready.'}</p>
                  <button className="button button-primary" onClick={() => dispatch({ type: 'TOGGLE_PAUSE' })}><Play size={17} fill="currentColor" /> Resume</button>
                </div>
              )}
            </div>
            <div className="video-bottom-line">
              <span>CLIP {String(session.clips).padStart(2, '0')}</span>
              <span>{isPornhub ? 'OFFICIAL EMBED' : `${item.width} × ${item.height}`}</span>
              <span>{item.duration > 0 ? formatTime(item.duration) : isPornhub ? 'PORNHUB' : 'REDGIFS'}</span>
            </div>
          </section>

          <aside className="light-console">
            <p className="eyebrow">CURRENT SIGNAL</p>
            <div className="signal-rule" aria-hidden="true"><i /></div>
            <div className="light-copy">
              <span>{copy.subline}</span>
              <h1>{copy.label}<i>.</i></h1>
              <p>{copy.instruction}</p>
            </div>
            <div className="light-timer">
              <div><span>Next signal in</span><strong>{Math.ceil(session.lightRemaining)}s</strong></div>
              <div className="light-progress-track"><i style={{ width: `${lightProgress * 100}%` }} /></div>
            </div>
            <div className="session-controls">
              <button className="control-main" onClick={() => dispatch({ type: 'TOGGLE_PAUSE' })}>
                {isPaused ? <Play size={20} fill="currentColor" /> : <Pause size={20} fill="currentColor" />}
                <span>{isPaused ? 'Resume' : 'Pause'}</span>
              </button>
              <button onClick={() => dispatch({ type: 'SKIP' })} title="Skip clip (N)"><SkipForward size={20} /><span>Skip</span></button>
              <button
                onClick={() => setMuted((value) => !value)}
                title={isPornhub ? 'Use the Pornhub player audio controls' : 'Toggle audio (M)'}
                disabled={isPornhub}
              >
                {muted ? <VolumeX size={20} /> : <Volume2 size={20} />}<span>{isPornhub ? 'Embed' : muted ? 'Muted' : 'Audio'}</span>
              </button>
              <button
                className={metronomeEnabled ? 'beat-enabled' : ''}
                onClick={() => setMetronomeEnabled((value) => !value)}
                title="Toggle metronome (B)"
              >
                <Music2 size={20} /><span>{metronomeEnabled ? 'Beat on' : 'Beat off'}</span>
              </button>
              <button onClick={toggleFullscreen} title="Fullscreen (F)"><Maximize2 size={20} /><span>Expand</span></button>
            </div>
            {metronomeEnabled && (
              <div className={`metronome-status ${session.status === 'paused' || session.light === 'red' ? 'is-silent' : ''}`}>
                <Music2 size={12} />
                <span>{session.status === 'paused' || session.light === 'red'
                  ? 'Beat paused'
                  : `${metronomeBpm} BPM · ${session.light === 'yellow' ? 'Half time' : 'Steady beat'}`}</span>
              </div>
            )}
            <div className="console-meta">
              <span><i className={`mini-light ${session.light}`} /> {session.light.toUpperCase()} ACTIVE</span>
              <span>{session.clips} / {session.playlist.length} CLIPS</span>
            </div>
          </aside>
        </main>
      )}

      {!isEnded && (
        <footer className="session-shortcuts">
          <span><kbd>SPACE</kbd> Play / pause</span>
          <span><kbd>N</kbd> Next clip</span>
          <span><kbd>M</kbd> {isPornhub ? 'Use embed audio' : 'Mute'}</span>
          <span><kbd>B</kbd> Metronome</span>
          <span><kbd>F</kbd> Fullscreen</span>
        </footer>
      )}
    </div>
  );
}
