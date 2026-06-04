const { SlashCommandBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const embeds = require('../../../utils/embeds');

const choices = { rock: '🪨 Rock', paper: '📄 Paper', scissors: '✂️ Scissors' };
const wins = { rock: 'scissors', paper: 'rock', scissors: 'paper' };

module.exports = {
  data: new SlashCommandBuilder()
    .setName('rps')
    .setDescription('Play Rock, Paper, Scissors')
    .addStringOption(o => o.setName('choice').setDescription('Your choice').setRequired(true)
      .addChoices({ name: '🪨 Rock', value: 'rock' }, { name: '📄 Paper', value: 'paper' }, { name: '✂️ Scissors', value: 'scissors' })),
  async execute(interaction) {
    const player = interaction.options.getString('choice');
    const bot = Object.keys(choices)[Math.floor(Math.random() * 3)];
    let result;
    if (player === bot) result = "🤝 It's a tie!";
    else if (wins[player] === bot) result = '✅ You win!';
    else result = '❌ You lose!';
    await interaction.reply({ embeds: [embeds.info('✂️ Rock, Paper, Scissors', `You chose: **${choices[player]}**\nI chose: **${choices[bot]}**\n\n**${result}**`)] });
  },
};
