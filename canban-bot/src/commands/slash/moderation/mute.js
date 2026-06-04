const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { canModerate } = require('../../../utils/permissions');
const caseService = require('../../../services/CaseService');
const { parse, formatLong } = require('../../../utils/timeParser');
const embeds = require('../../../utils/embeds');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('mute')
    .setDescription('Mute (timeout) a member')
    .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers)
    .addUserOption(o => o.setName('user').setDescription('Member to mute').setRequired(true))
    .addStringOption(o => o.setName('duration').setDescription('Duration (e.g. 10m, 1h, 1d). Max 28 days').setRequired(false))
    .addStringOption(o => o.setName('reason').setDescription('Reason').setRequired(false)),
  guildOnly: true,
  userPerms: [PermissionFlagsBits.ModerateMembers],
  cooldown: 'mod',
  async execute(interaction) {
    const target = interaction.options.getMember('user');
    const durationStr = interaction.options.getString('duration') || '10m';
    const reason = interaction.options.getString('reason') || 'No reason provided';
    if (!target) return interaction.reply({ embeds: [embeds.error('Not Found', 'Member not found.')], ephemeral: true });
    if (!canModerate(interaction.member, target)) return interaction.reply({ embeds: [embeds.error('Cannot Moderate', 'You cannot mute this member.')], ephemeral: true });

    const ms = parse(durationStr);
    if (!ms) return interaction.reply({ embeds: [embeds.error('Invalid Duration', 'Use formats like `10m`, `1h`.')], ephemeral: true });
    const maxMs = 28 * 24 * 60 * 60 * 1000;
    const actualMs = Math.min(ms, maxMs);

    await target.timeout(actualMs, reason);
    const caseNum = caseService.createCase(interaction.guild.id, interaction.user.id, target.id, 'mute', reason, actualMs, Math.floor((Date.now() + actualMs) / 1000));
    await interaction.reply({ embeds: [embeds.mod('mute', target.user, interaction.user, reason, caseNum, { duration: formatLong(actualMs) })] });
    target.send(`You were muted in **${interaction.guild.name}** for ${formatLong(actualMs)}.\nReason: ${reason}`).catch(() => {});
  },
};
