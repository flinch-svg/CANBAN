const { db } = require('../database');
const logger = require('../utils/logger');

class ReminderService {
  add(userId, channelId, message, remindAt, isDm = false, recurring = 0) {
    const result = db.prepare('INSERT INTO reminders (user_id, channel_id, message, remind_at, recurring, is_dm) VALUES (?,?,?,?,?,?)')
      .run(userId, channelId, message, Math.floor(remindAt / 1000), recurring, isDm ? 1 : 0);
    return result.lastInsertRowid;
  }

  getForUser(userId) {
    return db.prepare('SELECT * FROM reminders WHERE user_id = ? ORDER BY remind_at ASC').all(userId);
  }

  delete(id, userId) {
    db.prepare('DELETE FROM reminders WHERE id = ? AND user_id = ?').run(id, userId);
  }

  getPending() {
    const now = Math.floor(Date.now() / 1000);
    return db.prepare('SELECT * FROM reminders WHERE remind_at <= ?').all(now);
  }

  deleteById(id) {
    db.prepare('DELETE FROM reminders WHERE id = ?').run(id);
  }

  async process(client) {
    const pending = this.getPending();
    for (const r of pending) {
      try {
        let sent = false;
        if (r.is_dm || !r.channel_id) {
          const user = await client.users.fetch(r.user_id).catch(() => null);
          if (user) { await user.send(`⏰ **Reminder:** ${r.message}`); sent = true; }
        } else {
          const ch = client.channels.cache.get(r.channel_id);
          if (ch) { await ch.send(`⏰ <@${r.user_id}> **Reminder:** ${r.message}`); sent = true; }
        }

        if (r.recurring && r.recurring > 0) {
          const nextAt = r.remind_at + r.recurring;
          db.prepare('UPDATE reminders SET remind_at = ? WHERE id = ?').run(nextAt, r.id);
        } else {
          this.deleteById(r.id);
        }
      } catch (e) {
        logger.error('Reminder process error', e);
        this.deleteById(r.id);
      }
    }
  }
}

module.exports = new ReminderService();
