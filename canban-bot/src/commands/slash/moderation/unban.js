const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const caseService = require('../../../services/CaseService');
const embeds = require('../../../utils/embeds');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('unban')
    .setDescription('Unban a user')
    .setDefaultMemberPermissions(PermissionFlagsBits.BanMembers)
    .addStringOption(o => o.setName('user').setDescription('User ID or username').setRequired(true))
    .addStringOption(o => o.setName('reason').setDescription('Reason').setRequired(false)),
  guildOnly: true,
  userPerms: [PermissionFlagsBits.BanMembers],
  cooldown: 'mod',
  async execute(interaction) {
    const input = interaction.options.getString('user');
    const reason = interaction.options.getString('reason') || 'No reason provided';
    let userId = input.match(/^\d{17,20}$/)?.[0] || input;

    try {
      const ban = await interaction.guild.bans.fetch(userId).catch(() => null);
      if (!ban) {
        // Try to find by username
        const bans = await interaction.guild.bans.fetch();
        const found = bans.find(b => b.user.tag.toLowerCase().includes(input.toLowerCase()));
        if (!found) return interaction.reply({ embeds: [embeds.error('Not Found', `No ban found for \`${input}\`.`)], ephemeral: true });
        userId = found.user.id;
      }

      await interaction.guild.members.unban(userId, reason);
      const caseNum = caseService.createCase(interaction.guild.id, interaction.user.id, userId, 'unban', reason);
      await interaction.reply({ embeds: [embeds.success('Unbanned', `Successfully unbanned <@${userId}> (Case #${caseNum})`)] });
    } catch (e) {
      await interaction.reply({ embeds: [embeds.error('Unban Failed', e.message)] });
    }
  },
};
