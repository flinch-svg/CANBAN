const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');
const caseService = require('../../../services/CaseService');
const embeds = require('../../../utils/embeds');
const config = require('../../../config');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('history')
    .setDescription('View full moderation history for a user')
    .setDefaultMemberPermissions(PermissionFlagsBits.KickMembers)
    .addUserOption(o => o.setName('user').setDescription('User').setRequired(true)),
  guildOnly: true,
  userPerms: [PermissionFlagsBits.KickMembers],
  async execute(interaction) {
    const target = interaction.options.getUser('user');
    const cases = caseService.getUserCases(interaction.guild.id, target.id);
    const warns = caseService.getWarnings(interaction.guild.id, target.id);
    const notes = caseService.getNotes(interaction.guild.id, target.id);

    const actionCounts = {};
    cases.forEach(c => actionCounts[c.action] = (actionCounts[c.action] || 0) + 1);
    const summary = Object.entries(actionCounts).map(([k, v]) => `${k}: ${v}`).join(', ') || 'None';

    const caseList = cases.slice(0, 15).map(c => `**Case #${c.case_number}** [${c.action}] — ${c.reason.slice(0, 50)} <t:${c.created_at}:R>`).join('\n') || 'No cases.';

    await interaction.reply({
      embeds: [new EmbedBuilder()
        .setColor(config.colors.warning)
        .setTitle(`📋 Moderation History — ${target.tag}`)
        .setThumbnail(target.displayAvatarURL())
        .addFields(
          { name: '📊 Summary', value: summary },
          { name: '⚠️ Warnings', value: `${warns.length}`, inline: true },
          { name: '📝 Notes', value: `${notes.length}`, inline: true },
          { name: '📋 Cases', value: `${cases.length}`, inline: true },
          { name: '📜 Recent Cases', value: caseList.slice(0, 1024) },
        )]
    });
  },
};
