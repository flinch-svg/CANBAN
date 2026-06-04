const { SlashCommandBuilder, AttachmentBuilder } = require('discord.js');
const QRCode = require('qrcode');
const embeds = require('../../../utils/embeds');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('qr')
    .setDescription('Generate a QR code')
    .addStringOption(o => o.setName('text').setDescription('Text or URL to encode').setRequired(true)),
  async execute(interaction) {
    await interaction.deferReply();
    const text = interaction.options.getString('text');
    try {
      const buffer = await QRCode.toBuffer(text, { errorCorrectionLevel: 'M', width: 300 });
      const attachment = new AttachmentBuilder(buffer, { name: 'qr.png' });
      await interaction.editReply({ files: [attachment] });
    } catch {
      await interaction.editReply({ embeds: [embeds.error('QR Error', 'Could not generate QR code.')] });
    }
  },
};
