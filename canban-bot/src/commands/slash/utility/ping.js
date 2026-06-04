const { SlashCommandBuilder } = require('discord.js');
const embeds = require('../../../utils/embeds');

module.exports = {
  data: new SlashCommandBuilder().setName('ping').setDescription('Check bot and API latency'),
  async execute(interaction, client) {
    const sent = await interaction.reply({ embeds: [embeds.info('🏓 Pinging...')], fetchReply: true });
    const roundtrip = sent.createdTimestamp - interaction.createdTimestamp;
    const uptime = process.uptime();
    const days = Math.floor(uptime / 86400);
    const hours = Math.floor((uptime % 86400) / 3600);
    const minutes = Math.floor((uptime % 3600) / 60);
    await interaction.editReply({
      embeds: [embeds.info('🏓 Pong!', null, [
        { name: '🤖 Bot Latency', value: `${roundtrip}ms`, inline: true },
        { name: '💓 API Latency', value: `${client.ws.ping}ms`, inline: true },
        { name: '⏱️ Uptime', value: `${days}d ${hours}h ${minutes}m`, inline: true },
      ])]
    });
  },
};
