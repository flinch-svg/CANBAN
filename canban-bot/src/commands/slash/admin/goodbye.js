const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { updateGuild } = require('../../../database');
const { invalidateGuild } = require('../../../cache');
const embeds = require('../../../utils/embeds');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('goodbye')
    .setDescription('Configure goodbye messages')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
    .addSubcommand(s => s.setName('channel').setDescription('Set goodbye channel')
      .addChannelOption(o => o.setName('channel').setDescription('Channel').setRequired(true)))
    .addSubcommand(s => s.setName('message').setDescription('Set goodbye message')
      .addStringOption(o => o.setName('message').setDescription('Message').setRequired(true))),
  guildOnly: true,
  userPerms: [PermissionFlagsBits.ManageGuild],
  async execute(interaction) {
    const sub = interaction.options.getSubcommand();
    const guildId = interaction.guild.id;
    if (sub === 'channel') updateGuild(guildId, 'goodbye_channel', interaction.options.getChannel('channel').id);
    else if (sub === 'message') updateGuild(guildId, 'goodbye_message', interaction.options.getString('message'));
    invalidateGuild(guildId);
    await interaction.reply({ embeds: [embeds.success('Goodbye Updated', `Goodbye \`${sub}\` setting has been saved.`)] });
  },
};
