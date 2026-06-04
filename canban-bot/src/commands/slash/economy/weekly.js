const { SlashCommandBuilder } = require('discord.js');
const economyService = require('../../../services/EconomyService');
const embeds = require('../../../utils/embeds');

module.exports = {
  data: new SlashCommandBuilder().setName('weekly').setDescription('Claim your weekly reward'),
  async execute(interaction) {
    const result = economyService.weekly(interaction.user.id);
    if (!result.success) return interaction.reply({ embeds: [embeds.error('Already Claimed', `Next weekly: <t:${Math.floor(result.nextReset / 1000)}:R>`)], ephemeral: true });
    await interaction.reply({ embeds: [embeds.success('Weekly Reward', `You received **🪙 ${result.amount.toLocaleString()}**!`)] });
  },
};
