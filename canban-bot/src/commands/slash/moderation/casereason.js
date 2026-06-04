const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const caseService = require('../../../services/CaseService');
const embeds = require('../../../utils/embeds');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('reason')
    .setDescription('Update the reason for a case')
    .setDefaultMemberPermissions(PermissionFlagsBits.KickMembers)
    .addIntegerOption(o => o.setName('case').setDescription('Case number').setRequired(true))
    .addStringOption(o => o.setName('reason').setDescription('New reason').setRequired(true)),
  guildOnly: true,
  userPerms: [PermissionFlagsBits.KickMembers],
  async execute(interaction) {
    const caseNum = interaction.options.getInteger('case');
    const reason = interaction.options.getString('reason');
    const c = caseService.getCase(interaction.guild.id, caseNum);
    if (!c) return interaction.reply({ embeds: [embeds.error('Not Found', `Case #${caseNum} not found.`)], ephemeral: true });
    caseService.updateReason(interaction.guild.id, caseNum, reason);
    await interaction.reply({ embeds: [embeds.success('Reason Updated', `Case #${caseNum} reason updated.`)] });
  },
};
