const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { requireGuild, canModerate } = require('../../../utils/permissions');
const caseService = require('../../../services/CaseService');
const embeds = require('../../../utils/embeds');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('kick')
    .setDescription('Kick a member from the server')
    .setDefaultMemberPermissions(PermissionFlagsBits.KickMembers)
    .addUserOption(o => o.setName('user').setDescription('Member to kick').setRequired(true))
    .addStringOption(o => o.setName('reason').setDescription('Reason for kick').setRequired(false)),
  guildOnly: true,
  userPerms: [PermissionFlagsBits.KickMembers],
  cooldown: 'mod',
  async execute(interaction) {
    if (!await requireGuild(interaction)) return;
    const target = interaction.options.getMember('user');
    const reason = interaction.options.getString('reason') || 'No reason provided';
    if (!target) return interaction.reply({ embeds: [embeds.error('Not Found', 'Member not found.')], ephemeral: true });
    if (!canModerate(interaction.member, target)) return interaction.reply({ embeds: [embeds.error('Cannot Moderate', 'You cannot kick this member.')], ephemeral: true });
    if (!interaction.guild.members.me.permissions.has(PermissionFlagsBits.KickMembers)) return interaction.reply({ embeds: [embeds.error('Missing Bot Perms', "I don't have permission to kick members.")], ephemeral: true });

    await target.kick(reason);
    const caseNum = caseService.createCase(interaction.guild.id, interaction.user.id, target.id, 'kick', reason);
    await interaction.reply({ embeds: [embeds.mod('kick', target.user, interaction.user, reason, caseNum)] });
    target.send(`You were kicked from **${interaction.guild.name}**.\nReason: ${reason}`).catch(() => {});
  },
};
