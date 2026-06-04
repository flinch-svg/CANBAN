const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const stickyService = require('../../../services/StickyService');
const embeds = require('../../../utils/embeds');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('sticky')
    .setDescription('Manage sticky messages')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages)
    .addSubcommand(s => s.setName('set').setDescription('Set a sticky message in a channel')
      .addChannelOption(o => o.setName('channel').setDescription('Channel').setRequired(true))
      .addStringOption(o => o.setName('message').setDescription('Sticky message content').setRequired(true)))
    .addSubcommand(s => s.setName('remove').setDescription('Remove a sticky message')
      .addChannelOption(o => o.setName('channel').setDescription('Channel').setRequired(true))),
  guildOnly: true,
  userPerms: [PermissionFlagsBits.ManageMessages],
  async execute(interaction) {
    const sub = interaction.options.getSubcommand();
    const channel = interaction.options.getChannel('channel');
    if (sub === 'set') {
      const message = interaction.options.getString('message');
      stickyService.set(interaction.guild.id, channel.id, message);
      await channel.send(message).catch(() => {});
      return interaction.reply({ embeds: [embeds.success('Sticky Set', `Sticky message set in ${channel}.`)] });
    }
    if (sub === 'remove') {
      stickyService.remove(channel.id);
      return interaction.reply({ embeds: [embeds.success('Sticky Removed', `Sticky message removed from ${channel}.`)] });
    }
  },
};
