const { SlashCommandBuilder } = require('discord.js');
const economyService = require('../../../services/EconomyService');
const embeds = require('../../../utils/embeds');

module.exports = {
  data: new SlashCommandBuilder().setName('work').setDescription('Work for some coins'),
  cooldown: 'mod',
  async execute(interaction) {
    const result = economyService.work(interaction.user.id);
    await interaction.reply({ embeds: [embeds.success('💼 Work', `${result.response} and earned **🪙 ${result.amount.toLocaleString()}**!`)] });
  },
};
