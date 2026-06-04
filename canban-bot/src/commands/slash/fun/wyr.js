const { SlashCommandBuilder } = require('discord.js');
const embeds = require('../../../utils/embeds');

const questions = [
  ['Be invisible', 'Be able to fly'], ['Always be cold', 'Always be hot'], ['Never eat sweets', 'Never eat savory food'],
  ['Know the date of your death', 'Know the cause of your death'], ['Be famous but alone', 'Unknown but surrounded by friends'],
  ['Have a pause button for life', 'Have a rewind button for life'], ['Live in the past', 'Live in the future'],
];

module.exports = {
  data: new SlashCommandBuilder().setName('wyr').setDescription('Would you rather...?'),
  async execute(interaction) {
    const [a, b] = questions[Math.floor(Math.random() * questions.length)];
    await interaction.reply({ embeds: [embeds.info('🤔 Would You Rather...', `**A:** ${a}\n\nOR\n\n**B:** ${b}`)] });
  },
};
