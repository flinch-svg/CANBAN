const { db, ensureGuild } = require('../database');
const { raidCache } = require('../cache');
const logger = require('../utils/logger');

class AntiRaidService {
  async onMemberJoin(member) {
    const guild = member.guild;
    const settings = ensureGuild(guild.id);
    if (!settings || settings.antiraid_level === 'off') return;

    const now = Math.floor(Date.now() / 1000);

    // Record join
    db.prepare('INSERT INTO antiraid_joins (guild_id, user_id, joined_at) VALUES (?,?,?)').run(guild.id, member.id, now);

    // Account age check (alt detection)
    if (settings.altkick_days) {
      const ageDays = (Date.now() - member.user.createdTimestamp) / 86400000;
      if (ageDays < settings.altkick_days) {
        await member.kick(`[AntiRaid] Account too new (${Math.floor(ageDays)} days)`).catch(() => {});
        return;
      }
    }

    // Anti-raid account age check
    if (settings.antiraid_account_age) {
      const ageDays = (Date.now() - member.user.createdTimestamp) / 86400000;
      if (ageDays < settings.antiraid_account_age) {
        const action = settings.antiraid_action || 'kick';
        await this.executeAction(member, action, `[AntiRaid] Account age: ${Math.floor(ageDays)}d`);
        return;
      }
    }

    // Check join rate
    const cutoff = now - (settings.antiraid_join_seconds || 60);
    db.prepare('DELETE FROM antiraid_joins WHERE guild_id = ? AND joined_at < ?').run(guild.id, cutoff);
    const joinCount = db.prepare('SELECT COUNT(*) as count FROM antiraid_joins WHERE guild_id = ? AND joined_at >= ?').get(guild.id, cutoff);

    const threshold = settings.antiraid_join_count || 10;

    if (!raidCache.has(guild.id)) raidCache.set(guild.id, { active: false, since: 0 });
    const raidState = raidCache.get(guild.id);

    if (joinCount.count >= threshold && !raidState.active) {
      raidState.active = true;
      raidState.since = Date.now();
      raidCache.set(guild.id, raidState);

      logger.warn(`Raid detected in ${guild.name} — ${joinCount.count} joins in ${settings.antiraid_join_seconds}s`);

      // Alert in log channel
      if (settings.log_channel) {
        const ch = guild.channels.cache.get(settings.log_channel);
        if (ch) {
          const { EmbedBuilder } = require('discord.js');
          ch.send({
            content: settings.admin_role ? `<@&${settings.admin_role}>` : '',
            embeds: [new EmbedBuilder()
              .setColor(0xED4245)
              .setTitle('🚨 RAID DETECTED')
              .setDescription(`${joinCount.count} members joined in the last ${settings.antiraid_join_seconds} seconds!`)
              .addFields({ name: 'Action', value: settings.antiraid_action || 'kick', inline: true })
              .setTimestamp()]
          }).catch(() => {});
        }
      }

      // Lock channels if action is 'lock'
      if (settings.antiraid_action === 'lock') {
        for (const [, ch] of guild.channels.cache) {
          if (ch.isTextBased()) {
            ch.permissionOverwrites.edit(guild.id, { SendMessages: false }).catch(() => {});
          }
        }
      }
    }

    // If raid is active, handle new joins
    if (raidState.active) {
      await this.executeAction(member, settings.antiraid_action || 'kick', '[AntiRaid] Raid mode active');
    }
  }

  async executeAction(member, action, reason) {
    try {
      if (action === 'kick') await member.kick(reason).catch(() => {});
      else if (action === 'ban') await member.ban({ reason }).catch(() => {});
      else if (action === 'mute') await member.timeout(30 * 60 * 1000, reason).catch(() => {});
    } catch (e) {
      logger.error('AntiRaid execute action error', e);
    }
  }

  endRaid(guildId) {
    raidCache.delete(guildId);
  }
}

module.exports = new AntiRaidService();
