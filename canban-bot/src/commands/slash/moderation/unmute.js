const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const caseService = require('../../../services/CaseService');
const embeds = require('../../../utils/embeds');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('unmute')
    .setDescription('Remove a timeout from a member')
    .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers)
    .addUserOption(o => o.setName('user').setDescription('Member to unmute').setRequired(true))
    .addStringOption(o => o.setName('reason').setDescription('Reason').setRequired(false)),
  guildOnly: true,
  userPerms: [PermissionFlagsBits.ModerateMembers],
  cooldown: 'mod',
  async execute(interaction) {
    const target = interaction.options.getMember('user');
    const reason = interaction.options.getString('reason') || 'No reason provided';
    if (!target) return interaction.reply({ embeds: [embeds.error('Not Found', 'Member not found.')], ephemeral: true });
    if (!target.isCommunicationDisabled()) return interaction.reply({ embeds: [embeds.error('Not Muted', 'This member is not muted.')], ephemeral: true });

    await target.timeout(null, reason);
    const caseNum = caseService.createCase(interaction.guild.id, interaction.user.id, target.id, 'unmute', reason);
    await interaction.reply({ embeds: [embeds.mod('unmute', target.user, interaction.user, reason, caseNum)] });
  },
};
