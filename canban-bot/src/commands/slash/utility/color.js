const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { isValidHex, parseHex } = require('../../../utils/validators');
const embeds = require('../../../utils/embeds');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('color')
    .setDescription('Preview a hex color')
    .addStringOption(o => o.setName('hex').setDescription('Hex color code (e.g. #FF5733)').setRequired(true)),
  async execute(interaction) {
    const hex = interaction.options.getString('hex');
    if (!isValidHex(hex)) return interaction.reply({ embeds: [embeds.error('Invalid Hex', 'Please provide a valid hex color like `#FF5733`.')], ephemeral: true });
    const clean = hex.replace('#', '');
    const dec = parseHex(clean);
    const r = (dec >> 16) & 255, g = (dec >> 8) & 255, b = dec & 255;
    await interaction.reply({
      embeds: [new EmbedBuilder()
        .setColor(dec)
        .setTitle(`🎨 #${clean.toUpperCase()}`)
        .addFields(
          { name: 'Hex', value: `#${clean.toUpperCase()}`, inline: true },
          { name: 'RGB', value: `rgb(${r}, ${g}, ${b})`, inline: true },
          { name: 'Decimal', value: `${dec}`, inline: true },
        )
        .setThumbnail(`https://singlecolorimage.com/get/${clean}/100x100`)]
    });
  },
};
