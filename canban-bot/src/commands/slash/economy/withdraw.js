const { SlashCommandBuilder } = require('discord.js');
const economyService = require('../../../services/EconomyService');
const { parseAmount } = require('../../../utils/validators');
const embeds = require('../../../utils/embeds');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('withdraw')
    .setDescription('Withdraw coins from your bank')
    .addStringOption(o => o.setName('amount').setDescription('Amount or "all"').setRequired(true)),
  async execute(interaction) {
    const user = economyService.getUser(interaction.user.id);
    const amount = parseAmount(interaction.options.getString('amount'), user.bank);
    if (!amount || amount <= 0) return interaction.reply({ embeds: [embeds.error('Invalid Amount', 'Enter a positive number or "all".')], ephemeral: true });
    if (amount > user.bank) return interaction.reply({ embeds: [embeds.error('Insufficient Funds', `You only have 🪙 ${user.bank.toLocaleString()} in your bank.`)], ephemeral: true });
    economyService.removeBank(interaction.user.id, amount);
    economyService.addBalance(interaction.user.id, amount);
    await interaction.reply({ embeds: [embeds.success('Withdrawn', `Withdrew **🪙 ${amount.toLocaleString()}** to your wallet.`)] });
  },
};
