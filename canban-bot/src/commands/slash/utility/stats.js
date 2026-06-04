const { SlashCommandBuilder, version: djsVersion } = require('discord.js');
const { EmbedBuilder } = require('discord.js');
const config = require('../../../config');

module.exports = {
  data: new SlashCommandBuilder().setName('stats').setDescription('View bot statistics'),
  async execute(interaction, client) {
    const guilds = client.guilds.cache.size;
    const users = client.guilds.cache.reduce((a, g) => a + g.memberCount, 0);
    const channels = client.guilds.cache.reduce((a, g) => a + g.channels.cache.size, 0);
    const memMB = (process.memoryUsage().heapUsed / 1024 / 1024).toFixed(2);
    const uptime = process.uptime();
    const days = Math.floor(uptime / 86400);
    const hours = Math.floor((uptime % 86400) / 3600);
    const minutes = Math.floor((uptime % 3600) / 60);

    await interaction.reply({
      embeds: [new EmbedBuilder()
        .setColor(config.colors.info)
        .setTitle('📊 CANBAN Statistics')
        .setThumbnail(client.user.displayAvatarURL())
        .addFields(
          { name: '🏠 Guilds', value: guilds.toString(), inline: true },
          { name: '👥 Users', value: users.toLocaleString(), inline: true },
          { name: '📺 Channels', value: channels.toLocaleString(), inline: true },
          { name: '💾 Memory', value: `${memMB} MB`, inline: true },
          { name: '⏱️ Uptime', value: `${days}d ${hours}h ${minutes}m`, inline: true },
          { name: '🤖 Commands', value: `${client.slashHandler.commands.size} slash / ${client.commandHandler.commands.size} prefix`, inline: true },
          { name: '📦 Node.js', value: process.version, inline: true },
          { name: '📚 Discord.js', value: `v${djsVersion}`, inline: true },
          { name: '🖥️ Platform', value: process.platform, inline: true },
        )
        .setTimestamp()]
    });
  },
};
