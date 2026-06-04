const { db } = require('../database');
const logger = require('../utils/logger');

class TempActionService {
  add(guildId, userId, action, expiresAt, roles = null) {
    db.prepare('INSERT INTO temp_actions (guild_id, user_id, action, roles, expires_at) VALUES (?,?,?,?,?)').run(guildId, userId, action, roles ? JSON.stringify(roles) : null, Math.floor(expiresAt / 1000));
  }

  remove(guildId, userId, action) {
    db.prepare('DELETE FROM temp_actions WHERE guild_id = ? AND user_id = ? AND action = ?').run(guildId, userId, action);
  }

  getPending() {
    const now = Math.floor(Date.now() / 1000);
    return db.prepare('SELECT * FROM temp_actions WHERE expires_at <= ? AND executed = 0').all(now);
  }

  markExecuted(id) {
    db.prepare('UPDATE temp_actions SET executed = 1 WHERE id = ?').run(id);
  }

  async process(client) {
    const pending = this.getPending();
    for (const action of pending) {
      try {
        const guild = client.guilds.cache.get(action.guild_id);
        if (!guild) { this.markExecuted(action.id); continue; }

        if (action.action === 'unban') {
          await guild.members.unban(action.user_id, 'Temp ban expired').catch(() => {});
        } else if (action.action === 'unmute') {
          const member = await guild.members.fetch(action.user_id).catch(() => null);
          if (member) await member.timeout(null, 'Temp mute expired').catch(() => {});
        } else if (action.action === 'unjail') {
          const member = await guild.members.fetch(action.user_id).catch(() => null);
          if (member) {
            const roles = action.roles ? JSON.parse(action.roles) : [];
            for (const rId of roles) {
              await member.roles.add(rId).catch(() => {});
            }
            const { ensureGuild } = require('../database');
            const guildSettings = ensureGuild(guild.id);
            if (guildSettings?.jail_role) await member.roles.remove(guildSettings.jail_role).catch(() => {});
          }
        }
        this.markExecuted(action.id);
        logger.info(`Executed temp action: ${action.action} for ${action.user_id} in ${action.guild_id}`);
      } catch (e) {
        logger.error(`Failed to execute temp action ${action.id}`, e);
      }
    }
  }
}

module.exports = new TempActionService();
