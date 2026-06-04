const { SlashCommandBuilder } = require('discord.js');
const economyService = require('../../../services/EconomyService');
const { parseAmount } = require('../../../utils/validators');
const embeds = require('../../../utils/embeds');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('pay')
    .setDescription('Transfer coins to another user')
    .addUserOption(o => o.setName('user').setDescription('Recipient').setRequired(true))
    .addStringOption(o => o.setName('amount').setDescription('Amount').setRequired(true)),
  async execute(interaction) {
    const target = interaction.options.getUser('user');
    if (target.id === interaction.user.id) return interaction.reply({ embeds: [embeds.error('Invalid', "You can't pay yourself.")], ephemeral: true });
    if (target.bot) return interaction.reply({ embeds: [embeds.error('Invalid', "You can't pay a bot.")], ephemeral: true });
    const user = economyService.getUser(interaction.user.id);
    const amount = parseAmount(interaction.options.getString('amount'), user.balance);
    if (!amount || amount <= 0) return interaction.reply({ embeds: [embeds.error('Invalid Amount', 'Enter a valid positive amount.')], ephemeral: true });
    const success = economyService.transfer(interaction.user.id, target.id, amount);
    if (!success) return interaction.reply({ embeds: [embeds.error('Insufficient Funds', `You only have 🪙 ${user.balance.toLocaleString()}.`)], ephemeral: true });
    await interaction.reply({ embeds: [embeds.success('Transfer Complete', `You paid **🪙 ${amount.toLocaleString()}** to ${target.tag}`)] });
  },
};
