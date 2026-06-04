const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const economyService = require('../../../services/EconomyService');
const { parseAmount } = require('../../../utils/validators');
const config = require('../../../config');
const embeds = require('../../../utils/embeds');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('slots')
    .setDescription('Play the slot machine')
    .addStringOption(o => o.setName('bet').setDescription('Amount to bet').setRequired(true)),
  async execute(interaction) {
    const user = economyService.getUser(interaction.user.id);
    const bet = parseAmount(interaction.options.getString('bet'), user.balance);
    if (!bet || bet <= 0) return interaction.reply({ embeds: [embeds.error('Invalid Bet', 'Enter a valid amount.')], ephemeral: true });
    if (bet > user.balance) return interaction.reply({ embeds: [embeds.error('Insufficient Funds', `You only have 🪙 ${user.balance.toLocaleString()}.`)], ephemeral: true });
    if (bet > 10000) return interaction.reply({ embeds: [embeds.error('Too High', 'Max bet is 🪙 10,000.')], ephemeral: true });

    const result = economyService.slots(interaction.user.id, bet);
    const won = result.multiplier > 0;
    const color = won ? config.colors.success : config.colors.error;
    const title = won ? '🎰 WINNER!' : '🎰 Better luck next time!';
    const desc = `${result.reels.join(' | ')}\n\n${won ? `You won **🪙 ${result.win.toLocaleString()}** (${result.multiplier}x)!` : `You lost **🪙 ${bet.toLocaleString()}**.`}`;

    await interaction.reply({ embeds: [new EmbedBuilder().setColor(color).setTitle(title).setDescription(desc)] });
  },
};
