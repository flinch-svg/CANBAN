const { db, ensureGuild } = require('../database');
const logger = require('../utils/logger');

// Track rapid destructive actions per user
const actionTracker = new Map(); // userId -> { count, firstAt, actions[] }

class AntiNukeService {
  track(guildId, userId, actionType, data = {}) {
    const settings = ensureGuild(guildId);
    if (!settings?.antinuke_enabled) return;

    // Check whitelist
    const whitelisted = db.prepare('SELECT 1 FROM antinuke_whitelist WHERE guild_id = ? AND user_id = ?').get(guildId, userId);
    if (whitelisted) return;

    const key = `${guildId}:${userId}`;
    const now = Date.now();
    const entry = actionTracker.get(key) || { count: 0, firstAt: now, actions: [] };

    // Reset if older than 60 seconds
    if (now - entry.firstAt > 60000) {
      entry.count = 0;
      entry.firstAt = now;
      entry.actions = [];
    }

    entry.count++;
    entry.actions.push({ type: actionType, at: now, data });
    actionTracker.set(key, entry);

    if (entry.count >= 3) {
      this.respond(guildId, userId, entry.actions);
      actionTracker.delete(key);
    }
  }

  async respond(guildId, userId, actions) {
    logger.warn(`AntiNuke triggered in guild ${guildId} by user ${userId}`);
    // This would normally get the client from a global ref
    const client = global.canbanClient;
    if (!client) return;

    const guild = client.guilds.cache.get(guildId);
    if (!guild) return;

    const settings = ensureGuild(guildId);

    try {
      // Ban the nuke attacker
      await guild.members.ban(userId, { reason: '[AntiNuke] Rapid destructive actions detected' }).catch(() => {});

      // Alert owner
      const owner = await guild.fetchOwner().catch(() => null);
      if (owner) {
        owner.send(`🚨 **AntiNuke Alert** in **${guild.name}**: User <@${userId}> was banned for performing ${actions.length} destructive actions in 60 seconds.`).catch(() => {});
      }

      // Alert log channel
      const logChannel = settings?.antinuke_log_channel || settings?.log_channel;
      if (logChannel) {
        const ch = guild.channels.cache.get(logChannel);
        if (ch) {
          const { EmbedBuilder } = require('discord.js');
          ch.send({
            embeds: [new EmbedBuilder()
              .setColor(0xED4245)
              .setTitle('🛡️ AntiNuke Triggered')
              .setDescription(`Banned <@${userId}> for rapid destructive actions.`)
              .addFields({ name: 'Actions', value: actions.map(a => a.type).join(', ') })
              .setTimestamp()]
          }).catch(() => {});
        }
      }
    } catch (e) {
      logger.error('AntiNuke response error', e);
    }
  }
}

module.exports = new AntiNukeService();
