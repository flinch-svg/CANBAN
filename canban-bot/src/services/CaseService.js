const { db, createCase, getCase, getUserCases } = require('../database');

class CaseService {
  createCase(guildId, modId, targetId, action, reason, duration, expiresAt) {
    return createCase(guildId, modId, targetId, action, reason, duration, expiresAt);
  }

  getCase(guildId, caseNum) {
    return getCase(guildId, caseNum);
  }

  getUserCases(guildId, userId) {
    return getUserCases(guildId, userId);
  }

  updateReason(guildId, caseNum, reason) {
    db.prepare("UPDATE cases SET reason = ? WHERE guild_id = ? AND case_number = ?").run(reason, guildId, caseNum);
  }

  getAllCases(guildId, limit = 50) {
    return db.prepare('SELECT * FROM cases WHERE guild_id = ? ORDER BY case_number DESC LIMIT ?').all(guildId, limit);
  }

  addWarning(guildId, userId, modId, reason, caseNum) {
    db.prepare('INSERT INTO warnings (guild_id, user_id, moderator_id, reason, case_number) VALUES (?,?,?,?,?)')
      .run(guildId, userId, modId, reason || 'No reason provided', caseNum);
  }

  getWarnings(guildId, userId) {
    return db.prepare('SELECT * FROM warnings WHERE guild_id = ? AND user_id = ? ORDER BY created_at DESC').all(guildId, userId);
  }

  deleteWarning(id) {
    db.prepare('DELETE FROM warnings WHERE id = ?').run(id);
  }

  clearWarnings(guildId, userId) {
    db.prepare('DELETE FROM warnings WHERE guild_id = ? AND user_id = ?').run(guildId, userId);
  }

  addNote(guildId, userId, modId, note) {
    db.prepare('INSERT INTO modnotes (guild_id, user_id, moderator_id, note) VALUES (?,?,?,?)').run(guildId, userId, modId, note);
  }

  getNotes(guildId, userId) {
    return db.prepare('SELECT * FROM modnotes WHERE guild_id = ? AND user_id = ? ORDER BY created_at DESC').all(guildId, userId);
  }

  deleteNote(id) {
    db.prepare('DELETE FROM modnotes WHERE id = ?').run(id);
  }
}

module.exports = new CaseService();
