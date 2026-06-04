const { EmbedBuilder, AttachmentBuilder } = require('discord.js');
const { ensureGuild } = require('../database');
const logger = require('../utils/logger');

function replacePlaceholders(str, member, guild) {
  if (!str) return str;
  return str
    .replace(/{user}/g, member.user.tag)
    .replace(/{mention}/g, `${member.user}`)
    .replace(/{username}/g, member.user.username)
    .replace(/{server}/g, guild.name)
    .replace(/{membercount}/g, guild.memberCount)
    .replace(/{id}/g, member.user.id);
}

class WelcomeService {
  async sendWelcome(member) {
    const guild = member.guild;
    const settings = ensureGuild(guild.id);
    if (!settings) return;

    // Assign welcome role
    if (settings.welcome_role && !member.user.bot) {
      const role = guild.roles.cache.get(settings.welcome_role);
      if (role) await member.roles.add(role).catch(() => {});
    }

    // Assign bot role
    if (settings.welcome_bot_role && member.user.bot) {
      const role = guild.roles.cache.get(settings.welcome_bot_role);
      if (role) await member.roles.add(role).catch(() => {});
    }

    // Send welcome message
    if (settings.welcome_channel) {
      const ch = guild.channels.cache.get(settings.welcome_channel);
      if (ch) {
        const msg = replacePlaceholders(settings.welcome_message || 'Welcome {mention} to **{server}**!', member, guild);
        const embed = new EmbedBuilder()
          .setColor(parseInt(settings.welcome_color || '5865F2', 16))
          .setTitle('👋 Welcome!')
          .setDescription(msg)
          .setThumbnail(member.user.displayAvatarURL({ size: 256 }))
          .addFields({ name: 'Member Count', value: `You are member #${guild.memberCount}`, inline: true })
          .setTimestamp();
        await ch.send({ embeds: [embed] }).catch(e => logger.error('Welcome message error', e));
      }
    }

    // DM welcome
    if (settings.welcome_dm && settings.welcome_dm_message) {
      const msg = replacePlaceholders(settings.welcome_dm_message, member, guild);
      await member.send(msg).catch(() => {});
    }
  }

  async sendGoodbye(member) {
    const guild = member.guild;
    const settings = ensureGuild(guild.id);
    if (!settings?.goodbye_channel) return;

    const ch = guild.channels.cache.get(settings.goodbye_channel);
    if (!ch) return;

    const msg = replacePlaceholders(settings.goodbye_message || '**{user}** has left the server.', member, guild);
    const embed = new EmbedBuilder()
      .setColor(0xED4245)
      .setDescription(msg)
      .setThumbnail(member.user.displayAvatarURL({ size: 256 }))
      .setTimestamp();

    await ch.send({ embeds: [embed] }).catch(e => logger.error('Goodbye message error', e));
  }
}

module.exports = new WelcomeService();
