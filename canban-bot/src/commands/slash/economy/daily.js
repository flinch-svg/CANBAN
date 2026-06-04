const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const economyService = require('../../../services/EconomyService');
const config = require('../../../config');
const embeds = require('../../../utils/embeds');

module.exports = {
  data: new SlashCommandBuilder().setName('daily').setDescription('Claim your daily reward'),
  async execute(interaction) {
    const result = economyService.daily(interaction.user.id);
    if (!result.success) {
      return interaction.reply({
        embeds: [embeds.error('Already Claimed', `You already claimed your daily today!\nNext daily: <t:${Math.floor(result.nextReset / 1000)}:R>`)],
        ephemeral: true,
      });
    }
    const multiplierStr = result.multiplier > 1 ? ` (${result.multiplier.toFixed(2)}x streak bonus)` : '';
    await interaction.reply({
      embeds: [new EmbedBuilder()
        .setColor(config.colors.success)
        .setTitle('✅ Daily Reward')
        .setDescription(`You received **🪙 ${result.amount.toLocaleString()}**${multiplierStr}!\n**Streak:** ${result.streak} day${result.streak !== 1 ? 's' : ''}`)],
    });
  },
};
