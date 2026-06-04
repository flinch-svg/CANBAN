const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const caseService = require('../../../services/CaseService');
const embeds = require('../../../utils/embeds');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('delwarn')
    .setDescription('Delete a warning by ID')
    .setDefaultMemberPermissions(PermissionFlagsBits.KickMembers)
    .addIntegerOption(o => o.setName('id').setDescription('Warning ID').setRequired(true)),
  guildOnly: true,
  userPerms: [PermissionFlagsBits.KickMembers],
  async execute(interaction) {
    const id = interaction.options.getInteger('id');
    caseService.deleteWarning(id);
    await interaction.reply({ embeds: [embeds.success('Warning Deleted', `Warning ID \`${id}\` has been deleted.`)] });
  },
};
