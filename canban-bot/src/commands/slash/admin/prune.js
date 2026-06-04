const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const embeds = require('../../../utils/embeds');
const { confirm } = require('../../../utils/confirmation');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('prune')
    .setDescription('Prune inactive members')
    .setDefaultMemberPermissions(PermissionFlagsBits.KickMembers)
    .addIntegerOption(o => o.setName('days').setDescription('Days of inactivity (1-30)').setRequired(true).setMinValue(1).setMaxValue(30))
    .addBooleanOption(o => o.setName('preview').setDescription('Preview without pruning').setRequired(false)),
  guildOnly: true,
  userPerms: [PermissionFlagsBits.KickMembers],
  async execute(interaction) {
    const days = interaction.options.getInteger('days');
    const preview = interaction.options.getBoolean('preview') ?? false;
    await interaction.deferReply();

    const count = await interaction.guild.fetchPruneCount({ days }).catch(() => 0);
    if (preview || count === 0) {
      return interaction.editReply({ embeds: [embeds.info('Prune Preview', `**${count}** members would be pruned (${days} days inactive).`)] });
    }

    const confirmed = await confirm(interaction, `Prune **${count}** inactive members (${days} days)? This cannot be undone.`);
    if (!confirmed) return interaction.editReply({ embeds: [embeds.info('Cancelled', 'Prune cancelled.')] });
    const pruned = await interaction.guild.members.prune({ days, reason: `Pruned by ${interaction.user.tag}` });
    await interaction.editReply({ embeds: [embeds.success('Pruned', `Pruned **${pruned}** members.`)] });
  },
};
