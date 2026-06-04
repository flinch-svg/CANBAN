const { DatabaseSync } = require('node:sqlite');
const path = require('path');
const fs = require('fs');
const logger = require('./utils/logger');

const dbPath = process.env.DATABASE_URL || 'data/canban.db';
const dbDir = path.dirname(dbPath);
if (!fs.existsSync(dbDir)) fs.mkdirSync(dbDir, { recursive: true });

const db = new DatabaseSync(dbPath);
db.exec("PRAGMA journal_mode = WAL");
db.exec("PRAGMA foreign_keys = ON");

function init() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS guilds (
      id TEXT PRIMARY KEY,
      prefix TEXT DEFAULT '!',
      language TEXT DEFAULT 'en',
      log_channel TEXT,
      mod_role TEXT,
      admin_role TEXT,
      mute_role TEXT,
      jail_role TEXT,
      welcome_channel TEXT,
      welcome_message TEXT,
      welcome_dm INTEGER DEFAULT 0,
      welcome_dm_message TEXT,
      welcome_image INTEGER DEFAULT 0,
      welcome_color TEXT DEFAULT '5865F2',
      welcome_role TEXT,
      welcome_bot_role TEXT,
      goodbye_channel TEXT,
      goodbye_message TEXT,
      goodbye_image INTEGER DEFAULT 0,
      automod_enabled INTEGER DEFAULT 0,
      automod_spam_threshold INTEGER DEFAULT 5,
      automod_spam_seconds INTEGER DEFAULT 5,
      automod_caps_threshold INTEGER DEFAULT 70,
      automod_invites INTEGER DEFAULT 0,
      automod_links INTEGER DEFAULT 0,
      automod_link_whitelist TEXT,
      automod_mentions_threshold INTEGER DEFAULT 5,
      automod_emoji_threshold INTEGER DEFAULT 5,
      automod_banned_words TEXT,
      automod_regex TEXT,
      automod_zalgo INTEGER DEFAULT 0,
      automod_ghostping INTEGER DEFAULT 0,
      automod_action TEXT DEFAULT 'delete',
      automod_log_channel TEXT,
      antiraid_level TEXT DEFAULT 'off',
      antiraid_account_age INTEGER DEFAULT 7,
      antiraid_join_count INTEGER DEFAULT 10,
      antiraid_join_seconds INTEGER DEFAULT 60,
      antiraid_action TEXT DEFAULT 'lock',
      antiraid_verify INTEGER DEFAULT 0,
      antinuke_enabled INTEGER DEFAULT 0,
      antinuke_log_channel TEXT,
      verification_level TEXT DEFAULT 'none',
      altkick_days INTEGER,
      scamfilter_enabled INTEGER DEFAULT 1,
      phishing_enabled INTEGER DEFAULT 1,
      sticky_messages TEXT DEFAULT '{}',
      custom_commands TEXT DEFAULT '{}',
      disabled_commands TEXT DEFAULT '[]',
      log_events TEXT DEFAULT '{}',
      log_ignored TEXT DEFAULT '[]',
      created_at INTEGER DEFAULT (strftime('%s','now')),
      updated_at INTEGER DEFAULT (strftime('%s','now'))
    );

    CREATE TABLE IF NOT EXISTS cases (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      guild_id TEXT NOT NULL,
      case_number INTEGER NOT NULL,
      moderator_id TEXT NOT NULL,
      target_id TEXT NOT NULL,
      action TEXT NOT NULL,
      reason TEXT DEFAULT 'No reason provided',
      duration INTEGER,
      created_at INTEGER DEFAULT (strftime('%s','now')),
      expires_at INTEGER
    );

    CREATE TABLE IF NOT EXISTS warnings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      guild_id TEXT NOT NULL,
      user_id TEXT NOT NULL,
      moderator_id TEXT NOT NULL,
      reason TEXT DEFAULT 'No reason provided',
      case_number INTEGER,
      created_at INTEGER DEFAULT (strftime('%s','now')),
      expires_at INTEGER
    );

    CREATE TABLE IF NOT EXISTS modnotes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      guild_id TEXT NOT NULL,
      user_id TEXT NOT NULL,
      moderator_id TEXT NOT NULL,
      note TEXT NOT NULL,
      created_at INTEGER DEFAULT (strftime('%s','now'))
    );

    CREATE TABLE IF NOT EXISTS appeals (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      guild_id TEXT NOT NULL,
      user_id TEXT NOT NULL,
      case_id INTEGER,
      reason TEXT NOT NULL,
      status TEXT DEFAULT 'pending',
      reviewed_by TEXT,
      reviewed_at INTEGER
    );

    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      balance INTEGER DEFAULT 0,
      bank INTEGER DEFAULT 0,
      daily_streak INTEGER DEFAULT 0,
      last_daily INTEGER,
      last_weekly INTEGER,
      reputation INTEGER DEFAULT 0,
      last_rep INTEGER,
      profile_bio TEXT,
      profile_color TEXT DEFAULT '5865F2',
      married_to TEXT,
      married_at INTEGER,
      afk INTEGER DEFAULT 0,
      afk_reason TEXT,
      afk_since INTEGER,
      family_tree TEXT DEFAULT '{}',
      created_at INTEGER DEFAULT (strftime('%s','now'))
    );

    CREATE TABLE IF NOT EXISTS inventory (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id TEXT NOT NULL,
      guild_id TEXT,
      item_id INTEGER NOT NULL,
      quantity INTEGER DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS shop_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      guild_id TEXT NOT NULL,
      name TEXT NOT NULL,
      description TEXT,
      price INTEGER NOT NULL,
      role_id TEXT,
      stock INTEGER DEFAULT -1
    );

    CREATE TABLE IF NOT EXISTS giveaways (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      guild_id TEXT NOT NULL,
      channel_id TEXT NOT NULL,
      message_id TEXT,
      prize TEXT NOT NULL,
      winner_count INTEGER DEFAULT 1,
      host_id TEXT NOT NULL,
      ends_at INTEGER NOT NULL,
      entries TEXT DEFAULT '[]',
      winners TEXT DEFAULT '[]',
      ended INTEGER DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS tickets (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      guild_id TEXT NOT NULL,
      channel_id TEXT NOT NULL,
      user_id TEXT NOT NULL,
      claimer_id TEXT,
      priority TEXT DEFAULT 'low',
      closed_at INTEGER,
      transcript TEXT
    );

    CREATE TABLE IF NOT EXISTS backups (
      id TEXT PRIMARY KEY,
      guild_id TEXT NOT NULL,
      name TEXT,
      data TEXT NOT NULL,
      created_at INTEGER DEFAULT (strftime('%s','now'))
    );

    CREATE TABLE IF NOT EXISTS blacklists (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      type TEXT NOT NULL,
      target_id TEXT NOT NULL,
      reason TEXT,
      created_at INTEGER DEFAULT (strftime('%s','now'))
    );

    CREATE TABLE IF NOT EXISTS temp_actions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      guild_id TEXT NOT NULL,
      user_id TEXT NOT NULL,
      action TEXT NOT NULL,
      roles TEXT,
      expires_at INTEGER NOT NULL,
      executed INTEGER DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS reaction_roles (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      guild_id TEXT NOT NULL,
      message_id TEXT NOT NULL,
      channel_id TEXT NOT NULL,
      emoji TEXT NOT NULL,
      role_id TEXT NOT NULL,
      mode TEXT DEFAULT 'normal'
    );

    CREATE TABLE IF NOT EXISTS button_roles (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      guild_id TEXT NOT NULL,
      message_id TEXT NOT NULL,
      channel_id TEXT NOT NULL,
      custom_id TEXT NOT NULL,
      label TEXT NOT NULL,
      style INTEGER DEFAULT 1,
      role_id TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS select_roles (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      guild_id TEXT NOT NULL,
      message_id TEXT NOT NULL,
      channel_id TEXT NOT NULL,
      role_id TEXT NOT NULL,
      label TEXT NOT NULL,
      description TEXT,
      emoji TEXT
    );

    CREATE TABLE IF NOT EXISTS invite_tracking (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      guild_id TEXT NOT NULL,
      inviter_id TEXT NOT NULL,
      invitee_id TEXT NOT NULL,
      code TEXT NOT NULL,
      created_at INTEGER DEFAULT (strftime('%s','now'))
    );

    CREATE TABLE IF NOT EXISTS snipes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      channel_id TEXT NOT NULL,
      type TEXT NOT NULL,
      data TEXT NOT NULL,
      created_at INTEGER DEFAULT (strftime('%s','now'))
    );

    CREATE TABLE IF NOT EXISTS reminders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id TEXT NOT NULL,
      channel_id TEXT,
      message TEXT NOT NULL,
      remind_at INTEGER NOT NULL,
      recurring INTEGER DEFAULT 0,
      is_dm INTEGER DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS sticky (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      guild_id TEXT NOT NULL,
      channel_id TEXT NOT NULL UNIQUE,
      message TEXT NOT NULL,
      last_message_id TEXT
    );

    CREATE TABLE IF NOT EXISTS automod_exemptions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      guild_id TEXT NOT NULL,
      target_id TEXT NOT NULL,
      target_type TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS antinuke_whitelist (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      guild_id TEXT NOT NULL,
      user_id TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS antiraid_joins (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      guild_id TEXT NOT NULL,
      user_id TEXT NOT NULL,
      joined_at INTEGER DEFAULT (strftime('%s','now'))
    );

    CREATE INDEX IF NOT EXISTS idx_cases_guild ON cases(guild_id);
    CREATE INDEX IF NOT EXISTS idx_cases_target ON cases(target_id);
    CREATE INDEX IF NOT EXISTS idx_warnings_guild_user ON warnings(guild_id, user_id);
    CREATE INDEX IF NOT EXISTS idx_temp_actions_expires ON temp_actions(expires_at, executed);
    CREATE INDEX IF NOT EXISTS idx_reminders_time ON reminders(remind_at);
    CREATE INDEX IF NOT EXISTS idx_antiraid_joins ON antiraid_joins(guild_id, joined_at);
  `);
  logger.info('Database initialized');
}

// Prepared statements — populated after init() creates the tables
let _getGuild, _insertGuild, _getUser, _insertUser;

function _lazyInit() {
  if (_getGuild) return;
  _getGuild   = db.prepare('SELECT * FROM guilds WHERE id = ?');
  _insertGuild = db.prepare('INSERT OR IGNORE INTO guilds (id) VALUES (?)');
  _getUser    = db.prepare('SELECT * FROM users WHERE id = ?');
  _insertUser  = db.prepare('INSERT OR IGNORE INTO users (id) VALUES (?)');
}

// Guild helpers
function getGuild(guildId) {
  _lazyInit();
  return _getGuild.get(guildId);
}

function updateGuild(id, col, val) {
  db.prepare(`UPDATE guilds SET ${col} = ?, updated_at = strftime('%s','now') WHERE id = ?`).run(val, id);
}

function ensureGuild(guildId) {
  _lazyInit();
  _insertGuild.run(guildId);
  return _getGuild.get(guildId);
}

// User helpers
function getUser(userId) {
  _lazyInit();
  return _getUser.get(userId);
}

function ensureUser(userId) {
  _lazyInit();
  _insertUser.run(userId);
  return _getUser.get(userId);
}

function updateUser(id, col, val) {
  db.prepare(`UPDATE users SET ${col} = ? WHERE id = ?`).run(val, id);
}

// Case management
function getNextCaseNumber(guildId) {
  const row = db.prepare('SELECT MAX(case_number) as max FROM cases WHERE guild_id = ?').get(guildId);
  return (row?.max || 0) + 1;
}

function createCase(guildId, modId, targetId, action, reason, duration, expiresAt) {
  const caseNum = getNextCaseNumber(guildId);
  db.prepare(`INSERT INTO cases (guild_id, case_number, moderator_id, target_id, action, reason, duration, expires_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)`).run(guildId, caseNum, modId, targetId, action, reason || 'No reason provided', duration || null, expiresAt || null);
  return caseNum;
}

function getCase(guildId, caseNum) {
  return db.prepare('SELECT * FROM cases WHERE guild_id = ? AND case_number = ?').get(guildId, caseNum);
}

function getUserCases(guildId, userId) {
  return db.prepare('SELECT * FROM cases WHERE guild_id = ? AND target_id = ? ORDER BY case_number DESC').all(guildId, userId);
}

// Blacklist check
function isBlacklisted(type, id) {
  return !!db.prepare('SELECT 1 FROM blacklists WHERE type = ? AND target_id = ?').get(type, id);
}

module.exports = {
  db,
  init,
  getGuild,
  ensureGuild,
  updateGuild,
  getUser,
  ensureUser,
  updateUser,
  getNextCaseNumber,
  createCase,
  getCase,
  getUserCases,
  isBlacklisted,
};
