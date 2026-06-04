const { db } = require('../database');
const logger = require('../utils/logger');

const msgCounter = new Map(); // channelId -> count since last sticky

class StickyService {
  get(channelId) {
    return db.prepare('SELECT * FROM sticky WHERE channel_id = ?').get(channelId);
  }

  set(guildId, channelId, message) {
    db.prepare('INSERT OR REPLACE INTO sticky (guild_id, channel_id, message) VALUES (?,?,?)').run(guildId, channelId, message);
  }

  remove(channelId) {
    db.prepare('DELETE FROM sticky WHERE channel_id = ?').run(channelId);
    msgCounter.delete(channelId);
  }

  async handle(message) {
    if (message.author.bot) return;
    const sticky = this.get(message.channel.id);
    if (!sticky) return;

    const count = (msgCounter.get(message.channel.id) || 0) + 1;
    msgCounter.set(message.channel.id, count);

    if (count < 3) return; // Repost after every 3 messages
    msgCounter.set(message.channel.id, 0);

    try {
      // Delete old sticky
      if (sticky.last_message_id) {
        const old = await message.channel.messages.fetch(sticky.last_message_id).catch(() => null);
        if (old) await old.delete().catch(() => {});
      }

      // Repost
      const newMsg = await message.channel.send(sticky.message);
      db.prepare('UPDATE sticky SET last_message_id = ? WHERE channel_id = ?').run(newMsg.id, message.channel.id);
    } catch (e) {
      logger.error('Sticky service error', e);
    }
  }
}

module.exports = new StickyService();
