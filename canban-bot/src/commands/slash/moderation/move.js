const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const embeds = require('../../../utils/embeds');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('move')
    .setDescription('Move a member to a voice channel')
    .setDefaultMemberPermissions(PermissionFlagsBits.MoveMembers)
    .addUserOption(o => o.setName('user').setDescription('Member to move').setRequired(true))
    .addChannelOption(o => o.setName('channel').setDescription('Destination voice channel').setRequired(true)),
  guildOnly: true,
  userPerms: [PermissionFlagsBits.MoveMembers],
  async execute(interaction) {
    const member = interaction.options.getMember('user');
    const channel = interaction.options.getChannel('channel');
    if (!member?.voice.channel) return interaction.reply({ embeds: [embeds.error('Not in Voice', 'That member is not in a voice channel.')], ephemeral: true });
    await member.voice.setChannel(channel);
    await interaction.reply({ embeds: [embeds.success('Moved', `Moved ${member.user.tag} to ${channel.name}`)] });
  },
};
