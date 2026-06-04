const { SlashCommandBuilder } = require('discord.js');
const embeds = require('../../../utils/embeds');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('reverse')
    .setDescription('Reverse text')
    .addStringOption(o => o.setName('text').setDescription('Text to reverse').setRequired(true)),
  async execute(interaction) {
    const text = interaction.options.getString('text');
    await interaction.reply({ embeds: [embeds.info('🔄 Reversed', `**Input:** ${text}\n**Output:** ${text.split('').reverse().join('')}`)] });
  },
};
