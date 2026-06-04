const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { canModerate } = require('../../../utils/permissions');
const caseService = require('../../../services/CaseService');
const embeds = require('../../../utils/embeds');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('ban')
    .setDescription('Ban a user from the server')
    .setDefaultMemberPermissions(PermissionFlagsBits.BanMembers)
    .addUserOption(o => o.setName('user').setDescription('User to ban').setRequired(true))
    .addStringOption(o => o.setName('reason').setDescription('Reason').setRequired(false))
    .addIntegerOption(o => o.setName('days').setDescription('Days of messages to delete (0-7)').setMinValue(0).setMaxValue(7).setRequired(false)),
  guildOnly: true,
  userPerms: [PermissionFlagsBits.BanMembers],
  cooldown: 'mod',
  async execute(interaction) {
    const target = interaction.options.getUser('user');
    const reason = interaction.options.getString('reason') || 'No reason provided';
    const days = interaction.options.getInteger('days') ?? 0;
    const member = interaction.guild.members.cache.get(target.id);
    if (member && !canModerate(interaction.member, member)) return interaction.reply({ embeds: [embeds.error('Cannot Moderate', 'You cannot ban this member.')], ephemeral: true });

    await interaction.guild.members.ban(target.id, { reason, deleteMessageSeconds: days * 86400 });
    const caseNum = caseService.createCase(interaction.guild.id, interaction.user.id, target.id, 'ban', reason);
    await interaction.reply({ embeds: [embeds.mod('ban', target, interaction.user, reason, caseNum)] });
    target.send(`You were banned from **${interaction.guild.name}**.\nReason: ${reason}`).catch(() => {});
  },
};
