export function getMetronomeBpm(light, value) {
  const numeric = Number(value) || 100;
  const base = Math.min(180, Math.max(40, numeric));
  return light === 'yellow' ? Math.max(30, Math.round(base / 2)) : Math.round(base);
}

export function isMetronomeAudible(enabled, status, light) {
  return Boolean(enabled && status === 'running' && light !== 'red');
}
