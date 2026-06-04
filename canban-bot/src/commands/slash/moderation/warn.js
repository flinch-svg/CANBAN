const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const caseService = require('../../../services/CaseService');
const embeds = require('../../../utils/embeds');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('warn')
    .setDescription('Warn a member')
    .setDefaultMemberPermissions(PermissionFlagsBits.KickMembers)
    .addUserOption(o => o.setName('user').setDescription('Member to warn').setRequired(true))
    .addStringOption(o => o.setName('reason').setDescription('Reason').setRequired(false)),
  guildOnly: true,
  userPerms: [PermissionFlagsBits.KickMembers],
  cooldown: 'mod',
  async execute(interaction) {
    const target = interaction.options.getUser('user');
    const reason = interaction.options.getString('reason') || 'No reason provided';
    const caseNum = caseService.createCase(interaction.guild.id, interaction.user.id, target.id, 'warn', reason);
    caseService.addWarning(interaction.guild.id, target.id, interaction.user.id, reason, caseNum);
    await interaction.reply({ embeds: [embeds.mod('warn', target, interaction.user, reason, caseNum)] });
    const member = interaction.guild.members.cache.get(target.id);
    if (member) member.send(`You received a warning in **${interaction.guild.name}**.\nReason: ${reason}`).catch(() => {});
  },
};
