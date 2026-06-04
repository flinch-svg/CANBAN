const { SlashCommandBuilder } = require('discord.js');
const embeds = require('../../../utils/embeds');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('snowflake')
    .setDescription('Decode a Discord snowflake ID to a timestamp')
    .addStringOption(o => o.setName('id').setDescription('Discord snowflake ID').setRequired(true)),
  async execute(interaction) {
    const id = interaction.options.getString('id');
    if (!/^\d{17,20}$/.test(id)) return interaction.reply({ embeds: [embeds.error('Invalid ID', 'Please provide a valid Discord ID.')], ephemeral: true });
    const timestamp = Number(BigInt(id) >> 22n) + 1420070400000;
    const date = new Date(timestamp);
    await interaction.reply({
      embeds: [embeds.info('❄️ Snowflake Decoded', null, [
        { name: '🆔 ID', value: id, inline: true },
        { name: '📅 Timestamp', value: `<t:${Math.floor(timestamp / 1000)}:F>`, inline: true },
        { name: '🕐 Relative', value: `<t:${Math.floor(timestamp / 1000)}:R>`, inline: true },
        { name: '📆 ISO Date', value: date.toISOString(), inline: false },
      ])]
    });
  },
};
