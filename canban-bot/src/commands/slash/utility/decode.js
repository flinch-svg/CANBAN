const { SlashCommandBuilder } = require('discord.js');
const embeds = require('../../../utils/embeds');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('decode')
    .setDescription('Decode text')
    .addStringOption(o => o.setName('type').setDescription('Encoding type').setRequired(true).addChoices(
      { name: 'Base64', value: 'base64' }, { name: 'Hex', value: 'hex' }, { name: 'Binary', value: 'binary' }
    ))
    .addStringOption(o => o.setName('text').setDescription('Text to decode').setRequired(true)),
  async execute(interaction) {
    const type = interaction.options.getString('type');
    const text = interaction.options.getString('text');
    try {
      let result;
      if (type === 'base64') result = Buffer.from(text, 'base64').toString('utf8');
      else if (type === 'hex') result = Buffer.from(text, 'hex').toString('utf8');
      else result = text.split(' ').map(b => String.fromCharCode(parseInt(b, 2))).join('');
      await interaction.reply({ embeds: [embeds.info(`🔓 Decoded (${type})`, `\`\`\`${result.slice(0, 1990)}\`\`\``)] });
    } catch {
      await interaction.reply({ embeds: [embeds.error('Decode Error', 'Could not decode that text.')] });
    }
  },
};
