const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const caseService = require('../../../services/CaseService');
const embeds = require('../../../utils/embeds');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('massban')
    .setDescription('Ban multiple users at once by ID')
    .setDefaultMemberPermissions(PermissionFlagsBits.BanMembers)
    .addStringOption(o => o.setName('users').setDescription('User IDs separated by spaces, commas, or newlines').setRequired(true))
    .addStringOption(o => o.setName('reason').setDescription('Reason').setRequired(false)),
  guildOnly: true,
  userPerms: [PermissionFlagsBits.BanMembers],
  cooldown: 'mass',
  async execute(interaction) {
    await interaction.deferReply();
    const input = interaction.options.getString('users');
    const reason = interaction.options.getString('reason') || 'Mass ban';
    const ids = [...new Set(input.match(/\d{17,20}/g) || [])];
    if (!ids.length) return interaction.editReply({ embeds: [embeds.error('No Valid IDs', 'Could not find any valid user IDs.')] });

    let banned = 0, failed = 0;
    for (const id of ids) {
      try {
        await interaction.guild.members.ban(id, { reason: `[MassBan] ${reason}` });
        caseService.createCase(interaction.guild.id, interaction.user.id, id, 'ban', `[MassBan] ${reason}`);
        banned++;
      } catch { failed++; }
    }

    await interaction.editReply({ embeds: [embeds.success('Mass Ban Complete', `✅ Banned: **${banned}**\n❌ Failed: **${failed}**\nReason: ${reason}`)] });
  },
};
