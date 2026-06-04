const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const caseService = require('../../../services/CaseService');
const embeds = require('../../../utils/embeds');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('clearwarns')
    .setDescription('Clear all warnings for a user')
    .setDefaultMemberPermissions(PermissionFlagsBits.KickMembers)
    .addUserOption(o => o.setName('user').setDescription('User').setRequired(true)),
  guildOnly: true,
  userPerms: [PermissionFlagsBits.KickMembers],
  async execute(interaction) {
    const target = interaction.options.getUser('user');
    caseService.clearWarnings(interaction.guild.id, target.id);
    await interaction.reply({ embeds: [embeds.success('Warnings Cleared', `All warnings for ${target.tag} have been cleared.`)] });
  },
};
