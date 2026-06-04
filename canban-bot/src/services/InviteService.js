const { db } = require('../database');
const { inviteCache } = require('../cache');
const logger = require('../utils/logger');

class InviteService {
  async cacheInvites(guild) {
    try {
      const invites = await guild.invites.fetch();
      const map = new Map();
      invites.forEach(inv => map.set(inv.code, inv.uses));
      inviteCache.set(guild.id, map);
    } catch {}
  }

  async findInviter(guild) {
    try {
      const newInvites = await guild.invites.fetch();
      const oldInvites = inviteCache.get(guild.id) || new Map();
      let inviter = null;
      let usedCode = null;

      for (const [code, inv] of newInvites) {
        const oldUses = oldInvites.get(code) || 0;
        if (inv.uses > oldUses) {
          inviter = inv.inviter;
          usedCode = code;
          break;
        }
      }

      // Update cache
      const map = new Map();
      newInvites.forEach(inv => map.set(inv.code, inv.uses));
      inviteCache.set(guild.id, map);

      return { inviter, code: usedCode };
    } catch {
      return { inviter: null, code: null };
    }
  }

  trackInvite(guildId, inviterId, inviteeId, code) {
    if (!inviterId) return;
    db.prepare('INSERT INTO invite_tracking (guild_id, inviter_id, invitee_id, code) VALUES (?,?,?,?)').run(guildId, inviterId, inviteeId, code || 'unknown');
  }

  getInvites(guildId, userId) {
    return db.prepare('SELECT COUNT(*) as count FROM invite_tracking WHERE guild_id = ? AND inviter_id = ?').get(guildId, userId);
  }

  getLeaderboard(guildId, limit = 10) {
    return db.prepare('SELECT inviter_id, COUNT(*) as count FROM invite_tracking WHERE guild_id = ? GROUP BY inviter_id ORDER BY count DESC LIMIT ?').all(guildId, limit);
  }
}

module.exports = new InviteService();
