const { ensureGuild } = require('../../database');
const inviteService = require('../../services/InviteService');
const logger = require('../../utils/logger');

module.exports = {
  name: 'guildCreate',
  async execute(guild) {
    logger.info(`Joined guild: ${guild.name} (${guild.id})`);
    ensureGuild(guild.id);
    inviteService.cacheInvites(guild).catch(() => {});

    // Try to send setup message to system channel
    if (guild.systemChannel) {
      const { EmbedBuilder } = require('discord.js');
      guild.systemChannel.send({
        embeds: [new EmbedBuilder()
          .setColor(0x5865F2)
          .setTitle('👋 Thanks for adding CANBAN!')
          .setDescription('Use `/help` or `!help` to get started.\n\nUse `!setprefix` to change the prefix.\nUse `/settings` to configure the bot.')
          .setTimestamp()]
      }).catch(() => {});
    }
  },
};
