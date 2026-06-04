const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { updateGuild } = require('../../../database');
const { invalidateGuild } = require('../../../cache');
const { isValidPrefix } = require('../../../utils/validators');
const embeds = require('../../../utils/embeds');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('setprefix')
    .setDescription('Change the bot prefix for this server')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
    .addStringOption(o => o.setName('prefix').setDescription('New prefix (1-5 chars, no spaces)').setRequired(true)),
  guildOnly: true,
  userPerms: [PermissionFlagsBits.ManageGuild],
  async execute(interaction) {
    const prefix = interaction.options.getString('prefix');
    if (!isValidPrefix(prefix)) return interaction.reply({ embeds: [embeds.error('Invalid Prefix', 'Prefix must be 1-5 characters with no spaces.')], ephemeral: true });
    updateGuild(interaction.guild.id, 'prefix', prefix);
    invalidateGuild(interaction.guild.id);
    await interaction.reply({ embeds: [embeds.success('Prefix Updated', `Server prefix is now: \`${prefix}\``)] });
  },
};
