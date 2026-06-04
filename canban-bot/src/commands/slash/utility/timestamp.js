const { SlashCommandBuilder } = require('discord.js');
const embeds = require('../../../utils/embeds');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('timestamp')
    .setDescription('Generate Discord timestamps')
    .addStringOption(o => o.setName('time').setDescription('Time (ISO, e.g. 2025-01-01 or "now")').setRequired(true)),
  async execute(interaction) {
    const input = interaction.options.getString('time');
    const date = input === 'now' ? new Date() : new Date(input);
    if (isNaN(date.getTime())) return interaction.reply({ embeds: [embeds.error('Invalid Date', 'Could not parse that date.')], ephemeral: true });
    const unix = Math.floor(date.getTime() / 1000);
    const styles = ['t', 'T', 'd', 'D', 'f', 'F', 'R'].map(s => `\`<t:${unix}:${s}>\` → <t:${unix}:${s}>`).join('\n');
    await interaction.reply({ embeds: [embeds.info(`🕐 Timestamps for ${date.toUTCString()}`, styles)] });
  },
};
