const { SlashCommandBuilder } = require('discord.js');
const figlet = require('figlet');
const embeds = require('../../../utils/embeds');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('ascii')
    .setDescription('Convert text to ASCII art')
    .addStringOption(o => o.setName('text').setDescription('Text to convert (max 20 chars)').setRequired(true)),
  async execute(interaction) {
    const text = interaction.options.getString('text').slice(0, 20);
    try {
      const result = await new Promise((res, rej) => figlet(text, (err, data) => err ? rej(err) : res(data)));
      await interaction.reply({ embeds: [embeds.info('📝 ASCII Art', `\`\`\`\n${result.slice(0, 1990)}\n\`\`\``)] });
    } catch {
      await interaction.reply({ embeds: [embeds.error('Error', 'Could not generate ASCII art.')] });
    }
  },
};
