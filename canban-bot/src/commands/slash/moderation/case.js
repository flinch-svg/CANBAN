const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');
const caseService = require('../../../services/CaseService');
const embeds = require('../../../utils/embeds');
const config = require('../../../config');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('case')
    .setDescription('View a moderation case')
    .setDefaultMemberPermissions(PermissionFlagsBits.KickMembers)
    .addIntegerOption(o => o.setName('number').setDescription('Case number').setRequired(true)),
  guildOnly: true,
  userPerms: [PermissionFlagsBits.KickMembers],
  async execute(interaction) {
    const num = interaction.options.getInteger('number');
    const c = caseService.getCase(interaction.guild.id, num);
    if (!c) return interaction.reply({ embeds: [embeds.error('Not Found', `Case #${num} not found.`)], ephemeral: true });
    await interaction.reply({
      embeds: [new EmbedBuilder()
        .setColor(config.colors.info)
        .setTitle(`Case #${c.case_number}: ${c.action.toUpperCase()}`)
        .addFields(
          { name: 'Target', value: `<@${c.target_id}> (${c.target_id})`, inline: true },
          { name: 'Moderator', value: `<@${c.moderator_id}>`, inline: true },
          { name: 'Action', value: c.action, inline: true },
          { name: 'Reason', value: c.reason },
          { name: 'Date', value: `<t:${c.created_at}:F>`, inline: true },
          ...(c.expires_at ? [{ name: 'Expires', value: `<t:${c.expires_at}:F>`, inline: true }] : []),
        )]
    });
  },
};
