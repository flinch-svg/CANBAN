const { SlashCommandBuilder } = require('discord.js');
const economyService = require('../../../services/EconomyService');
const { parseAmount } = require('../../../utils/validators');
const embeds = require('../../../utils/embeds');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('bet')
    .setDescription('Bet coins on a coin flip')
    .addStringOption(o => o.setName('bet').setDescription('Amount to bet').setRequired(true))
    .addStringOption(o => o.setName('side').setDescription('heads or tails').setRequired(true).addChoices(
      { name: 'Heads 🦅', value: 'heads' }, { name: 'Tails 🪙', value: 'tails' }
    )),
  async execute(interaction) {
    const user = economyService.getUser(interaction.user.id);
    const bet = parseAmount(interaction.options.getString('bet'), user.balance);
    const side = interaction.options.getString('side');
    if (!bet || bet <= 0 || bet > user.balance) return interaction.reply({ embeds: [embeds.error('Invalid Bet', `You have 🪙 ${user.balance.toLocaleString()}.`)], ephemeral: true });
    if (bet > 5000) return interaction.reply({ embeds: [embeds.error('Too High', 'Max bet is 🪙 5,000.')], ephemeral: true });

    const result = Math.random() < 0.5 ? 'heads' : 'tails';
    const won = result === side;
    if (won) economyService.addBalance(interaction.user.id, bet);
    else economyService.removeBalance(interaction.user.id, bet);

    await interaction.reply({
      embeds: [embeds[won ? 'success' : 'error'](
        won ? '🪙 You Won!' : '🪙 You Lost!',
        `Result: **${result === 'heads' ? 'Heads 🦅' : 'Tails 🪙'}**\n${won ? `+🪙 ${bet.toLocaleString()}` : `-🪙 ${bet.toLocaleString()}`}`
      )]
    });
  },
};
