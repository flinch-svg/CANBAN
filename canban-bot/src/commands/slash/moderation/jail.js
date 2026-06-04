const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { canModerate } = require('../../../utils/permissions');
const caseService = require('../../../services/CaseService');
const tempActionService = require('../../../services/TempActionService');
const { parse, formatLong } = require('../../../utils/timeParser');
const { ensureGuild } = require('../../../database');
const embeds = require('../../../utils/embeds');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('jail')
    .setDescription('Jail a member (remove roles, assign jail role)')
    .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers)
    .addUserOption(o => o.setName('user').setDescription('Member to jail').setRequired(true))
    .addStringOption(o => o.setName('duration').setDescription('Duration (optional, e.g. 1h)').setRequired(false))
    .addStringOption(o => o.setName('reason').setDescription('Reason').setRequired(false)),
  guildOnly: true,
  userPerms: [PermissionFlagsBits.ModerateMembers],
  cooldown: 'mod',
  async execute(interaction) {
    const target = interaction.options.getMember('user');
    const durationStr = interaction.options.getString('duration');
    const reason = interaction.options.getString('reason') || 'No reason provided';
    if (!target) return interaction.reply({ embeds: [embeds.error('Not Found', 'Member not found.')], ephemeral: true });
    if (!canModerate(interaction.member, target)) return interaction.reply({ embeds: [embeds.error('Cannot Moderate', 'You cannot jail this member.')], ephemeral: true });

    const settings = ensureGuild(interaction.guild.id);
    if (!settings?.jail_role) return interaction.reply({ embeds: [embeds.error('Not Configured', 'No jail role set. Use `/settings` to configure it.')], ephemeral: true });

    const savedRoles = target.roles.cache.filter(r => r.id !== interaction.guild.id && !r.managed).map(r => r.id);
    await target.roles.set([settings.jail_role], reason);

    const ms = durationStr ? parse(durationStr) : null;
    if (ms) tempActionService.add(interaction.guild.id, target.id, 'unjail', Date.now() + ms, savedRoles);

    const caseNum = caseService.createCase(interaction.guild.id, interaction.user.id, target.id, 'jail', reason, ms);
    await interaction.reply({ embeds: [embeds.mod('jail', target.user, interaction.user, reason, caseNum, { duration: ms ? formatLong(ms) : 'Indefinite' })] });
  },
};
