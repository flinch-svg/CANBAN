const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const config = require('../../../config');

module.exports = {
  data: new SlashCommandBuilder().setName('botinfo').setDescription('View information about CANBAN'),
  async execute(interaction, client) {
    const pkg = require('../../../../package.json');
    await interaction.reply({
      embeds: [new EmbedBuilder()
        .setColor(config.colors.info)
        .setTitle('🤖 CANBAN Bot')
        .setThumbnail(client.user.displayAvatarURL())
        .setDescription('A powerful, full-featured Discord moderation and utility bot.')
        .addFields(
          { name: '👑 Developer', value: `<@${config.ownerId}>`, inline: true },
          { name: '📦 Version', value: pkg.version || '1.0.0', inline: true },
          { name: '📚 Discord.js', value: require('discord.js').version, inline: true },
          { name: '📦 Node.js', value: process.version, inline: true },
          { name: '🏠 Guilds', value: `${client.guilds.cache.size}`, inline: true },
          { name: '👥 Users', value: `${client.guilds.cache.reduce((a, g) => a + g.memberCount, 0).toLocaleString()}`, inline: true },
          { name: '🔗 Links', value: `[Invite](${config.invite}) • [Vote](${config.vote}) • [Support](${config.support})` },
        )
        .setTimestamp()]
    });
  },
};
