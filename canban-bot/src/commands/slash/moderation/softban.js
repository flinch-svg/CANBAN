const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { canModerate } = require('../../../utils/permissions');
const caseService = require('../../../services/CaseService');
const embeds = require('../../../utils/embeds');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('softban')
    .setDescription('Softban a member (ban + immediate unban to purge messages)')
    .setDefaultMemberPermissions(PermissionFlagsBits.BanMembers)
    .addUserOption(o => o.setName('user').setDescription('Member to softban').setRequired(true))
    .addStringOption(o => o.setName('reason').setDescription('Reason').setRequired(false)),
  guildOnly: true,
  userPerms: [PermissionFlagsBits.BanMembers],
  cooldown: 'mod',
  async execute(interaction) {
    const target = interaction.options.getUser('user');
    const reason = interaction.options.getString('reason') || 'No reason provided';
    const member = interaction.guild.members.cache.get(target.id);
    if (member && !canModerate(interaction.member, member)) return interaction.reply({ embeds: [embeds.error('Cannot Moderate', 'You cannot softban this member.')], ephemeral: true });

    await interaction.guild.members.ban(target.id, { reason: `[Softban] ${reason}`, deleteMessageSeconds: 7 * 86400 });
    await interaction.guild.members.unban(target.id, `[Softban] ${reason}`);
    const caseNum = caseService.createCase(interaction.guild.id, interaction.user.id, target.id, 'softban', reason);
    await interaction.reply({ embeds: [embeds.mod('softban', target, interaction.user, reason, caseNum)] });
  },
};
