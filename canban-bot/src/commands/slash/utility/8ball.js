const { SlashCommandBuilder } = require('discord.js');
const { EIGHTBALL_RESPONSES } = require('../../../constants');
const embeds = require('../../../utils/embeds');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('8ball')
    .setDescription('Ask the magic 8-ball a question')
    .addStringOption(o => o.setName('question').setDescription('Your question').setRequired(true)),
  async execute(interaction) {
    const q = interaction.options.getString('question');
    const r = EIGHTBALL_RESPONSES[Math.floor(Math.random() * EIGHTBALL_RESPONSES.length)];
    await interaction.reply({ embeds: [embeds.info('🎱 Magic 8-Ball', `**Q:** ${q}\n**A:** ${r}`)] });
  },
};
