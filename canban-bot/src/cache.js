const logger = require('./utils/logger');

// In-memory TTL cache
class TTLCache {
  constructor(defaultTTL = 60000) {
    this.store = new Map();
    this.defaultTTL = defaultTTL;
    setInterval(() => this.cleanup(), 60000);
  }

  set(key, value, ttl) {
    this.store.set(key, { value, expires: Date.now() + (ttl ?? this.defaultTTL) });
  }

  get(key) {
    const entry = this.store.get(key);
    if (!entry) return undefined;
    if (Date.now() > entry.expires) { this.store.delete(key); return undefined; }
    return entry.value;
  }

  has(key) { return this.get(key) !== undefined; }
  delete(key) { this.store.delete(key); }

  cleanup() {
    const now = Date.now();
    for (const [k, v] of this.store) {
      if (now > v.expires) this.store.delete(k);
    }
  }
}

// Separate caches for different purposes
const guildCache = new TTLCache(5 * 60 * 1000);   // 5 min
const userCache = new TTLCache(2 * 60 * 1000);    // 2 min
const cooldowns = new Map();                        // Persistent per session
const snipeCache = new Map();                       // channel_id -> {delete, edit}
const antiSpamCache = new Map();                    // user+channel -> messages[]
const inviteCache = new Map();                      // guild_id -> Map<code, uses>
const raidCache = new Map();                        // guild_id -> {active, joins[]}
const gameCache = new Map();                        // For ongoing games (TicTacToe etc.)
const pollCache = new Map();                        // message_id -> votes{}

let redisClient = null;

async function initRedis(url) {
  try {
    const { createClient } = require('redis');
    redisClient = createClient({ url });
    await redisClient.connect();
    logger.info('Redis connected');
  } catch (e) {
    logger.warn('Redis unavailable, using in-memory cache', e.message);
    redisClient = null;
  }
}

// Guild settings cache
async function getGuildSettings(guildId, dbFn) {
  const key = `guild:${guildId}`;
  if (redisClient) {
    try {
      const val = await redisClient.get(key);
      if (val) return JSON.parse(val);
    } catch {}
  }
  const cached = guildCache.get(key);
  if (cached) return cached;
  const data = dbFn(guildId);
  guildCache.set(key, data);
  if (redisClient) {
    try { await redisClient.setEx(key, 300, JSON.stringify(data)); } catch {}
  }
  return data;
}

function invalidateGuild(guildId) {
  const key = `guild:${guildId}`;
  guildCache.delete(key);
  if (redisClient) { try { redisClient.del(key); } catch {} }
}

// Cooldown management
function getCooldown(userId, command) {
  const key = `${userId}:${command}`;
  return cooldowns.get(key);
}

function setCooldown(userId, command, ms) {
  const key = `${userId}:${command}`;
  cooldowns.set(key, Date.now() + ms);
  setTimeout(() => cooldowns.delete(key), ms);
}

// Snipe cache
function setSnipe(channelId, type, data) {
  if (!snipeCache.has(channelId)) snipeCache.set(channelId, {});
  snipeCache.get(channelId)[type] = { ...data, timestamp: Date.now() };
  setTimeout(() => {
    const ch = snipeCache.get(channelId);
    if (ch) delete ch[type];
  }, 10 * 60 * 1000);
}

function getSnipe(channelId, type) {
  return snipeCache.get(channelId)?.[type] || null;
}

function clearSnipe(channelId) {
  snipeCache.delete(channelId);
}

// Anti-spam tracking
function trackMessage(userId, channelId) {
  const key = `${userId}:${channelId}`;
  const now = Date.now();
  const msgs = antiSpamCache.get(key) || [];
  msgs.push(now);
  const recent = msgs.filter(t => now - t < 10000).slice(-10);
  antiSpamCache.set(key, recent);
  return recent.length;
}

module.exports = {
  guildCache,
  userCache,
  cooldowns,
  snipeCache,
  antiSpamCache,
  inviteCache,
  raidCache,
  gameCache,
  pollCache,
  initRedis,
  getGuildSettings,
  invalidateGuild,
  getCooldown,
  setCooldown,
  setSnipe,
  getSnipe,
  clearSnipe,
  trackMessage,
};
