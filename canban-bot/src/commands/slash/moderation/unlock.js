const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const embeds = require('../../../utils/embeds');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('unlock')
    .setDescription('Unlock a channel')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageChannels)
    .addChannelOption(o => o.setName('channel').setDescription('Channel to unlock').setRequired(false)),
  guildOnly: true,
  userPerms: [PermissionFlagsBits.ManageChannels],
  async execute(interaction) {
    const channel = interaction.options.getChannel('channel') || interaction.channel;
    await channel.permissionOverwrites.edit(interaction.guild.id, { SendMessages: null });
    await interaction.reply({ embeds: [embeds.success('Channel Unlocked', `${channel} has been unlocked.`)] });
  },
};
