const { SlashCommandBuilder } = require('discord.js');
const embeds = require('../../../utils/embeds');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('encode')
    .setDescription('Encode text')
    .addStringOption(o => o.setName('type').setDescription('Encoding type').setRequired(true).addChoices(
      { name: 'Base64', value: 'base64' }, { name: 'Hex', value: 'hex' }, { name: 'Binary', value: 'binary' }
    ))
    .addStringOption(o => o.setName('text').setDescription('Text to encode').setRequired(true)),
  async execute(interaction) {
    const type = interaction.options.getString('type');
    const text = interaction.options.getString('text');
    let result;
    if (type === 'base64') result = Buffer.from(text).toString('base64');
    else if (type === 'hex') result = Buffer.from(text).toString('hex');
    else result = text.split('').map(c => c.charCodeAt(0).toString(2).padStart(8, '0')).join(' ');
    await interaction.reply({ embeds: [embeds.info(`🔐 Encoded (${type})`, `\`\`\`${result.slice(0, 1990)}\`\`\``)] });
  },
};
