const { SlashCommandBuilder } = require('discord.js');
const economyService = require('../../../services/EconomyService');
const { parseAmount } = require('../../../utils/validators');
const embeds = require('../../../utils/embeds');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('deposit')
    .setDescription('Deposit coins into your bank')
    .addStringOption(o => o.setName('amount').setDescription('Amount or "all"').setRequired(true)),
  async execute(interaction) {
    const user = economyService.getUser(interaction.user.id);
    const amount = parseAmount(interaction.options.getString('amount'), user.balance);
    if (!amount || amount <= 0) return interaction.reply({ embeds: [embeds.error('Invalid Amount', 'Enter a positive number or "all".')], ephemeral: true });
    if (amount > user.balance) return interaction.reply({ embeds: [embeds.error('Insufficient Funds', `You only have 🪙 ${user.balance.toLocaleString()} in your wallet.`)], ephemeral: true });
    economyService.removeBalance(interaction.user.id, amount);
    economyService.addBank(interaction.user.id, amount);
    await interaction.reply({ embeds: [embeds.success('Deposited', `Deposited **🪙 ${amount.toLocaleString()}** into your bank.`)] });
  },
};
