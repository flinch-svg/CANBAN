const { SlashCommandBuilder } = require('discord.js');
const economyService = require('../../../services/EconomyService');
const embeds = require('../../../utils/embeds');

module.exports = {
  data: new SlashCommandBuilder().setName('crime').setDescription('Attempt a crime for coins (risky!)'),
  cooldown: 'mod',
  async execute(interaction) {
    const result = economyService.crime(interaction.user.id);
    if (!result.success) return interaction.reply({ embeds: [embeds.error('Caught!', `${result.response} You paid a fine of **🪙 ${result.amount.toLocaleString()}**!`)] });
    await interaction.reply({ embeds: [embeds.success('🦹 Crime', `${result.response} and earned **🪙 ${result.amount.toLocaleString()}**!`)] });
  },
};
