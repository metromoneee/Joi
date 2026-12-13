export const DEFAULT_SETTINGS = {
  duration: 10,
  minLight: 6,
  maxLight: 14,
  greenChance: 55,
  yellowEnabled: true,
  sound: false,
  metronome: false,
  bpm: 100,
  metronomeVolume: 35,
};

export const LIGHT_COPY = {
  green: { label: 'GO', instruction: 'Keep the pace', subline: 'Green light' },
  yellow: { label: 'SLOW', instruction: 'Ease into it', subline: 'Yellow light' },
  red: { label: 'STOP', instruction: 'Hands off. Hold still.', subline: 'Red light' },
};

export function pickLight(settings, random = Math.random) {
  const yellowChance = settings.yellowEnabled ? 0.15 : 0;
  const roll = random();
  if (roll < yellowChance) return 'yellow';
  const greenThreshold = yellowChance + (1 - yellowChance) * (settings.greenChance / 100);
  return roll < greenThreshold ? 'green' : 'red';
}

export function randomLightDuration(settings, random = Math.random) {
  const min = Math.max(2, Number(settings.minLight) || 6);
  const max = Math.max(min, Number(settings.maxLight) || 14);
  return Math.round((min + random() * (max - min)) * 10) / 10;
}

export function pickNextIndex(items, currentIndex = -1, random = Math.random) {
  if (!items.length) return -1;
  if (items.length === 1) return 0;
  const index = Math.floor(random() * items.length);
  return index === currentIndex ? (index + 1) % items.length : index;
}

export function createSession(playlist, settings, random = Math.random) {
  if (!playlist.length) throw new Error('Add at least one clip before starting.');
  const light = pickLight(settings, random);
  const lightDuration = randomLightDuration(settings, random);

  return {
    status: 'running',
    playlist,
    settings: { ...settings },
    currentIndex: pickNextIndex(playlist, -1, random),
    light,
    lightDuration,
    lightRemaining: lightDuration,
    elapsed: 0,
    clips: 1,
    lightCounts: {
      green: light === 'green' ? 1 : 0,
      yellow: light === 'yellow' ? 1 : 0,
      red: light === 'red' ? 1 : 0,
    },
  };
}

function advanceClip(state, random = Math.random) {
  const light = pickLight(state.settings, random);
  const lightDuration = randomLightDuration(state.settings, random);
  return {
    ...state,
    currentIndex: pickNextIndex(state.playlist, state.currentIndex, random),
    light,
    lightDuration,
    lightRemaining: lightDuration,
    clips: state.clips + 1,
    lightCounts: {
      ...state.lightCounts,
      [light]: state.lightCounts[light] + 1,
    },
  };
}

export function sessionReducer(state, action) {
  switch (action.type) {
    case 'START':
      return createSession(action.playlist, action.settings);
    case 'TICK': {
      if (state?.status !== 'running') return state;
      const elapsed = state.elapsed + action.seconds;
      const sessionSeconds = state.settings.duration * 60;
      if (sessionSeconds > 0 && elapsed >= sessionSeconds) {
        return { ...state, status: 'ended', elapsed: sessionSeconds, lightRemaining: 0 };
      }
      if (state.lightRemaining - action.seconds <= 0) {
        return { ...advanceClip({ ...state, elapsed }), elapsed };
      }
      return {
        ...state,
        elapsed,
        lightRemaining: Math.max(0, state.lightRemaining - action.seconds),
      };
    }
    case 'SKIP':
      return state && ['running', 'paused'].includes(state.status) ? advanceClip(state) : state;
    case 'TOGGLE_PAUSE':
      if (!state || !['running', 'paused'].includes(state.status)) return state;
      return { ...state, status: state.status === 'running' ? 'paused' : 'running' };
    case 'END':
      return state ? { ...state, status: 'ended', lightRemaining: 0 } : state;
    case 'RESET':
      return null;
    default:
      return state;
  }
}

export function formatTime(value) {
  const seconds = Math.max(0, Math.floor(Number(value) || 0));
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const remainder = seconds % 60;
  if (hours) {
    return `${hours}:${String(minutes).padStart(2, '0')}:${String(remainder).padStart(2, '0')}`;
  }
  return `${minutes}:${String(remainder).padStart(2, '0')}`;
}

export function formatCompact(value) {
  return new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 }).format(value || 0);
}
