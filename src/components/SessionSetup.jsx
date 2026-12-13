import { Check, ListVideo, Music2, Play, Settings2, Volume2, VolumeX, X } from 'lucide-react';

const DURATIONS = [
  { value: 5, label: '5 min' },
  { value: 10, label: '10 min' },
  { value: 20, label: '20 min' },
  { value: 30, label: '30 min' },
  { value: 0, label: 'No limit' },
];

function Toggle({ checked, onChange, label, description, icon: Icon }) {
  return (
    <button className="setting-toggle" role="switch" aria-checked={checked} onClick={() => onChange(!checked)}>
      <span className="toggle-icon"><Icon size={17} /></span>
      <span className="toggle-copy"><strong>{label}</strong><small>{description}</small></span>
      <span className={`switch ${checked ? 'is-on' : ''}`}><i /></span>
    </button>
  );
}

export default function SessionSetup({ settings, onSettingsChange, queue, feedItems, onToggleQueue, onStart }) {
  const update = (key, value) => onSettingsChange({ ...settings, [key]: value });
  const sourceCount = queue.length || feedItems.length;

  return (
    <aside className="setup-panel" id="setup" aria-labelledby="setup-title">
      <div className="setup-heading">
        <p className="eyebrow"><span className="step-number">02</span> SET THE RULES</p>
        <h2 id="setup-title">Your session<span className="accent-dot">.</span></h2>
        <p>Dial in the pace. You can pause or end at any time.</p>
      </div>

      <div className="queue-summary">
        <div className="queue-summary-top">
          <span><ListVideo size={16} /> Session lineup</span>
          <strong>{queue.length ? `${queue.length} selected` : 'Current feed'}</strong>
        </div>
        {queue.length ? (
          <div className="queue-mini-list">
            {queue.slice(0, 3).map((item, index) => (
              <div className="queue-mini-item" key={item.id}>
                <img src={item.thumbnail || item.poster} alt="" />
                <span><small>CLIP {String(index + 1).padStart(2, '0')}</small>@{item.creator}</span>
                <button className="icon-button" onClick={() => onToggleQueue(item)} aria-label={`Remove @${item.creator} from lineup`}><X size={14} /></button>
              </div>
            ))}
            {queue.length > 3 && <p className="queue-more">+ {queue.length - 3} more clips in your lineup</p>}
          </div>
        ) : (
          <p className="queue-fallback">
            {feedItems.length
              ? `${feedItems.length} loaded clips will be shuffled. Add favorites to take full control.`
              : 'Load the library or add a RedGifs link to begin.'}
          </p>
        )}
      </div>

      <div className="setup-group">
        <div className="setting-label"><span>Session length</span><strong>{settings.duration ? `${settings.duration} minutes` : 'Unlimited'}</strong></div>
        <div className="duration-options">
          {DURATIONS.map((duration) => (
            <button
              key={duration.value}
              className={settings.duration === duration.value ? 'active' : ''}
              onClick={() => update('duration', duration.value)}
            >
              {duration.label}
            </button>
          ))}
        </div>
      </div>

      <div className="setup-group">
        <div className="setting-label"><span>Light timing</span><strong>{settings.minLight}–{settings.maxLight} sec</strong></div>
        <div className="range-row">
          <label>Min <input
            type="range"
            min="3"
            max="30"
            value={settings.minLight}
            onChange={(event) => {
              const minLight = Number(event.target.value);
              onSettingsChange({ ...settings, minLight, maxLight: Math.max(minLight, settings.maxLight) });
            }}
          /></label>
          <label>Max <input
            type="range"
            min="3"
            max="45"
            value={settings.maxLight}
            onChange={(event) => {
              const maxLight = Number(event.target.value);
              onSettingsChange({ ...settings, maxLight, minLight: Math.min(maxLight, settings.minLight) });
            }}
          /></label>
        </div>
      </div>

      <div className="setup-group">
        <div className="setting-label"><span>Green light chance</span><strong className="green-text">{settings.greenChance}%</strong></div>
        <input
          className="full-range"
          type="range"
          min="10"
          max="90"
          step="5"
          value={settings.greenChance}
          onChange={(event) => update('greenChance', Number(event.target.value))}
          aria-label="Green light chance"
        />
        <div className="range-legend"><span>More red</span><span>More green</span></div>
      </div>

      <div className="setup-toggles">
        <Toggle
          checked={settings.yellowEnabled}
          onChange={(value) => update('yellowEnabled', value)}
          label="Yellow light"
          description="Add slow-down intervals"
          icon={Settings2}
        />
        <Toggle
          checked={settings.sound}
          onChange={(value) => update('sound', value)}
          label="Clip audio"
          description="You can mute during playback"
          icon={settings.sound ? Volume2 : VolumeX}
        />
        <Toggle
          checked={settings.metronome}
          onChange={(value) => update('metronome', value)}
          label="Metronome"
          description="Green steady · yellow half-time · red silent"
          icon={Music2}
        />
      </div>

      {settings.metronome && (
        <div className="metronome-settings">
          <div className="setting-label"><span>Tempo</span><strong>{settings.bpm} BPM</strong></div>
          <input
            className="full-range"
            type="range"
            min="40"
            max="180"
            step="5"
            value={settings.bpm}
            onChange={(event) => update('bpm', Number(event.target.value))}
            aria-label="Metronome tempo"
          />
          <div className="setting-label metronome-volume-label"><span>Beat volume</span><strong>{settings.metronomeVolume}%</strong></div>
          <input
            className="full-range"
            type="range"
            min="0"
            max="100"
            step="5"
            value={settings.metronomeVolume}
            onChange={(event) => update('metronomeVolume', Number(event.target.value))}
            aria-label="Metronome volume"
          />
        </div>
      )}

      <button className="button button-primary start-session-button" onClick={onStart} disabled={!sourceCount}>
        <Play size={18} fill="currentColor" /> Start session
        <span>{sourceCount} {sourceCount === 1 ? 'clip' : 'clips'}</span>
      </button>
      <p className="setup-note"><Check size={13} /> No account. Your lineup and settings stay on this device.</p>
    </aside>
  );
}
