const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const snipeService = require('../../../services/SnipeService');
const embeds = require('../../../utils/embeds');
const config = require('../../../config');

module.exports = {
  data: new SlashCommandBuilder().setName('snipe').setDescription('Show the last deleted message in this channel'),
  guildOnly: true,
  async execute(interaction) {
    const snipe = snipeService.getDelete(interaction.channel.id);
    if (!snipe) return interaction.reply({ embeds: [embeds.info('Nothing to snipe', 'No recently deleted messages found.')], ephemeral: true });
    await interaction.reply({
      embeds: [new EmbedBuilder()
        .setColor(config.colors.warning)
        .setAuthor({ name: snipe.author.tag, iconURL: snipe.author.avatar })
        .setDescription(snipe.content || '(no text)')
        .setFooter({ text: `Deleted • ${new Date(snipe.timestamp).toLocaleString()}` })]
    });
  },
};
