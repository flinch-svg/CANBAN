const { SlashCommandBuilder } = require('discord.js');
const embeds = require('../../../utils/embeds');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('rate')
    .setDescription('Rate something out of 100')
    .addStringOption(o => o.setName('thing').setDescription('What to rate').setRequired(true)),
  async execute(interaction) {
    const thing = interaction.options.getString('thing');
    const seed = thing.split('').reduce((a, c) => a + c.charCodeAt(0), 0);
    const score = seed % 101;
    const bar = '█'.repeat(Math.floor(score / 10)) + '░'.repeat(10 - Math.floor(score / 10));
    const comment = score >= 90 ? 'Exceptional!' : score >= 70 ? 'Pretty good!' : score >= 50 ? 'Average.' : score >= 30 ? 'Could be better.' : 'Yikes.';
    await interaction.reply({ embeds: [embeds.info('⭐ Rating', `**${thing}**\n\n\`${bar}\` **${score}/100**\n\n${comment}`)] });
  },
};
