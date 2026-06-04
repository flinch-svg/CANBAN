const { EmbedBuilder } = require('discord.js');
const { ensureGuild } = require('../database');
const config = require('../config');
const logger = require('../utils/logger');

class LoggingService {
  async log(guild, event, embedData) {
    try {
      const settings = ensureGuild(guild.id);
      if (!settings?.log_channel) return;

      const logEvents = settings.log_events ? JSON.parse(settings.log_events) : {};
      if (logEvents[event] === false) return;

      const ch = guild.channels.cache.get(settings.log_channel);
      if (!ch) return;

      const embed = new EmbedBuilder()
        .setColor(embedData.color || config.colors.info)
        .setTitle(embedData.title || 'Log Event')
        .setTimestamp();

      if (embedData.description) embed.setDescription(embedData.description);
      if (embedData.fields) embed.addFields(embedData.fields);
      if (embedData.thumbnail) embed.setThumbnail(embedData.thumbnail);
      if (embedData.footer) embed.setFooter(embedData.footer);
      if (embedData.image) embed.setImage(embedData.image);

      await ch.send({ embeds: [embed] });
    } catch (e) {
      logger.error('Logging error', e);
    }
  }

  async logMemberJoin(guild, member) {
    await this.log(guild, 'member_join', {
      color: 0x57F287,
      title: '📥 Member Joined',
      description: `${member.user.tag} joined the server`,
      fields: [
        { name: 'User', value: `${member.user} (${member.user.id})`, inline: true },
        { name: 'Account Age', value: `<t:${Math.floor(member.user.createdTimestamp / 1000)}:R>`, inline: true },
        { name: 'Members', value: `${guild.memberCount}`, inline: true },
      ],
      thumbnail: member.user.displayAvatarURL(),
    });
  }

  async logMemberLeave(guild, member) {
    await this.log(guild, 'member_leave', {
      color: 0xED4245,
      title: '📤 Member Left',
      description: `${member.user.tag} left the server`,
      fields: [
        { name: 'User', value: `${member.user.tag} (${member.user.id})`, inline: true },
        { name: 'Joined', value: member.joinedAt ? `<t:${Math.floor(member.joinedTimestamp / 1000)}:R>` : 'Unknown', inline: true },
        { name: 'Members', value: `${guild.memberCount}`, inline: true },
      ],
      thumbnail: member.user.displayAvatarURL(),
    });
  }

  async logMessage(guild, event, data) {
    const colorMap = { delete: 0xED4245, edit: 0xFEE75C, bulk: 0xFF7700 };
    await this.log(guild, `message_${event}`, {
      color: colorMap[event] || config.colors.info,
      title: event === 'delete' ? '🗑️ Message Deleted' : event === 'edit' ? '✏️ Message Edited' : '🗑️ Bulk Delete',
      ...data,
    });
  }

  async logBan(guild, user, executor, reason) {
    await this.log(guild, 'ban', {
      color: 0xED4245,
      title: '🔨 Member Banned',
      fields: [
        { name: 'User', value: `${user.tag} (${user.id})`, inline: true },
        { name: 'Moderator', value: executor?.tag || 'Unknown', inline: true },
        { name: 'Reason', value: reason || 'No reason provided' },
      ],
      thumbnail: user.displayAvatarURL(),
    });
  }

  async logUnban(guild, user, executor) {
    await this.log(guild, 'unban', {
      color: 0x57F287,
      title: '✅ Member Unbanned',
      fields: [{ name: 'User', value: `${user.tag} (${user.id})`, inline: true }, { name: 'Moderator', value: executor?.tag || 'Unknown', inline: true }],
    });
  }

  async logChannel(guild, event, channel, executor) {
    await this.log(guild, `channel_${event}`, {
      color: event === 'create' ? 0x57F287 : event === 'delete' ? 0xED4245 : 0xFEE75C,
      title: `${event === 'create' ? '➕' : event === 'delete' ? '➖' : '✏️'} Channel ${event.charAt(0).toUpperCase() + event.slice(1)}d`,
      fields: [
        { name: 'Channel', value: channel.name, inline: true },
        { name: 'Type', value: String(channel.type), inline: true },
        { name: 'Executor', value: executor?.tag || 'Unknown', inline: true },
      ],
    });
  }

  async logRole(guild, event, role, executor) {
    await this.log(guild, `role_${event}`, {
      color: event === 'create' ? 0x57F287 : event === 'delete' ? 0xED4245 : 0xFEE75C,
      title: `${event === 'create' ? '➕' : event === 'delete' ? '➖' : '✏️'} Role ${event.charAt(0).toUpperCase() + event.slice(1)}d`,
      fields: [
        { name: 'Role', value: role.name, inline: true },
        { name: 'Color', value: role.hexColor, inline: true },
        { name: 'Executor', value: executor?.tag || 'Unknown', inline: true },
      ],
    });
  }

  async logVoice(guild, member, oldState, newState) {
    let action, color;
    if (!oldState.channelId && newState.channelId) { action = `Joined ${newState.channel.name}`; color = 0x57F287; }
    else if (oldState.channelId && !newState.channelId) { action = `Left ${oldState.channel.name}`; color = 0xED4245; }
    else if (oldState.channelId !== newState.channelId) { action = `Moved from ${oldState.channel.name} to ${newState.channel.name}`; color = 0xFEE75C; }
    else return;

    await this.log(guild, 'voice', {
      color,
      title: '🔊 Voice State Update',
      fields: [{ name: 'Member', value: `${member.user.tag}`, inline: true }, { name: 'Action', value: action, inline: true }],
    });
  }
}

module.exports = new LoggingService();
