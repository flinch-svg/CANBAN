const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const snipeService = require('../../../services/SnipeService');
const embeds = require('../../../utils/embeds');
const config = require('../../../config');

module.exports = {
  data: new SlashCommandBuilder().setName('editsnipe').setDescription('Show the last edited message before and after editing'),
  guildOnly: true,
  async execute(interaction) {
    const snipe = snipeService.getEdit(interaction.channel.id);
    if (!snipe) return interaction.reply({ embeds: [embeds.info('Nothing to snipe', 'No recently edited messages found.')], ephemeral: true });
    await interaction.reply({
      embeds: [new EmbedBuilder()
        .setColor(config.colors.warning)
        .setAuthor({ name: snipe.author.tag, iconURL: snipe.author.avatar })
        .addFields(
          { name: 'Before', value: snipe.before.slice(0, 1024) || '(empty)' },
          { name: 'After', value: snipe.after.slice(0, 1024) || '(empty)' },
        )
        .setFooter({ text: `Edited • ${new Date(snipe.timestamp).toLocaleString()}` })]
    });
  },
};
