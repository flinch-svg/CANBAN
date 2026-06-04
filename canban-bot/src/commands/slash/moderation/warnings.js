const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');
const caseService = require('../../../services/CaseService');
const embeds = require('../../../utils/embeds');
const config = require('../../../config');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('warnings')
    .setDescription('View warnings for a member')
    .setDefaultMemberPermissions(PermissionFlagsBits.KickMembers)
    .addUserOption(o => o.setName('user').setDescription('Member').setRequired(false)),
  guildOnly: true,
  userPerms: [PermissionFlagsBits.KickMembers],
  async execute(interaction) {
    const target = interaction.options.getUser('user') || interaction.user;
    const warns = caseService.getWarnings(interaction.guild.id, target.id);
    if (!warns.length) return interaction.reply({ embeds: [embeds.info('No Warnings', `${target.tag} has no warnings.`)] });
    const list = warns.map((w, i) => `**#${i + 1}** (ID: ${w.id}) — ${w.reason}\nBy: <@${w.moderator_id}> | <t:${w.created_at}:R>`).join('\n\n');
    await interaction.reply({
      embeds: [new EmbedBuilder()
        .setColor(config.colors.warning)
        .setTitle(`⚠️ Warnings for ${target.tag}`)
        .setDescription(list.slice(0, 2048))
        .setFooter({ text: `${warns.length} total warnings` })]
    });
  },
};
