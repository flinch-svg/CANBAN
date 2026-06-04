const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { canModerate } = require('../../../utils/permissions');
const caseService = require('../../../services/CaseService');
const tempActionService = require('../../../services/TempActionService');
const { parse, formatLong } = require('../../../utils/timeParser');
const embeds = require('../../../utils/embeds');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('tempban')
    .setDescription('Temporarily ban a user')
    .setDefaultMemberPermissions(PermissionFlagsBits.BanMembers)
    .addUserOption(o => o.setName('user').setDescription('User to tempban').setRequired(true))
    .addStringOption(o => o.setName('duration').setDescription('Duration (e.g. 1h, 7d)').setRequired(true))
    .addStringOption(o => o.setName('reason').setDescription('Reason').setRequired(false)),
  guildOnly: true,
  userPerms: [PermissionFlagsBits.BanMembers],
  cooldown: 'mod',
  async execute(interaction) {
    const target = interaction.options.getUser('user');
    const duration = interaction.options.getString('duration');
    const reason = interaction.options.getString('reason') || 'No reason provided';
    const ms = parse(duration);
    if (!ms) return interaction.reply({ embeds: [embeds.error('Invalid Duration', 'Use formats like `1h`, `7d`, `30m`.')], ephemeral: true });

    const member = interaction.guild.members.cache.get(target.id);
    if (member && !canModerate(interaction.member, member)) return interaction.reply({ embeds: [embeds.error('Cannot Moderate', 'You cannot ban this member.')], ephemeral: true });

    const expiresAt = Date.now() + ms;
    await interaction.guild.members.ban(target.id, { reason: `[TempBan] ${reason}` });
    tempActionService.add(interaction.guild.id, target.id, 'unban', expiresAt);
    const caseNum = caseService.createCase(interaction.guild.id, interaction.user.id, target.id, 'tempban', reason, ms, Math.floor(expiresAt / 1000));
    await interaction.reply({ embeds: [embeds.mod('tempban', target, interaction.user, reason, caseNum, { duration: formatLong(ms) })] });
    target.send(`You were temporarily banned from **${interaction.guild.name}** for ${formatLong(ms)}.\nReason: ${reason}`).catch(() => {});
  },
};
