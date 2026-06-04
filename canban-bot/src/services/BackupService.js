const { db } = require('../database');
const { randomBytes } = require('crypto');
const logger = require('../utils/logger');

class BackupService {
  async create(guild, name) {
    const data = {
      name: guild.name,
      icon: guild.icon,
      roles: [],
      channels: [],
      settings: {},
    };

    // Capture roles (skip @everyone and managed)
    for (const [, role] of guild.roles.cache) {
      if (role.managed || role.id === guild.id) continue;
      data.roles.push({
        name: role.name,
        color: role.color,
        hoist: role.hoist,
        mentionable: role.mentionable,
        permissions: role.permissions.bitfield.toString(),
        position: role.position,
      });
    }

    // Capture channel structure (categories and text/voice)
    for (const [, ch] of guild.channels.cache) {
      data.channels.push({
        name: ch.name,
        type: ch.type,
        parentId: ch.parentId,
        position: ch.position,
        topic: ch.topic,
        nsfw: ch.nsfw,
        rateLimitPerUser: ch.rateLimitPerUser,
      });
    }

    // Guild settings from DB
    const { ensureGuild } = require('../database');
    data.settings = ensureGuild(guild.id);

    const id = randomBytes(8).toString('hex');
    db.prepare('INSERT INTO backups (id, guild_id, name, data) VALUES (?,?,?,?)').run(id, guild.id, name || `Backup ${new Date().toLocaleDateString()}`, JSON.stringify(data));
    return id;
  }

  async load(client, guildId, backupId) {
    const backup = db.prepare('SELECT * FROM backups WHERE id = ? AND guild_id = ?').get(backupId, guildId);
    if (!backup) return false;

    const guild = client.guilds.cache.get(guildId);
    if (!guild) return false;

    const data = JSON.parse(backup.data);

    try {
      // Restore roles
      for (const role of data.roles.sort((a, b) => a.position - b.position)) {
        await guild.roles.create({
          name: role.name,
          color: role.color,
          hoist: role.hoist,
          mentionable: role.mentionable,
          permissions: BigInt(role.permissions),
        }).catch(() => {});
      }
    } catch (e) {
      logger.error('Backup load error', e);
    }

    return true;
  }

  list(guildId) {
    return db.prepare('SELECT id, name, created_at FROM backups WHERE guild_id = ? ORDER BY created_at DESC').all(guildId);
  }

  delete(id, guildId) {
    db.prepare('DELETE FROM backups WHERE id = ? AND guild_id = ?').run(id, guildId);
  }

  get(id, guildId) {
    return db.prepare('SELECT * FROM backups WHERE id = ? AND guild_id = ?').get(id, guildId);
  }
}

module.exports = new BackupService();
