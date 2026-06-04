const units = {
  s: 1000, sec: 1000, second: 1000, seconds: 1000,
  m: 60000, min: 60000, minute: 60000, minutes: 60000,
  h: 3600000, hr: 3600000, hour: 3600000, hours: 3600000,
  d: 86400000, day: 86400000, days: 86400000,
  w: 604800000, week: 604800000, weeks: 604800000,
  mo: 2592000000, month: 2592000000, months: 2592000000,
  y: 31536000000, year: 31536000000, years: 31536000000,
};

function parse(str) {
  if (!str) return null;
  const regex = /(\d+)\s*(s|sec|second|seconds|m|min|minute|minutes|h|hr|hour|hours|d|day|days|w|week|weeks|mo|month|months|y|year|years)/gi;
  let total = 0;
  let match;
  while ((match = regex.exec(str)) !== null) {
    const num = parseInt(match[1]);
    const unit = match[2].toLowerCase();
    total += num * (units[unit] || 0);
  }
  return total > 0 ? total : null;
}

function format(ms) {
  if (!ms || ms < 0) return '0 seconds';
  const parts = [];
  const y = Math.floor(ms / 31536000000); if (y) parts.push(`${y}y`); ms %= 31536000000;
  const mo = Math.floor(ms / 2592000000); if (mo) parts.push(`${mo}mo`); ms %= 2592000000;
  const d = Math.floor(ms / 86400000); if (d) parts.push(`${d}d`); ms %= 86400000;
  const h = Math.floor(ms / 3600000); if (h) parts.push(`${h}h`); ms %= 3600000;
  const m = Math.floor(ms / 60000); if (m) parts.push(`${m}m`); ms %= 60000;
  const s = Math.floor(ms / 1000); if (s) parts.push(`${s}s`);
  return parts.join(' ') || '0s';
}

function formatLong(ms) {
  if (!ms || ms < 0) return '0 seconds';
  const parts = [];
  const y = Math.floor(ms / 31536000000); if (y) parts.push(`${y} year${y !== 1 ? 's' : ''}`); ms %= 31536000000;
  const d = Math.floor(ms / 86400000); if (d) parts.push(`${d} day${d !== 1 ? 's' : ''}`); ms %= 86400000;
  const h = Math.floor(ms / 3600000); if (h) parts.push(`${h} hour${h !== 1 ? 's' : ''}`); ms %= 3600000;
  const m = Math.floor(ms / 60000); if (m) parts.push(`${m} minute${m !== 1 ? 's' : ''}`); ms %= 60000;
  const s = Math.floor(ms / 1000); if (s) parts.push(`${s} second${s !== 1 ? 's' : ''}`);
  return parts.join(', ') || '0 seconds';
}

module.exports = { parse, format, formatLong };
