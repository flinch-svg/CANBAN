const { SlashCommandBuilder } = require('discord.js');
const economyService = require('../../../services/EconomyService');
const embeds = require('../../../utils/embeds');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('rob')
    .setDescription('Try to rob another user')
    .addUserOption(o => o.setName('user').setDescription('User to rob').setRequired(true)),
  cooldown: 'mod',
  async execute(interaction) {
    const target = interaction.options.getUser('user');
    if (target.id === interaction.user.id) return interaction.reply({ embeds: [embeds.error('Invalid', "You can't rob yourself.")], ephemeral: true });
    if (target.bot) return interaction.reply({ embeds: [embeds.error('Invalid', "You can't rob a bot.")], ephemeral: true });
    const result = economyService.rob(interaction.user.id, target.id);
    if (!result.success) {
      if (result.caught) return interaction.reply({ embeds: [embeds.error('Caught!', `You got caught robbing ${target.tag}! You were fined **🪙 ${result.fine?.toLocaleString() || 0}**.`)] });
      return interaction.reply({ embeds: [embeds.error('Rob Failed', result.reason)] });
    }
    await interaction.reply({ embeds: [embeds.success('🦹 Rob Successful', `You stole **🪙 ${result.amount.toLocaleString()}** from ${target.tag}!`)] });
  },
};
