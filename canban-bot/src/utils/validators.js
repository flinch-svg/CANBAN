function isValidHex(str) {
  return /^#?[0-9A-Fa-f]{6}$/.test(str);
}

function parseHex(str) {
  return parseInt(str.replace('#', ''), 16);
}

function isValidUrl(str) {
  try { new URL(str); return true; } catch { return false; }
}

function isValidPrefix(str) {
  return str && str.length >= 1 && str.length <= 5 && !/\s/.test(str);
}

function safeMath(expr) {
  const clean = expr.replace(/[^0-9+\-*/.()% ]/g, '');
  try {
    // Simple safe evaluator without eval
    const fn = new Function(`"use strict"; return (${clean})`);
    const result = fn();
    if (!isFinite(result)) return null;
    return Math.round(result * 1e10) / 1e10;
  } catch {
    return null;
  }
}

function parseMentionOrId(str) {
  if (!str) return null;
  const match = str.match(/^<[@#&!]{0,2}(\d+)>$/) || str.match(/^(\d{17,20})$/);
  return match ? match[1] : null;
}

function parseAmount(str, balance) {
  if (!str) return null;
  if (str === 'all') return balance;
  if (str === 'half') return Math.floor(balance / 2);
  const n = parseInt(str);
  return isNaN(n) || n <= 0 ? null : n;
}

module.exports = { isValidHex, parseHex, isValidUrl, isValidPrefix, safeMath, parseMentionOrId, parseAmount };
