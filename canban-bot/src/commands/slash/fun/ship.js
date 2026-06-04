const { SlashCommandBuilder, AttachmentBuilder } = require('discord.js');
const canvasService = require('../../../services/CanvasService');
const embeds = require('../../../utils/embeds');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('ship')
    .setDescription('Ship two users together')
    .addUserOption(o => o.setName('user1').setDescription('First user').setRequired(true))
    .addUserOption(o => o.setName('user2').setDescription('Second user').setRequired(true)),
  async execute(interaction) {
    await interaction.deferReply();
    const u1 = interaction.options.getUser('user1');
    const u2 = interaction.options.getUser('user2');
    const seed = (u1.id + u2.id).split('').reduce((a, c) => a + c.charCodeAt(0), 0);
    const score = seed % 101;
    const hearts = score >= 90 ? '💖💖💖' : score >= 70 ? '💕💕' : score >= 50 ? '💓' : score >= 30 ? '💔' : '🖤';
    const shipName = u1.username.slice(0, Math.floor(u1.username.length / 2)) + u2.username.slice(Math.floor(u2.username.length / 2));

    const buffer = await canvasService.ship(u1, u2, score);
    if (buffer) {
      const att = new AttachmentBuilder(buffer, { name: 'ship.png' });
      return interaction.editReply({ content: `**${hearts} ${shipName} ${hearts}** — ${score}% compatibility!`, files: [att] });
    }
    await interaction.editReply({ embeds: [embeds.info(`${hearts} Ship Result`, `**${u1.tag}** + **${u2.tag}** = **${shipName}**\n\n**${score}%** compatibility! ${hearts}`)] });
  },
};
